import { APP_VERSION, ENGINE_VERSION, MODEL_VERSION, SITE_LABEL, type CardSizeId } from '../config';
import { defaultParams } from '../engine/defaults';
import { explainChange } from '../engine/explain';
import { RANGES, BASKET_TYPES, PUCK_LEVELS, ROASTS, VARIETIES, WATER_PROFILES } from '../engine/ranges';
import { simulate } from '../engine/simulate';
import { validateParams } from '../engine/validate';
import { suggest } from '../engine/suggest';
import type { EspressoParams, SimulationResult, Zone } from '../engine/types';
import { GRINDERS, getGrinder, supportsRpm } from '../grinders/registry';
import { applyGrinderSwitch, rememberGrinder } from '../grinders/switch';
import type { BurrId, GrinderId } from '../grinders/types';
import { localeTag, translate, type MessageKey } from '../i18n';
import { applyWaitingUpdate, registerServiceWorker } from '../pwa/register';
import {
  applyEquipmentImport,
  applyRecipeImport,
  exportBackup,
  parseBackup,
  withConflicts,
  type ConflictPolicy,
  type ImportPreview,
} from '../recipes/backup';
import { drawRecipeCard, planRecipeCard } from '../recipes/image';
import { createId } from '../recipes/ids';
import { createRecipe, duplicateRecipe, recipeToParams } from '../recipes/schema';
import { decodeShare, encodeShare, payloadFromRecipe, recipeShareUrl } from '../recipes/share';
import type { DraftState, EquipmentProfile, Recipe, TastingRecord } from '../recipes/types';
import { deleteKafeDatabase, IndexedDbStore, type KafeStore } from '../storage/db';
import { defaultDraft, loadDraft, saveDraft } from '../storage/draft';
import { loadGrinderMemory, saveGrinderMemory } from '../storage/grinders';
import { appearance, clearKafeStorage, defaultSettings, loadSettings, saveSettings, type Settings } from '../storage/settings';
import { ClickFeedback } from './audio';
import { button, clear, confirmDialog, discordLink, discordLogo, infoToggle, openModal, shareButton } from './dom';
import { formatDate, formatDial, formatFlow, formatNumber, formatRatio } from './format';
import { valuesForRange } from './wheel-math';
import { WheelControl, type WheelItem } from './wheels';

type ViewId = 'simulator' | 'recipes' | 'equipment' | 'settings' | 'about';

const VIEWS: ViewId[] = ['simulator', 'recipes', 'equipment', 'settings', 'about'];

const ZONE_FLAVOURS: Record<Zone, MessageKey[]> = {
  'severe-under': ['flavour.salty', 'flavour.sour', 'flavour.sharp', 'flavour.thin', 'flavour.lackingSweetness', 'flavour.shortFinish'],
  under: ['flavour.salty', 'flavour.sour', 'flavour.sharp', 'flavour.thin', 'flavour.lackingSweetness', 'flavour.shortFinish'],
  golden: ['flavour.sweet', 'flavour.balanced', 'flavour.rich', 'flavour.pleasantAcidity', 'flavour.goodBody', 'flavour.cleanFinish'],
  over: ['flavour.bitter', 'flavour.dry', 'flavour.astringent', 'flavour.harsh', 'flavour.unpleasantAftertaste'],
  'severe-over': ['flavour.bitter', 'flavour.dry', 'flavour.astringent', 'flavour.harsh', 'flavour.unpleasantAftertaste'],
};

const AXES: Array<keyof SimulationResult['flavour']> = [
  'sourness',
  'acidity',
  'sweetness',
  'bitterness',
  'saltiness',
  'astringency',
  'body',
  'balance',
];

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export class KafeApp {
  private settings: Settings = defaultSettings();
  private draft: DraftState = defaultDraft();
  private recipes: Recipe[] = [];
  private equipment: EquipmentProfile[] = [];
  private view: ViewId = 'simulator';
  private store: KafeStore = new IndexedDbStore();
  private feedback: ClickFeedback;
  private wheels = new Map<string, WheelControl>();
  private previousPosition: number | null = null;
  private ghostTimer = 0;
  private installEvent: BeforeInstallPromptEvent | null = null;
  private installedNow = false;
  private updateReady = false;
  private search = '';
  private sort: 'updated' | 'name' | 'rating' | 'favourites' = 'updated';
  private openRecipeId: string | null = null;
  private toastTimer = 0;
  private collapsed = new Set<string>();
  private chromeObserver: ResizeObserver | null = null;
  private main!: HTMLElement;
  private live!: HTMLElement;

  constructor(private readonly root: HTMLElement) {
    this.feedback = new ClickFeedback(() => ({ sound: this.settings.sound, vibration: this.settings.vibration }));
  }

  async start(): Promise<void> {
    this.settings = loadSettings();
    const savedDraft = loadDraft();
    if (savedDraft) this.draft = savedDraft;
    this.applyChrome();
    try {
      this.recipes = await this.store.listRecipes();
      this.equipment = await this.store.listEquipment();
    } catch {
      this.toast(this.t('error.storage'));
    }
    if (!savedDraft) this.applyDefaultEquipment(false);
    this.view = this.readView();
    this.renderShell();
    void document.fonts?.ready.then(() => this.syncChromeOffsets());
    this.bindGlobal();
    this.handleIncomingShare();
    registerServiceWorker(() => {
      this.updateReady = true;
      this.renderShell();
    });
  }

  private t(key: MessageKey, vars?: Record<string, string | number>): string {
    return translate(this.settings.language, key, vars);
  }

  private applyChrome(): void {
    const look = appearance(this.settings.theme, window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = this.settings.theme;
    document.documentElement.dataset.mode = look.mode;
    document.documentElement.lang = localeTag(this.settings.language);
    const themeMeta = document.getElementById('theme-color');
    if (themeMeta) themeMeta.setAttribute('content', look.color);
    const skip = document.querySelector('.skip');
    if (skip) skip.textContent = this.t('skip');
    this.syncSnow();
  }

  private syncSnow(): void {
    const current = document.querySelector('.snow');
    const ground = document.querySelector('.snow-ground');
    if (this.settings.theme !== 'christmas') {
      current?.remove();
      ground?.remove();
      return;
    }
    if (current && ground) return;
    current?.remove();
    ground?.remove();
    const snow = document.createElement('div');
    snow.className = 'snow';
    snow.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 36; i += 1) {
      const flake = document.createElement('span');
      const crystal = i % 3 === 0;
      flake.className = crystal ? 'flake crystal' : 'flake';
      if (crystal) flake.textContent = i % 2 === 0 ? '❄' : '❅';
      flake.style.setProperty('--x', `${(i * 37) % 100}%`);
      flake.style.setProperty('--d', `${10 + (i % 8) * 1.6}s`);
      flake.style.setProperty('--delay', `${-i * 0.85}s`);
      flake.style.setProperty('--size', `${crystal ? 12 + (i % 5) * 3 : 3 + (i % 4)}px`);
      flake.style.setProperty('--drift', `${((i % 7) - 3) * 16}px`);
      flake.style.setProperty('--opacity', `${crystal ? 0.82 : 0.55 + (i % 4) * 0.1}`);
      snow.append(flake);
    }
    const bank = document.createElement('div');
    bank.className = 'snow-ground';
    bank.setAttribute('aria-hidden', 'true');
    document.body.append(snow, bank);
  }

  private readView(): ViewId {
    const hash = location.hash.replace('#/', '');
    return VIEWS.includes(hash as ViewId) ? (hash as ViewId) : 'simulator';
  }

  private bindGlobal(): void {
    window.addEventListener('hashchange', () => {
      this.view = this.readView();
      this.renderView();
    });
    window.addEventListener('pointerdown', () => this.feedback.unlock(), { once: true });
    window.addEventListener('keydown', () => this.feedback.unlock(), { once: true });
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (this.settings.theme === 'system') this.applyChrome();
    });
    window.addEventListener('resize', () => this.syncChromeOffsets());
    window.addEventListener('online', () => this.renderShell());
    window.addEventListener('offline', () => this.renderShell());
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.installEvent = event as BeforeInstallPromptEvent;
      this.renderShell();
    });
    window.addEventListener('appinstalled', () => {
      this.installEvent = null;
      this.installedNow = true;
      this.renderShell();
    });
  }

  private renderShell(): void {
    this.applyChrome();
    document.documentElement.style.setProperty('--banner-h', '0px');
    clear(this.root);
    const header = document.createElement('header');
    header.className = 'app-header';
    const brand = document.createElement('h1');
    brand.className = 'brand';
    brand.tabIndex = -1;
    const brandName = document.createElement('strong');
    brandName.textContent = 'kafe';
    const brandView = document.createElement('span');
    brandView.textContent = this.t(`nav.${this.view}` as MessageKey);
    brand.append(brandName, brandView);
    const offline = document.createElement('span');
    offline.className = 'offline-pill';
    offline.textContent = this.t('common.offline');
    offline.hidden = navigator.onLine;
    const lang = document.createElement('div');
    lang.className = 'lang';
    lang.setAttribute('role', 'group');
    lang.setAttribute('aria-label', this.t('lang.switch'));
    (['bg', 'en'] as const).forEach((language) => {
      const btn = button(this.t(language === 'bg' ? 'lang.bg' : 'lang.en'), '');
      btn.setAttribute('aria-pressed', String(this.settings.language === language));
      btn.addEventListener('click', () => this.setLanguage(language));
      lang.append(btn);
    });
    const tools = document.createElement('div');
    tools.className = 'header-tools';
    tools.append(offline, lang, discordLink(this.t('community.join'), 'discord-header'));
    if (!this.isStandalone()) {
      const install = button(this.t('install.action'), 'install-btn');
      install.addEventListener('click', () => void this.onInstall());
      tools.append(install);
    }
    header.append(brand, tools);

    const nav = document.createElement('nav');
    nav.className = 'tabbar';
    nav.setAttribute('aria-label', this.t('nav.label'));
    VIEWS.forEach((view, index) => {
      if (index > 0) {
        const separator = document.createElement('span');
        separator.className = 'tab-sep';
        separator.textContent = '|';
        separator.setAttribute('aria-hidden', 'true');
        nav.append(separator);
      }
      const full = this.t(`nav.${view}` as MessageKey);
      const btn = button('', '');
      btn.setAttribute('aria-label', full);
      const longLabel = document.createElement('span');
      longLabel.className = 'tab-full';
      longLabel.textContent = full;
      const shortLabel = document.createElement('span');
      shortLabel.className = 'tab-short';
      shortLabel.textContent = this.t(`nav.${view}.short` as MessageKey);
      shortLabel.setAttribute('aria-hidden', 'true');
      btn.append(longLabel, shortLabel);
      if (this.view === view) btn.setAttribute('aria-current', 'page');
      btn.addEventListener('click', () => this.navigate(view));
      nav.append(btn);
    });

    this.main = document.createElement('main');
    this.main.id = 'main';
    this.main.className = 'wrap';
    this.live = document.createElement('div');
    this.live.className = 'sr-only';
    this.live.setAttribute('aria-live', 'polite');

    this.root.append(header);
    if (this.updateReady) {
      const banner = document.createElement('div');
      banner.className = 'banner';
      banner.append(document.createTextNode(this.t('pwa.update')));
      const refresh = button(this.t('pwa.refresh'), 'btn');
      refresh.addEventListener('click', () => applyWaitingUpdate());
      banner.append(refresh);
      this.root.append(banner);
    }
    this.root.append(nav, this.main, this.live);
    this.renderView();
    this.watchChrome();
    this.syncChromeOffsets();
    requestAnimationFrame(() => this.syncChromeOffsets());
  }

  private watchChrome(): void {
    if (!this.chromeObserver) this.chromeObserver = new ResizeObserver(() => this.syncChromeOffsets());
    this.chromeObserver.disconnect();
    ['.app-header', '.banner', '.tabbar', '.scale-pin'].forEach((selector) => {
      const node = this.root.querySelector(selector);
      if (node) this.chromeObserver?.observe(node);
    });
  }

  private syncChromeOffsets(): void {
    const header = this.root.querySelector<HTMLElement>('.app-header');
    const banner = this.root.querySelector<HTMLElement>('.banner');
    const nav = this.root.querySelector<HTMLElement>('.tabbar');
    const headerHeight = header ? Math.ceil(header.getBoundingClientRect().height) : 0;
    const bannerHeight = banner ? Math.ceil(banner.getBoundingClientRect().height) : 0;
    const tabHeight = nav && getComputedStyle(nav).position === 'sticky' ? Math.ceil(nav.getBoundingClientRect().height) : 0;
    if (headerHeight) document.documentElement.style.setProperty('--chrome-top', `${headerHeight}px`);
    document.documentElement.style.setProperty('--banner-h', `${bannerHeight}px`);
    document.documentElement.style.setProperty('--tab-h', `${tabHeight}px`);
    this.syncScaleSpacer();
  }

  private navigate(view: ViewId): void {
    this.view = view;
    location.hash = `#/${view}`;
    this.renderShell();
    this.main.querySelector('h1')?.focus();
  }

  private renderView(): void {
    this.wheels.clear();
    clear(this.main);
    if (this.view === 'simulator') this.renderSimulator();
    else if (this.view === 'recipes') this.renderRecipes();
    else if (this.view === 'equipment') this.renderEquipment();
    else if (this.view === 'settings') this.renderSettings();
    else this.renderAbout();
  }

  private setLanguage(language: Settings['language']): void {
    this.settings.language = language;
    saveSettings(this.settings);
    this.renderShell();
  }

  private persistDraft(): void {
    try {
      saveDraft(this.draft);
      const memory = loadGrinderMemory();
      memory[this.draft.params.grinderId] = rememberGrinder(this.draft.params);
      saveGrinderMemory(memory);
    } catch {
      this.toast(this.t('error.storage'));
    }
  }

  private applyDefaultEquipment(persist: boolean): void {
    const equipment = this.equipment.find((item) => item.id === this.settings.defaultEquipmentId);
    if (!equipment || !getGrinder(equipment.grinderId)) return;
    this.applyEquipment(equipment);
    if (!persist) return;
    this.persistDraft();
  }

  private renderSimulator(): void {
    const result = simulate(this.draft.params);

    const scaleCard = document.createElement('section');
    scaleCard.className = 'scale-card';
    scaleCard.setAttribute('aria-label', this.t('aria.extraction'));
    const head = document.createElement('div');
    head.className = 'scale-head';
    const zone = document.createElement('div');
    zone.className = 'zone-name';
    zone.dataset.zone = result.zone;
    zone.id = 'zone-name';
    const index = document.createElement('div');
    index.className = 'index-readout';
    index.id = 'index-readout';
    const scaleInfo = infoToggle(this.t('aria.info'), [
      this.t('sim.intro'),
      this.t('metric.index.help'),
      this.t('sim.roastNote'),
      this.t('sim.disclaimer'),
    ]);
    const meta = document.createElement('div');
    meta.className = 'scale-meta';
    meta.append(index, scaleInfo.button);
    head.append(zone, meta);

    const scale = document.createElement('div');
    scale.className = 'scale';
    scale.id = 'scale';
    for (let i = 0; i < 5; i += 1) scale.append(document.createElement('i'));
    const ghost = document.createElement('div');
    ghost.className = 'ghost-needle';
    ghost.id = 'ghost-needle';
    ghost.hidden = true;
    const needle = document.createElement('div');
    needle.className = 'needle';
    needle.id = 'needle';
    scale.append(ghost, needle);
    const labels = document.createElement('div');
    labels.className = 'scale-labels';
    (['severe-under', 'under', 'golden', 'over', 'severe-over'] as Zone[]).forEach((item) => {
      const span = document.createElement('span');
      const parts = this.t(`zone.${item}.short` as MessageKey).split(' ');
      span.append(document.createTextNode(parts[0] ?? ''));
      if (parts.length > 1) {
        span.append(document.createElement('br'));
        span.append(document.createTextNode(parts.slice(1).join(' ')));
      }
      labels.append(span);
    });
    const chips = document.createElement('div');
    chips.className = 'chips';
    chips.id = 'zone-chips';
    const direction = document.createElement('p');
    direction.className = 'direction';
    direction.id = 'direction';
    const advice = document.createElement('p');
    advice.className = 'advice-line';
    advice.id = 'advice-line';
    const pin = document.createElement('div');
    pin.className = 'scale-pin';
    const pinInner = document.createElement('div');
    pinInner.className = 'scale-pin-inner';
    pinInner.append(head, scale, labels);
    pin.append(pinInner);
    const spacer = document.createElement('div');
    spacer.className = 'scale-spacer';
    spacer.setAttribute('aria-hidden', 'true');
    const explanation = this.collapsible('explanation', this.t('sim.explanation'), 'panel explain-panel', [direction, advice]);
    scaleCard.append(pin, spacer, scaleInfo.panel, chips, explanation);

    const roast = document.createElement('div');
    roast.className = 'roast';
    roast.setAttribute('role', 'group');
    roast.setAttribute('aria-label', this.t('roast.label'));
    ROASTS.forEach((level) => {
      const btn = button(this.t(`roast.${level}` as MessageKey));
      btn.dataset.roast = level;
      btn.setAttribute('aria-pressed', String(this.draft.params.roast === level));
      btn.addEventListener('click', () => this.changeParam('roast', level));
      roast.append(btn);
    });
    const roastPanel = this.collapsible('roast', this.t('roast.label'), 'roast-panel', [roast]);

    const modeRow = document.createElement('div');
    modeRow.className = 'mode-row';
    (['basic', 'advanced'] as const).forEach((mode) => {
      const btn = button(this.t(mode === 'basic' ? 'common.basic' : 'common.advanced'));
      btn.setAttribute('aria-pressed', String(this.settings.mode === mode));
      btn.addEventListener('click', () => {
        this.settings.mode = mode;
        saveSettings(this.settings);
        this.renderView();
      });
      modeRow.append(btn);
    });
    const grinder = getGrinder(this.draft.params.grinderId);
    const grinderInfo = infoToggle(this.t('aria.info'), [
      `${this.t('sim.grinder')}: ${grinder?.name ?? this.draft.params.grinderId}. ${this.t('sim.equipmentOnly')}`,
      grinder?.adjustment === 'stepless' ? this.t('sim.dialHelp') : this.t('sim.grindMin'),
      grinder?.adjustment === 'stepless' ? this.t('sim.soundHelp') : this.t('aria.wheelHelp'),
      grinder?.motor.kind === 'variable' ? this.t('sim.rpmHelp') : this.t('aria.wheelHelp'),
    ]);
    modeRow.append(grinderInfo.button);
    const wheels = document.createElement('div');
    wheels.className = 'wheels';
    wheels.id = 'wheels';
    wheels.dataset.mode = this.settings.mode;
    wheels.dataset.rpm = String(supportsRpm(this.draft.params.grinderId));
    const controls = this.collapsible('controls', this.t('sim.controls'), 'panel', [modeRow, grinderInfo.panel, wheels]);

    const metricsInfo = infoToggle(this.t('aria.info'), [
      this.t('metric.ratio.help'),
      this.t('metric.flow.help'),
      this.t('metric.estimated.help'),
    ]);
    const metricGrid = document.createElement('div');
    metricGrid.className = 'metric-grid';
    metricGrid.id = 'metric-grid';
    const metrics = this.collapsible('metrics', this.t('metric.classification'), 'panel', [metricsInfo.panel, metricGrid], [metricsInfo.button]);

    const flavourInfo = infoToggle(this.t('aria.info'), [this.t('metric.estimated.help')]);
    const bars = document.createElement('div');
    bars.className = 'bars';
    bars.id = 'flavour-bars';
    const flavour = this.collapsible('flavour', this.t('sim.flavour'), 'panel', [flavourInfo.panel, bars], [flavourInfo.button]);
    const suggestion = this.collapsible('suggestion', this.t('sim.advice'), 'panel', []);
    const actions = document.createElement('div');
    actions.className = 'actions';
    actions.style.marginTop = '12px';
    const reset = button(this.t('common.reset'));
    reset.addEventListener('click', () => this.resetDraft());
    const save = button(this.draft.editingId ? this.t('sim.update') : this.t('sim.save'), 'btn');
    save.addEventListener('click', () => this.openSaveDialog(false));
    const share = shareButton(this.t('common.share'));
    share.addEventListener('click', () => void this.openShare(this.draftAsRecipe()));
    actions.append(reset, save, share);
    this.main.append(scaleCard, roastPanel, controls, metrics, flavour, suggestion, actions);
    if (this.draft.editingId) {
      const editingInfo = infoToggle(this.t('aria.info'), [this.t('sim.editing')]);
      const editingRow = document.createElement('div');
      editingRow.className = 'info-row';
      editingRow.append(editingInfo.button, editingInfo.panel);
      this.main.append(editingRow);
    }

    this.mountWheels(wheels);
    this.paintSimulator(result, '', '');
    this.syncScaleSpacer();
    requestAnimationFrame(() => this.syncScaleSpacer());
  }

  private syncScaleSpacer(): void {
    const pin = this.main.querySelector<HTMLElement>('.scale-pin');
    const spacer = this.main.querySelector<HTMLElement>('.scale-spacer');
    if (!pin || !spacer) return;
    spacer.style.height = `${Math.ceil(pin.getBoundingClientRect().height)}px`;
  }

  private collapsible(id: string, title: string, className: string, nodes: HTMLElement[], extras: HTMLElement[] = []): HTMLElement {
    const section = document.createElement('section');
    section.className = className;
    section.id = id;
    const open = !this.collapsed.has(id);
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'collapse-toggle';
    toggle.setAttribute('aria-label', `${title}, ${this.t('aria.section')}`);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-controls', `${id}-body`);
    const name = document.createElement('span');
    name.textContent = title;
    const mark = document.createElement('span');
    mark.className = 'collapse-mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = open ? '−' : '+';
    toggle.append(name, mark);
    const body = document.createElement('div');
    body.className = 'collapse-body';
    body.id = `${id}-body`;
    body.hidden = !open;
    body.append(...nodes);
    extras.forEach((extra) => {
      extra.addEventListener('click', () => {
        if (body.hidden) toggle.click();
      });
    });
    toggle.addEventListener('click', () => {
      const next = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(next));
      mark.textContent = next ? '−' : '+';
      body.hidden = !next;
      if (next) this.collapsed.delete(id);
      else this.collapsed.add(id);
    });
    const head = document.createElement('div');
    head.className = 'section-head';
    head.append(toggle, ...extras);
    section.append(head, body);
    return section;
  }

  private applyEquipment(item: EquipmentProfile): void {
    if (!getGrinder(item.grinderId)) {
      this.toast(this.t('equip.unavailable'));
      return;
    }
    const memory = loadGrinderMemory();
    memory[this.draft.params.grinderId] = rememberGrinder(this.draft.params);
    saveGrinderMemory(memory);
    this.draft.params = {
      ...applyGrinderSwitch(this.draft.params, item.grinderId, memory[item.grinderId as GrinderId]),
      zeroClicks: item.zeroClicks,
      basketType: item.basketType,
      basketCapacity: item.basketCapacity,
      pressure: item.pressure,
      temperature: item.temperature,
      rpm: item.rpm,
      burrId: item.burrId,
      customBurr: item.customBurr,
      hardwareRevision: item.hardwareRevision,
      referenceDial: item.referenceDial,
    };
    this.draft.machineName = item.machineName;
    this.persistDraft();
  }

  private profileWheel(
    host: HTMLElement,
    id: 'grindClicks' | 'zeroClicks' | 'rpm',
    label: MessageKey,
    unit: MessageKey,
    value: number,
    range: { min: number; max: number; step: number },
    info: MessageKey,
    rpmLabels = false,
  ): void {
    const dial = range.step < 1;
    const items = valuesForRange(range.min, range.max, range.step).map((item) => ({
      value: String(item),
      label: rpmLabels ? `${item} RPM` : dial ? formatDial(item, this.settings.language) : formatNumber(item, this.settings.language, 0),
    }));
    const wheel = new WheelControl({
      id,
      label: this.t(label),
      unit: this.t(unit),
      items,
      value: String(value),
      help: this.t('aria.wheelHelp'),
      info: this.t(info),
      numeric: range,
      onChange: (next) => this.changeParam(id, Number(next)),
      onFeedback: () => this.feedback.tick(),
    });
    this.wheels.set(id, wheel);
    host.append(wheel.element);
  }

  private recipeGrindText(recipe: Recipe): string {
    if (recipe.grinderUnavailable) return this.t('sim.grinderUnavailable');
    const grinder = getGrinder(recipe.grinderId);
    if (grinder?.grindUnit === 'dial') return `${this.t('param.grind')}: ${formatDial(recipe.grindClicks, this.settings.language)}`;
    return `${recipe.grindClicks} ${this.t('unit.clicks')}`;
  }

  private namedSelect(label: string, options: Array<{ value: string; label: string }>, current: string) {
    const wrap = document.createElement('label');
    wrap.className = 'field';
    wrap.append(document.createTextNode(label));
    const input = document.createElement('select');
    options.forEach((option) => {
      const node = document.createElement('option');
      node.value = option.value;
      node.textContent = option.label;
      node.selected = option.value === current;
      input.append(node);
    });
    wrap.append(input);
    return { wrap, input };
  }

  private mountWheels(host: HTMLElement): void {
    const numeric = (
      id: keyof typeof RANGES,
      label: MessageKey,
      unit: MessageKey,
      value: number,
      info?: MessageKey,
    ) => {
      const range = RANGES[id];
      const items = valuesForRange(range.min, range.max, range.step).map((item) => ({
        value: String(item),
        label: formatNumber(item, this.settings.language, range.step < 1 ? 1 : 0),
      }));
      const wheel = new WheelControl({
        id,
        label: this.t(label),
        unit: this.t(unit),
        items,
        value: String(value),
        help: this.t('aria.wheelHelp'),
        info: info ? this.t(info) : undefined,
        numeric: range,
        onChange: (next) => this.changeParam(id, Number(next)),
        onFeedback: () => this.feedback.tick(),
      });
      this.wheels.set(id, wheel);
      host.append(wheel.element);
    };

    const enumerated = <T extends string>(
      id: string,
      label: MessageKey,
      values: T[],
      current: T,
      prefix: string,
      onChange: (value: T) => void,
    ) => {
      const items: WheelItem[] = values.map((value) => ({
        value,
        label: this.t(`${prefix}.${value}` as MessageKey),
      }));
      const wheel = new WheelControl({
        id,
        label: this.t(label),
        unit: '',
        items,
        value: current,
        help: this.t('aria.wheelHelp'),
        onChange: (next) => onChange(next as T),
        onFeedback: () => this.feedback.tick(),
      });
      this.wheels.set(id, wheel);
      host.append(wheel.element);
    };

    const params = this.draft.params;
    const grinder = getGrinder(params.grinderId);
    numeric('dose', 'param.dose', 'unit.g', params.dose);
    numeric('yield', 'param.yield', 'unit.g', params.yield);
    this.profileWheel(
      host,
      'grindClicks',
      grinder?.grindUnit === 'dial' ? 'param.dial' : 'param.grind',
      grinder?.grindUnit === 'dial' ? 'unit.dial' : 'unit.clicks',
      params.grindClicks,
      grinder?.grind ?? RANGES.grindClicks,
      grinder?.grindUnit === 'dial' ? 'sim.dialHelp' : 'sim.grindMin',
    );
    if (grinder?.motor.kind === 'variable' && params.rpm != null) {
      this.profileWheel(host, 'rpm', 'param.rpm', 'unit.rpm', params.rpm, grinder.motor.rpm, 'sim.rpmHelp', true);
    }
    numeric('temperature', 'param.temperature', 'unit.c', params.temperature);
    numeric('time', 'param.time', 'unit.s', params.time);
    if (this.settings.mode === 'advanced') {
      numeric('pressure', 'param.pressure', 'unit.bar', params.pressure);
      numeric('preinfusion', 'param.preinfusion', 'unit.s', params.preinfusion);
      numeric('basketCapacity', 'param.basketCapacity', 'unit.g', params.basketCapacity);
      numeric('coffeeAgeDays', 'param.coffeeAge', 'unit.days', params.coffeeAgeDays);
      enumerated('basketType', 'param.basketType', BASKET_TYPES, params.basketType, 'basket', (value) => this.changeParam('basketType', value));
      enumerated('puckPrep', 'param.puckPrep', PUCK_LEVELS, params.puckPrep, 'puck', (value) => this.changeParam('puckPrep', value));
      enumerated('variety', 'param.variety', VARIETIES, params.variety, 'variety', (value) => this.changeParam('variety', value));
      enumerated('water', 'param.water', WATER_PROFILES, params.water, 'water', (value) => this.changeParam('water', value));
    }
  }

  private changeParam<K extends keyof EspressoParams>(key: K, value: EspressoParams[K]): void {
    if (this.draft.params[key] === value) return;
    const prev = this.draft.params;
    const next = { ...prev, [key]: value };
    this.draft.params = next;
    this.persistDraft();
    const before = simulate(prev);
    const after = simulate(next);
    const notes = explainChange(prev, next);
    const text = notes
      .filter((note) => !note.key.startsWith('change.direction'))
      .map((note) => this.t(note.key as MessageKey, note.vars))
      .join(' ');
    this.previousPosition = before.scalePosition;
    this.paintSimulator(after, text, notes.find((note) => note.key.startsWith('change.direction'))?.key ?? '');
    if (key === 'roast') {
      document.querySelectorAll<HTMLButtonElement>('.roast button').forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.roast === value));
      });
    }
  }

  private paintSimulator(result: SimulationResult, advice: string, directionKey: string): void {
    const zone = document.getElementById('zone-name');
    const index = document.getElementById('index-readout');
    const needle = document.getElementById('needle');
    const ghost = document.getElementById('ghost-needle');
    const chips = document.getElementById('zone-chips');
    const direction = document.getElementById('direction');
    const adviceLine = document.getElementById('advice-line');
    if (!zone || !index || !needle || !ghost || !chips || !direction || !adviceLine) return;
    zone.dataset.zone = result.zone;
    zone.textContent = this.t(`zone.${result.zone}` as MessageKey);
    index.textContent = `${this.t('metric.index')} ${formatNumber(result.index, this.settings.language, 0)}`;
    needle.style.left = `${result.scalePosition * 100}%`;
    if (this.previousPosition != null) {
      ghost.hidden = false;
      ghost.style.left = `${this.previousPosition * 100}%`;
      window.clearTimeout(this.ghostTimer);
      this.ghostTimer = window.setTimeout(() => {
        ghost.hidden = true;
        this.previousPosition = null;
      }, 1100);
    }
    clear(chips);
    ZONE_FLAVOURS[result.zone].forEach((key) => {
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.textContent = this.t(key);
      chips.append(chip);
    });
    direction.textContent = directionKey ? this.t(directionKey as MessageKey) : '';
    const extras = result.messages
      .filter((message) => message !== `zone.${result.zone}`)
      .map((message) => this.t(`steady.${message === 'channel.high' ? 'channelHigh' : message === 'grind.veryFine' ? 'grindFine' : message === 'grind.veryCoarse' ? 'grindCoarse' : 'puckPoor'}` as MessageKey));
    adviceLine.textContent = [advice, ...extras].filter(Boolean).join(' ');
    const explanation = document.getElementById('explanation');
    if (explanation) explanation.hidden = !direction.textContent && !adviceLine.textContent;
    this.live.textContent = `${zone.textContent}. ${direction.textContent} ${adviceLine.textContent}`.trim();
    this.paintMetrics(result);
    this.paintFlavour(result);
    this.paintSuggestion();
  }

  private paintMetrics(result: SimulationResult): void {
    const grid = document.getElementById('metric-grid');
    if (!grid) return;
    clear(grid);
    const items: Array<[string, string, string]> = [
      [this.t('metric.ratio'), formatRatio(this.draft.params.dose, this.draft.params.yield, this.settings.language), this.t('common.calculated')],
      [this.t('metric.flow'), formatFlow(result.metrics.flowRate, this.settings.language), this.t('common.calculated')],
      [this.t('metric.strength'), this.t(`strength.${result.strength.id}` as MessageKey), this.t('common.estimated')],
      [this.t('metric.channeling'), this.t(`channel.${result.channeling.id}` as MessageKey), this.t('common.estimated')],
      [this.t('metric.classification'), this.t(`zone.${result.zone}` as MessageKey), this.t('common.estimated')],
    ];
    items.forEach(([label, value, tag]) => {
      const card = document.createElement('div');
      card.className = 'metric';
      const name = document.createElement('span');
      name.textContent = label;
      const strong = document.createElement('strong');
      strong.textContent = value;
      const mark = document.createElement('div');
      mark.className = 'tag';
      mark.textContent = tag;
      card.append(name, strong, mark);
      grid.append(card);
    });
  }

  private paintFlavour(result: SimulationResult): void {
    const bars = document.getElementById('flavour-bars');
    if (!bars) return;
    clear(bars);
    AXES.forEach((axis) => {
      const row = document.createElement('div');
      row.className = 'bar';
      const label = document.createElement('span');
      label.textContent = this.t(`axis.${axis}` as MessageKey);
      const track = document.createElement('i');
      const fill = document.createElement('b');
      fill.style.width = `${result.flavour[axis]}%`;
      track.append(fill);
      const value = document.createElement('strong');
      value.textContent = String(result.flavour[axis]);
      row.append(label, track, value);
      bars.append(row);
    });
  }

  private paintSuggestion(): void {
    const host = document.getElementById('suggestion-body');
    if (!host) return;
    clear(host);
    const suggestion = suggest(this.draft.params);
    if (!suggestion) {
      const text = document.createElement('p');
      text.textContent = this.t(`steady.${simulate(this.draft.params).zone}` as MessageKey);
      host.append(text);
      return;
    }
    const title = document.createElement('p');
    title.textContent = this.t('sim.suggestion');
    const body = document.createElement('p');
    body.textContent = this.t(suggestion.reasonKey as MessageKey, suggestion.vars);
    const apply = button(this.t('common.apply'), 'btn');
    apply.addEventListener('click', () => {
      const key = Object.keys(suggestion.patch)[0] as keyof EspressoParams;
      const value = suggestion.patch[key];
      if (value === undefined) return;
      this.changeParam(key, value as never);
      this.wheels.get(String(key))?.setValue(String(value), true);
    });
    host.append(title, body, apply);
  }

  private resetDraft(): void {
    this.draft = defaultDraft();
    this.applyDefaultEquipment(false);
    this.persistDraft();
    this.previousPosition = null;
    this.renderView();
  }

  private draftAsRecipe(): Recipe {
    return createRecipe({
      name: this.draft.name.trim() || 'kafe',
      coffeeName: this.draft.coffeeName,
      notes: this.draft.notes,
      rating: 0,
      favourite: false,
      machineName: this.draft.machineName,
      tasting: null,
      params: this.draft.params,
    });
  }

  private openSaveDialog(forceNew: boolean): void {
    const content = document.createElement('div');
    const name = this.field(this.t('recipes.name'), this.draft.name);
    const coffee = this.field(this.t('recipes.coffee'), this.draft.coffeeName);
    const notes = this.area(this.t('common.notes'), this.draft.notes);
    const error = document.createElement('p');
    error.className = 'help';
    const actions = document.createElement('div');
    actions.className = 'actions';
    const modal = openModal(this.t('sim.save'), content, this.t('common.close'));
    const save = async (asNew: boolean) => {
      const recipeName = name.input.value.trim();
      if (!recipeName) {
        error.textContent = this.t('recipes.nameRequired');
        return;
      }
      this.draft.name = recipeName;
      this.draft.coffeeName = coffee.input.value.trim();
      this.draft.notes = notes.input.value.trim();
      const existing = !asNew && this.draft.editingId ? this.recipes.find((recipe) => recipe.id === this.draft.editingId) : undefined;
      const recipe = createRecipe({
        id: existing?.id,
        name: recipeName,
        coffeeName: this.draft.coffeeName,
        notes: this.draft.notes,
        rating: existing?.rating ?? 0,
        favourite: existing?.favourite ?? false,
        machineName: this.draft.machineName,
        tasting: existing?.tasting ?? null,
        params: this.draft.params,
        createdAt: existing?.createdAt,
      });
      await this.store.putRecipe(recipe);
      this.recipes = await this.store.listRecipes();
      this.draft.editingId = recipe.id;
      this.persistDraft();
      modal.close();
      this.toast(this.t(existing ? 'recipes.updated' : 'recipes.saved'));
      if (this.view === 'simulator') this.renderView();
    };
    const primary = button(this.draft.editingId && !forceNew ? this.t('common.update') : this.t('common.save'), 'btn');
    primary.addEventListener('click', () => void save(forceNew));
    actions.append(primary);
    if (this.draft.editingId && !forceNew) {
      const asNew = button(this.t('recipes.saveAsNew'));
      asNew.addEventListener('click', () => void save(true));
      actions.append(asNew);
    }
    content.append(name.wrap, coffee.wrap, notes.wrap, error, actions);
    name.input.focus();
  }

  private field(label: string, value: string): { wrap: HTMLElement; input: HTMLInputElement } {
    const wrap = document.createElement('label');
    wrap.className = 'field';
    wrap.append(document.createTextNode(label));
    const input = document.createElement('input');
    input.value = value;
    wrap.append(input);
    return { wrap, input };
  }

  private area(label: string, value: string): { wrap: HTMLElement; input: HTMLTextAreaElement } {
    const wrap = document.createElement('label');
    wrap.className = 'field';
    wrap.append(document.createTextNode(label));
    const input = document.createElement('textarea');
    input.value = value;
    wrap.append(input);
    return { wrap, input };
  }

  private renderRecipes(): void {
    const toolbar = document.createElement('div');
    toolbar.className = 'toolbar';
    const search = document.createElement('input');
    search.type = 'search';
    search.placeholder = this.t('recipes.search');
    search.value = this.search;
    search.setAttribute('aria-label', this.t('recipes.search'));
    search.addEventListener('input', () => {
      this.search = search.value;
      this.renderView();
      const again = this.main.querySelector('input[type="search"]') as HTMLInputElement | null;
      again?.focus();
      again?.setSelectionRange(this.search.length, this.search.length);
    });
    const sort = document.createElement('select');
    sort.setAttribute('aria-label', this.t('recipes.sort'));
    (['updated', 'name', 'rating', 'favourites'] as const).forEach((key) => {
      const option = document.createElement('option');
      option.value = key;
      option.textContent = this.t(`recipes.sort.${key}` as MessageKey);
      option.selected = this.sort === key;
      sort.append(option);
    });
    sort.addEventListener('change', () => {
      this.sort = sort.value as typeof this.sort;
      this.renderView();
    });
    toolbar.append(search, sort);
    this.main.append(toolbar);

    const query = this.search.trim().toLowerCase();
    const visible = this.recipes
      .filter((recipe) => `${recipe.name} ${recipe.coffeeName} ${recipe.notes}`.toLowerCase().includes(query))
      .sort((a, b) => {
        if (this.sort === 'name') return a.name.localeCompare(b.name, localeTag(this.settings.language));
        if (this.sort === 'rating') return b.rating - a.rating;
        if (this.sort === 'favourites') return Number(b.favourite) - Number(a.favourite) || b.updatedAt.localeCompare(a.updatedAt);
        return b.updatedAt.localeCompare(a.updatedAt);
      });

    if (visible.length === 0) {
      const empty = document.createElement('p');
      empty.textContent = this.t('recipes.empty');
      const go = button(this.t('nav.simulator'), 'btn');
      go.addEventListener('click', () => this.navigate('simulator'));
      this.main.append(empty, go);
      return;
    }

    const list = document.createElement('div');
    list.className = 'recipe-list';
    visible.forEach((recipe) => list.append(this.recipeCard(recipe)));
    this.main.append(list);
  }

  private recipeCard(recipe: Recipe): HTMLElement {
    const meta = document.createElement('p');
    meta.className = 'muted';
    meta.textContent = [
      recipe.coffeeName,
      this.t(`roast.${recipe.roast}` as MessageKey),
      this.recipeGrindText(recipe),
      formatRatio(recipe.dose, recipe.yield, this.settings.language),
    ]
      .filter(Boolean)
      .join(' · ');
    const dates = document.createElement('p');
    dates.className = 'help';
    dates.textContent = `${this.t('recipes.modified')} ${formatDate(recipe.updatedAt, this.settings.language)}`;
    const stars = document.createElement('div');
    stars.className = 'stars';
    stars.setAttribute('role', 'group');
    stars.setAttribute('aria-label', this.t('aria.stars'));
    for (let i = 1; i <= 5; i += 1) {
      const star = button(i <= recipe.rating ? '★' : '☆', '');
      star.setAttribute('aria-label', `${i}`);
      star.addEventListener('click', () => void this.rateRecipe(recipe, recipe.rating === i ? 0 : i));
      stars.append(star);
    }
    const actions = document.createElement('div');
    actions.className = 'actions';
    const fav = button(this.t('common.favourite'));
    fav.setAttribute('aria-pressed', String(recipe.favourite));
    fav.addEventListener('click', () => void this.toggleFavourite(recipe));
    const load = button(this.t('common.load'), 'btn');
    load.addEventListener('click', () => void this.loadRecipe(recipe));
    const share = shareButton(this.t('common.share'));
    share.addEventListener('click', () => void this.openShare(recipe));
    const dup = button(this.t('common.duplicate'));
    dup.addEventListener('click', () => void this.duplicate(recipe));
    const del = button(this.t('common.delete'), 'danger');
    del.addEventListener('click', () => void this.deleteRecipe(recipe));
    const details = button(this.t('common.edit'));
    details.addEventListener('click', () => {
      this.openRecipeId = this.openRecipeId === recipe.id ? null : recipe.id;
      this.renderView();
    });
    actions.append(fav, load, share, dup, details, del);
    const nodes: HTMLElement[] = [meta, dates, stars, actions];
    if (this.openRecipeId === recipe.id) nodes.push(this.recipeDetails(recipe));
    return this.collapsible(`recipe-${recipe.id}`, recipe.name, 'card', nodes);
  }

  private recipeDetails(recipe: Recipe): HTMLElement {
    const box = document.createElement('div');
    const simulated = document.createElement('p');
    if (recipe.grinderUnavailable) {
      simulated.textContent = this.t('sim.grinderUnavailable');
    } else {
      const result = simulate(recipeToParams(recipe));
      simulated.textContent = `${this.t('recipes.simulated')}: ${this.t(`zone.${result.zone}` as MessageKey)}`;
    }
    const tastingInfo = infoToggle(this.t('aria.info'), [this.t('recipes.tastingHelp')]);
    const help = document.createElement('div');
    help.className = 'info-row';
    help.append(tastingInfo.button, tastingInfo.panel);
    const tasting = recipe.tasting ?? {
      sourness: 3,
      acidity: 3,
      sweetness: 3,
      bitterness: 3,
      saltiness: 3,
      astringency: 3,
      body: 3,
      balance: 3,
      notes: '',
    };
    const scores = { ...tasting };
    AXES.forEach((axis) => {
      const row = document.createElement('div');
      row.className = 'toggle';
      row.append(document.createTextNode(this.t(`axis.${axis}` as MessageKey)));
      const group = document.createElement('div');
      group.className = 'stars';
      for (let i = 1; i <= 5; i += 1) {
        const star = button(String(i));
        star.setAttribute('aria-pressed', String(scores[axis] === i));
        star.addEventListener('click', () => {
          scores[axis] = i;
          [...group.children].forEach((child, index) => child.setAttribute('aria-pressed', String(index + 1 === i)));
        });
        group.append(star);
      }
      row.append(group);
      box.append(row);
    });
    const notes = this.area(this.t('recipes.tasting'), scores.notes);
    const save = button(this.t('recipes.tastingSave'), 'btn');
    save.addEventListener('click', () => {
      const record: TastingRecord = { ...scores, notes: notes.input.value.trim().slice(0, 600) };
      void this.store.putRecipe({ ...recipe, tasting: record, updatedAt: new Date().toISOString() }).then(async () => {
        this.recipes = await this.store.listRecipes();
        this.toast(this.t('recipes.updated'));
        this.renderView();
      });
    });
    box.prepend(simulated, help);
    box.append(notes.wrap, save);
    return box;
  }

  private async rateRecipe(recipe: Recipe, rating: number): Promise<void> {
    await this.store.putRecipe({ ...recipe, rating, updatedAt: new Date().toISOString() });
    this.recipes = await this.store.listRecipes();
    this.renderView();
  }

  private async toggleFavourite(recipe: Recipe): Promise<void> {
    await this.store.putRecipe({ ...recipe, favourite: !recipe.favourite, updatedAt: new Date().toISOString() });
    this.recipes = await this.store.listRecipes();
    this.renderView();
  }

  private async loadRecipe(recipe: Recipe): Promise<void> {
    const ok = await confirmDialog(this.t('common.load'), this.t('recipes.loadConfirm'), this.t('common.load'), this.t('common.cancel'));
    if (!ok) return;
    if (recipe.grinderUnavailable) {
      this.toast(this.t('sim.grinderUnavailable'));
      return;
    }
    this.draft = {
      params: recipeToParams(recipe),
      name: recipe.name,
      coffeeName: recipe.coffeeName,
      notes: recipe.notes,
      editingId: recipe.id,
      machineName: recipe.machineName,
    };
    this.persistDraft();
    this.navigate('simulator');
  }

  private async duplicate(recipe: Recipe): Promise<void> {
    const copy = duplicateRecipe(recipe, this.t('recipes.copySuffix'));
    await this.store.putRecipe(copy);
    this.recipes = await this.store.listRecipes();
    this.toast(this.t('recipes.duplicated'));
    this.renderView();
  }

  private async deleteRecipe(recipe: Recipe): Promise<void> {
    const ok = await confirmDialog(
      this.t('recipes.deleteTitle'),
      this.t('recipes.deleteBody', { name: recipe.name }),
      this.t('common.delete'),
      this.t('common.cancel'),
      true,
    );
    if (!ok) return;
    await this.store.deleteRecipe(recipe.id);
    this.recipes = await this.store.listRecipes();
    if (this.draft.editingId === recipe.id) this.draft.editingId = null;
    this.persistDraft();
    this.toast(this.t('recipes.deleted'));
    this.renderView();
  }

  private equipmentGrinder: GrinderId = 'kingrinder-k6';

  private renderEquipment(): void {
    const equipInfo = infoToggle(this.t('aria.info'), [
      this.t('equip.intro'),
      this.t('equip.spec'),
      this.t('equip.zeroHelp'),
      this.t('sim.referenceHelp'),
    ]);
    const equipHead = document.createElement('div');
    equipHead.className = 'info-row';
    equipHead.append(equipInfo.button, equipInfo.panel);
    const form = document.createElement('form');
    form.className = 'plain-form';
    form.addEventListener('submit', (event) => event.preventDefault());
    const profile = getGrinder(this.equipmentGrinder) ?? GRINDERS[0];
    const machine = this.field(this.t('equip.machine'), '');
    const grinder = this.namedSelect(
      this.t('sim.grinder'),
      GRINDERS.map((item) => ({ value: item.id, label: item.name })),
      profile.id,
    );
    grinder.input.addEventListener('change', () => {
      this.equipmentGrinder = grinder.input.value as GrinderId;
      this.renderView();
    });
    const revision = this.field(this.t('param.revision'), '');
    revision.input.setAttribute('list', 'grinder-revisions');
    const revisions = document.createElement('datalist');
    revisions.id = 'grinder-revisions';
    profile.hardwareRevisions.forEach((item) => {
      const option = document.createElement('option');
      option.value = item;
      revisions.append(option);
    });
    const zero = this.numberField(this.t('param.zero'), profile.defaults.zero, profile.zero.min, profile.zero.max, profile.zero.step);
    const reference =
      profile.adjustment === 'stepless'
        ? this.numberField(this.t('param.reference'), profile.defaults.referenceDial ?? profile.defaults.grind, profile.grind.min, profile.grind.max, profile.grind.step)
        : null;
    const rpm =
      profile.motor.kind === 'variable'
        ? this.numberField(this.t('param.rpm'), profile.defaults.rpm ?? profile.motor.defaultRpm, profile.motor.rpm.min, profile.motor.rpm.max, profile.motor.rpm.step)
        : null;
    const burr =
      profile.burrs.length > 0
        ? this.namedSelect(
            this.t('param.burrs'),
            profile.burrs.map((id) => ({ value: id, label: this.t(`burr.${id}` as MessageKey) })),
            profile.defaults.burr ?? profile.burrs[0],
          )
        : null;
    const custom = this.field(this.t('param.customBurr'), '');
    const notes = this.area(this.t('equip.notes'), '');
    const basket = this.selectField(this.t('param.basketType'), BASKET_TYPES, 'double', 'basket');
    const capacity = this.numberField(this.t('param.basketCapacity'), 18, RANGES.basketCapacity.min, RANGES.basketCapacity.max, 1);
    const pressure = this.numberField(this.t('equip.pressure'), 9, RANGES.pressure.min, RANGES.pressure.max, 0.5);
    const temp = this.numberField(this.t('equip.temp'), 93, RANGES.temperature.min, RANGES.temperature.max, 1);
    const save = button(this.t('equip.add'), 'btn');
    save.addEventListener('click', () => {
      void this.saveEquipment({
        machineName: machine.input.value,
        grinderId: profile.id,
        hardwareRevision: revision.input.value,
        burrId: (burr?.input.value as BurrId | undefined) ?? null,
        customBurr: custom.input.value,
        zeroClicks: Number(zero.input.value),
        referenceDial: reference ? Number(reference.input.value) : null,
        rpm: rpm ? Number(rpm.input.value) : null,
        notes: notes.input.value,
        basketType: basket.input.value as EquipmentProfile['basketType'],
        basketCapacity: Number(capacity.input.value),
        pressure: Number(pressure.input.value),
        temperature: Number(temp.input.value),
      });
    });
    form.append(machine.wrap, grinder.wrap, revision.wrap, revisions, zero.wrap);
    if (reference) form.append(reference.wrap);
    if (rpm) form.append(rpm.wrap);
    if (burr) form.append(burr.wrap, custom.wrap);
    form.append(notes.wrap, basket.wrap, capacity.wrap, pressure.wrap, temp.wrap, save);
    this.main.append(equipHead, this.collapsible('equip-form', this.t('equip.calibration'), 'panel', [form]));
    if (this.equipment.length === 0) {
      const empty = document.createElement('p');
      empty.textContent = this.t('equip.empty');
      this.main.append(empty);
      return;
    }
    const list = document.createElement('div');
    list.className = 'equip-list';
    this.equipment.forEach((item) => {
      const known = getGrinder(item.grinderId);
      const meta = document.createElement('p');
      meta.className = 'muted';
      meta.textContent = known
        ? `${known.name} · ${this.t('param.zero')} ${item.zeroClicks} · ${item.basketCapacity} ${this.t('unit.g')} · ${item.temperature} ${this.t('unit.c')} · ${item.pressure} bar`
        : this.t('equip.unavailable');
      const actions = document.createElement('div');
      actions.className = 'actions';
      const use = button(this.t('equip.use'), 'btn');
      use.addEventListener('click', () => {
        this.applyEquipment(item);
        if (!getGrinder(item.grinderId)) return;
        this.toast(this.t('equip.used'));
        this.navigate('simulator');
      });
      const del = button(this.t('common.delete'), 'danger');
      del.addEventListener('click', () => void this.deleteEquipment(item));
      actions.append(use, del);
      list.append(this.collapsible(`equip-${item.id}`, item.machineName, 'card', [meta, actions]));
    });
    this.main.append(list);
  }

  private numberField(label: string, value: number, min: number, max: number, step: number) {
    const field = this.field(label, String(value));
    field.input.type = 'number';
    field.input.min = String(min);
    field.input.max = String(max);
    field.input.step = String(step);
    return field;
  }

  private selectField(label: string, values: string[], current: string, prefix: string) {
    const wrap = document.createElement('label');
    wrap.className = 'field';
    wrap.append(document.createTextNode(label));
    const input = document.createElement('select');
    values.forEach((value) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = this.t(`${prefix}.${value}` as MessageKey);
      option.selected = value === current;
      input.append(option);
    });
    wrap.append(input);
    return { wrap, input };
  }

  private async saveEquipment(input: {
    machineName: string;
    grinderId: GrinderId;
    hardwareRevision: string;
    burrId: BurrId | null;
    customBurr: string;
    zeroClicks: number;
    referenceDial: number | null;
    rpm: number | null;
    notes: string;
    basketType: EquipmentProfile['basketType'];
    basketCapacity: number;
    pressure: number;
    temperature: number;
  }): Promise<void> {
    const machineName = input.machineName.trim();
    if (!machineName) {
      this.toast(this.t('equip.machine'));
      return;
    }
    const params = {
      ...defaultParams(),
      grinderId: input.grinderId,
      grindClicks: getGrinder(input.grinderId)?.defaults.grind ?? 40,
      zeroClicks: input.zeroClicks,
      basketType: input.basketType,
      basketCapacity: input.basketCapacity,
      pressure: input.pressure,
      temperature: input.temperature,
      rpm: input.rpm,
      burrId: input.burrId,
      customBurr: input.customBurr.trim().slice(0, 80),
      hardwareRevision: input.hardwareRevision.trim().slice(0, 40),
      referenceDial: input.referenceDial,
    };
    const checked = validateParams(params);
    if (!checked.ok) {
      this.toast(this.t('error.invalidValue'));
      return;
    }
    const now = new Date().toISOString();
    const item: EquipmentProfile = {
      id: createId(),
      machineName: machineName.slice(0, 80),
      grinderId: checked.params.grinderId,
      hardwareRevision: checked.params.hardwareRevision,
      burrId: checked.params.burrId,
      customBurr: checked.params.customBurr,
      zeroClicks: checked.params.zeroClicks,
      referenceDial: checked.params.referenceDial,
      rpm: checked.params.rpm,
      notes: input.notes.trim().slice(0, 600),
      basketType: checked.params.basketType,
      basketCapacity: checked.params.basketCapacity,
      pressure: checked.params.pressure,
      temperature: checked.params.temperature,
      createdAt: now,
      updatedAt: now,
    };
    await this.store.putEquipment(item);
    this.equipment = await this.store.listEquipment();
    this.toast(this.t('equip.saved'));
    this.renderView();
  }

  private async deleteEquipment(item: EquipmentProfile): Promise<void> {
    const ok = await confirmDialog(
      this.t('equip.deleteTitle'),
      this.t('equip.deleteBody', { name: item.machineName }),
      this.t('common.delete'),
      this.t('common.cancel'),
      true,
    );
    if (!ok) return;
    await this.store.deleteEquipment(item.id);
    this.equipment = await this.store.listEquipment();
    if (this.settings.defaultEquipmentId === item.id) {
      this.settings.defaultEquipmentId = null;
      saveSettings(this.settings);
    }
    this.renderView();
  }

  private renderSettings(): void {
    const panel = document.createElement('div');

    const language = this.selectField(this.t('settings.language'), ['bg', 'en'], this.settings.language, 'lang');
    language.input.addEventListener('change', () => this.setLanguage(language.input.value as Settings['language']));
    const theme = this.selectField(this.t('settings.theme'), ['christmas', 'light', 'dark', 'system'], this.settings.theme, 'settings.theme');
    theme.input.addEventListener('change', () => {
      this.settings.theme = theme.input.value as Settings['theme'];
      saveSettings(this.settings);
      this.applyChrome();
    });
    panel.append(language.wrap, theme.wrap);
    panel.append(this.toggleRow(this.t('settings.sound'), this.settings.sound, (value) => {
      this.settings.sound = value;
      saveSettings(this.settings);
    }));
    panel.append(this.toggleRow(this.t('settings.vibration'), this.settings.vibration, (value) => {
      this.settings.vibration = value;
      saveSettings(this.settings);
    }));
    panel.append(this.toggleRow(this.t('settings.mode'), this.settings.mode === 'advanced', (value) => {
      this.settings.mode = value ? 'advanced' : 'basic';
      saveSettings(this.settings);
    }, this.t('common.advanced'), this.t('common.basic')));

    const equipment = document.createElement('label');
    equipment.className = 'field';
    equipment.append(document.createTextNode(this.t('settings.equipment')));
    const select = document.createElement('select');
    const none = document.createElement('option');
    none.value = '';
    none.textContent = this.t('settings.equipmentNone');
    select.append(none);
    this.equipment.forEach((item) => {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = item.machineName;
      option.selected = item.id === this.settings.defaultEquipmentId;
      select.append(option);
    });
    select.addEventListener('change', () => {
      this.settings.defaultEquipmentId = select.value || null;
      saveSettings(this.settings);
      this.applyDefaultEquipment(true);
    });
    equipment.append(select);

    const exportInfo = infoToggle(this.t('aria.info'), [this.t('settings.exportHelp')]);
    const exportHelp = document.createElement('div');
    exportHelp.className = 'info-row';
    exportHelp.append(exportInfo.button, exportInfo.panel);
    const exportBtn = button(this.t('settings.export'), 'btn');
    exportBtn.addEventListener('click', () => this.exportAll());
    const importBtn = button(this.t('settings.import'));
    const file = document.createElement('input');
    file.type = 'file';
    file.accept = 'application/json,.json';
    file.hidden = true;
    file.addEventListener('change', () => {
      const chosen = file.files?.[0];
      if (chosen) void this.importFile(chosen);
      file.value = '';
    });
    importBtn.addEventListener('click', () => file.click());
    const installHelp = button(this.t('install.help'));
    installHelp.addEventListener('click', () => this.openInstallHelp());
    const clearBtn = button(this.t('settings.clear'), 'danger');
    clearBtn.addEventListener('click', () => void this.clearAll());
    panel.append(equipment, exportHelp, exportBtn, importBtn, file, installHelp, clearBtn);
    this.main.append(this.collapsible('settings-panel', this.t('nav.settings'), 'panel', [panel]));
  }

  private toggleRow(label: string, on: boolean, onChange: (value: boolean) => void, onLabel = this.t('common.on'), offLabel = this.t('common.off')): HTMLElement {
    const row = document.createElement('div');
    row.className = 'toggle';
    row.append(document.createTextNode(label));
    const btn = button(on ? onLabel : offLabel);
    btn.setAttribute('aria-pressed', String(on));
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(next));
      btn.textContent = next ? onLabel : offLabel;
      onChange(next);
    });
    row.append(btn);
    return row;
  }

  private renderAbout(): void {
    const panel = document.createElement('div');
    const paragraphs = [
      this.t('about.lead'),
      this.t('about.what'),
      this.t('about.limits'),
      this.t('about.privacy'),
      this.t('about.grinder'),
      this.t('about.source'),
      this.t('about.version', { app: APP_VERSION, engine: ENGINE_VERSION, model: MODEL_VERSION }),
      SITE_LABEL,
    ];
    paragraphs.forEach((text) => {
      const p = document.createElement('p');
      p.textContent = text;
      panel.append(p);
    });
    const paper = document.createElement('a');
    paper.href = 'https://doi.org/10.1016/j.matt.2019.12.019';
    paper.target = '_blank';
    paper.rel = 'noreferrer';
    paper.textContent = this.t('about.paper');
    panel.append(paper);
    GRINDERS.forEach((item) => {
      const link = document.createElement('a');
      link.href = item.documentation[0];
      link.target = '_blank';
      link.rel = 'noreferrer';
      link.textContent = item.name;
      panel.append(document.createElement('br'), link);
    });
    this.main.append(this.collapsible('about-panel', this.t('about.title'), 'panel', [panel]));
    const community = document.createElement('div');
    community.className = 'community-card';
    const communityLead = document.createElement('div');
    communityLead.className = 'community-lead';
    communityLead.append(discordLogo());
    const communityText = document.createElement('p');
    communityText.textContent = this.t('community.description');
    communityLead.append(communityText);
    community.append(communityLead, discordLink(this.t('community.join'), 'btn discord-join', true));
    this.main.append(this.collapsible('community-panel', this.t('community.title'), 'panel', [community]));
  }

  private async openShare(recipe: Recipe): Promise<void> {
    const content = document.createElement('div');
    const size = document.createElement('select');
    size.setAttribute('aria-label', this.t('share.title'));
    (['card', 'square', 'story'] as CardSizeId[]).forEach((id) => {
      const option = document.createElement('option');
      option.value = id;
      option.textContent = this.t(`share.size.${id}` as MessageKey);
      size.append(option);
    });
    const notes = document.createElement('label');
    notes.className = 'toggle';
    const notesBox = document.createElement('input');
    notesBox.type = 'checkbox';
    notes.append(notesBox, document.createTextNode(this.t('share.includeNotes')));
    const notesInfo = infoToggle(this.t('aria.info'), [this.t('share.notesExcluded')]);
    const help = document.createElement('div');
    help.className = 'info-row';
    help.append(notesInfo.button, notesInfo.panel);
    const preview = document.createElement('img');
    preview.alt = this.t('share.preview');
    const actions = document.createElement('div');
    actions.className = 'actions';
    const shareBtn = shareButton(this.t('share.native'), 'btn');
    const downloadBtn = button(this.t('common.download'));
    const copyBtn = button(this.t('common.copy'));
    actions.append(shareBtn, downloadBtn, copyBtn);
    const discordShare = discordLink(this.t('share.discord'), 'ghost discord-share', true);
    content.append(size, notes, help, preview, actions, discordShare);
    const modal = openModal(this.t('share.title'), content, this.t('common.close'));
    let blob: Blob | null = null;
    let objectUrl = '';

    const refresh = async () => {
      try {
        blob = await this.renderCard(recipe, size.value as CardSizeId, notesBox.checked);
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        objectUrl = URL.createObjectURL(blob);
        preview.src = objectUrl;
      } catch {
        this.toast(this.t('share.imageFailed'));
      }
    };
    size.addEventListener('change', () => void refresh());
    notesBox.addEventListener('change', () => void refresh());
    downloadBtn.addEventListener('click', () => {
      if (!blob) return;
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = `kafe-${recipe.name || 'recipe'}.png`;
      link.click();
    });
    shareBtn.addEventListener('click', () => {
      if (!blob) return;
      const file = new File([blob], `kafe-${recipe.name || 'recipe'}.png`, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        void navigator.share({ files: [file], title: recipe.name, text: SITE_LABEL });
      } else {
        downloadBtn.click();
      }
    });
    copyBtn.addEventListener('click', () => {
      const payload = payloadFromRecipe(
        { name: recipe.name, coffeeName: recipe.coffeeName, notes: recipe.notes, machineName: recipe.machineName, params: recipeToParams(recipe) },
        notesBox.checked,
      );
      const url = recipeShareUrl(location.origin, encodeShare(payload));
      void navigator.clipboard.writeText(url).then(
        () => this.toast(this.t('common.copied')),
        () => window.prompt(this.t('common.copy'), url),
      );
    });
    const originalClose = modal.close;
    modal.close = () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      originalClose();
    };
    await refresh();
  }

  private async renderCard(recipe: Recipe, size: CardSizeId, includeNotes: boolean): Promise<Blob> {
    await document.fonts.ready;
    const plan = planRecipeCard(
      { name: recipe.name, coffeeName: recipe.coffeeName, notes: recipe.notes, recipe },
      this.settings.language,
      size,
      includeNotes,
    );
    const canvas = document.createElement('canvas');
    canvas.width = plan.width;
    canvas.height = plan.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas');
    drawRecipeCard(ctx, plan);
    return await new Promise((resolve, reject) => {
      canvas.toBlob((next) => (next ? resolve(next) : reject(new Error('png'))), 'image/png');
    });
  }

  private handleIncomingShare(): void {
    const raw = new URLSearchParams(location.search).get('r');
    if (!raw) return;
    const decoded = decodeShare(raw);
    if (!decoded.ok) {
      this.toast(this.t('share.invalid'));
      return;
    }
    const shared = decoded.value;
    const content = document.createElement('div');
    const lead = document.createElement('p');
    lead.textContent = this.t('share.incomingLead');
    const summary = document.createElement('p');
    summary.textContent = [
      shared.name || 'kafe',
      shared.coffeeName,
      `${shared.params.dose} g → ${shared.params.yield} g`,
      shared.grinderUnavailable
        ? this.t('sim.grinderUnavailable')
        : `${shared.params.grindClicks} ${this.t(getGrinder(shared.params.grinderId)?.grindUnit === 'dial' ? 'unit.dial' : 'unit.clicks')}`,
      `${shared.params.temperature}°C`,
      `${shared.params.time} s`,
    ]
      .filter(Boolean)
      .join(' · ');
    const actions = document.createElement('div');
    actions.className = 'actions';
    const modal = openModal(this.t('share.incomingTitle'), content, this.t('common.close'));
    const load = button(this.t('share.load'), 'btn');
    const save = button(this.t('share.saveCopy'));
    load.addEventListener('click', () => {
      void confirmDialog(this.t('share.load'), this.t('share.loadConfirm'), this.t('share.load'), this.t('common.cancel')).then((ok) => {
        if (!ok) return;
        if (shared.grinderUnavailable) {
          this.toast(this.t('sim.grinderUnavailable'));
          return;
        }
        this.draft = {
          params: shared.params,
          name: shared.name,
          coffeeName: shared.coffeeName,
          notes: shared.notes,
          editingId: null,
          machineName: shared.machineName,
        };
        this.persistDraft();
        modal.close();
        this.clearShareParam();
        this.navigate('simulator');
      });
    });
    save.addEventListener('click', () => {
      if (shared.grinderUnavailable) {
        this.toast(this.t('sim.grinderUnavailable'));
        return;
      }
      this.draft = {
        params: shared.params,
        name: shared.name,
        coffeeName: shared.coffeeName,
        notes: shared.notes,
        editingId: null,
        machineName: shared.machineName,
      };
      this.persistDraft();
      modal.close();
      this.clearShareParam();
      this.openSaveDialog(true);
    });
    actions.append(load, save);
    content.append(lead, summary, actions);
  }

  private clearShareParam(): void {
    const url = new URL(location.href);
    url.searchParams.delete('r');
    history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  }

  private exportAll(): void {
    const backup = exportBackup(this.recipes, this.equipment, this.settings);
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'kafe-backup.json';
    link.click();
    URL.revokeObjectURL(link.href);
  }

  private async importFile(file: File): Promise<void> {
    let parsed: unknown;
    try {
      parsed = JSON.parse(await file.text());
    } catch {
      this.toast(this.t('import.invalidFile'));
      return;
    }
    const backup = parseBackup(parsed);
    if (!backup.ok) {
      this.toast(this.t('import.invalidFile'));
      return;
    }
    const preview = withConflicts(backup.preview, this.recipes, this.equipment);
    this.openImportPreview(preview);
  }

  private openImportPreview(preview: ImportPreview): void {
    const content = document.createElement('div');
    const lead = document.createElement('p');
    lead.textContent = this.t('import.lead');
    const counts = document.createElement('p');
    counts.textContent = `${this.t('import.recipes')}: ${preview.recipes.length}. ${this.t('import.equipment')}: ${preview.equipment.length}. ${this.t('import.invalid')}: ${preview.invalid.length}.`;
    const policy = document.createElement('select');
    (['keep-both', 'skip', 'replace'] as ConflictPolicy[]).forEach((value) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = this.t(value === 'keep-both' ? 'import.keepBoth' : value === 'skip' ? 'import.skip' : 'import.replace');
      policy.append(option);
    });
    const hint = document.createElement('p');
    hint.className = 'help';
    hint.textContent = preview.conflicts.length ? `${this.t('import.conflicts')}: ${preview.conflicts.length}. ${this.t('import.replaceHint')}` : this.t('import.lead');
    const replaceList = document.createElement('div');
    const checks = new Map<string, HTMLInputElement>();
    preview.conflicts.forEach((id) => {
      const recipe = preview.recipes.find((item) => item.id === id);
      const label = document.createElement('label');
      label.className = 'toggle';
      const box = document.createElement('input');
      box.type = 'checkbox';
      checks.set(id, box);
      label.append(box, document.createTextNode(recipe?.name ?? id));
      replaceList.append(label);
    });
    const settings = document.createElement('label');
    settings.className = 'toggle';
    const settingsBox = document.createElement('input');
    settingsBox.type = 'checkbox';
    settings.append(settingsBox, document.createTextNode(this.t('import.settings')));
    const confirm = button(this.t('import.confirm'), 'btn');
    const modal = openModal(this.t('import.title'), content, this.t('common.close'));
    confirm.addEventListener('click', () => {
      void this.commitImport(preview, policy.value as ConflictPolicy, [...checks.entries()].filter(([, box]) => box.checked).map(([id]) => id), settingsBox.checked).then(() => {
        modal.close();
      });
    });
    content.append(lead, counts, policy, hint, replaceList, settings, confirm);
  }

  private async commitImport(preview: ImportPreview, policy: ConflictPolicy, replaceIds: string[], restoreSettings: boolean): Promise<void> {
    const recipes = applyRecipeImport(this.recipes, preview.recipes, policy, replaceIds);
    const equipment = applyEquipmentImport(this.equipment, preview.equipment, policy, []);
    const keepRecipeIds = new Set(recipes.map((recipe) => recipe.id));
    for (const recipe of this.recipes) {
      if (!keepRecipeIds.has(recipe.id)) await this.store.deleteRecipe(recipe.id);
    }
    for (const recipe of recipes) await this.store.putRecipe(recipe);
    for (const item of equipment) await this.store.putEquipment(item);
    this.recipes = await this.store.listRecipes();
    this.equipment = await this.store.listEquipment();
    if (restoreSettings && preview.settings) {
      this.settings = { ...this.settings, ...preview.settings, language: preview.settings.language ?? this.settings.language };
      saveSettings(this.settings);
    }
    this.toast(this.t('import.success'));
    this.renderShell();
  }

  private async clearAll(): Promise<void> {
    const content = document.createElement('div');
    const body = document.createElement('p');
    body.textContent = this.t('settings.clearBody');
    const input = document.createElement('input');
    input.setAttribute('aria-label', 'kafe');
    const confirm = button(this.t('settings.clearConfirm'), 'danger');
    confirm.disabled = true;
    input.addEventListener('input', () => {
      confirm.disabled = input.value.trim() !== 'kafe';
    });
    const modal = openModal(this.t('settings.clearTitle'), content, this.t('common.cancel'));
    confirm.addEventListener('click', () => {
      void this.performClear().then(() => modal.close());
    });
    content.append(body, input, confirm);
  }

  private async performClear(): Promise<void> {
    await this.store.clear();
    await deleteKafeDatabase();
    clearKafeStorage();
    this.store = new IndexedDbStore();
    this.settings = defaultSettings();
    this.draft = defaultDraft();
    this.recipes = [];
    this.equipment = [];
    this.toast(this.t('settings.cleared'));
    this.renderShell();
  }

  private isStandalone(): boolean {
    return this.installedNow || window.matchMedia('(display-mode: standalone)').matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  }

  private async onInstall(): Promise<void> {
    if (this.isStandalone()) {
      this.toast(this.t('install.standalone'));
      return;
    }
    if (this.installEvent) {
      const event = this.installEvent;
      this.installEvent = null;
      await event.prompt();
      const choice = await event.userChoice;
      if (choice.outcome === 'accepted') {
        this.installedNow = true;
        this.renderShell();
      }
      return;
    }
    this.openInstallHelp();
  }

  private openInstallHelp(): void {
    const content = document.createElement('div');
    const lead = document.createElement('p');
    lead.textContent = this.isStandalone() ? this.t('install.standalone') : this.t('install.lead');
    content.append(lead);
    const sections: Array<[MessageKey, MessageKey]> = [
      ['install.ios.title', 'install.ios.body'],
      ['install.android.title', 'install.android.body'],
      ['install.mac.title', 'install.mac.body'],
      ['install.windows.title', 'install.windows.body'],
      ['install.linux.title', 'install.linux.body'],
    ];
    sections.forEach(([title, body]) => {
      const heading = document.createElement('h3');
      heading.textContent = this.t(title);
      const text = document.createElement('p');
      text.textContent = this.t(body);
      content.append(heading, text);
    });
    const docs = document.createElement('p');
    docs.textContent = this.t('install.docs');
    content.append(docs);
    const links: Array<[string, MessageKey]> = [
      ['https://support.apple.com/en-gb/guide/iphone/iph42ab2f3a7/ios', 'install.link.apple'],
      ['https://support.google.com/chrome/answer/9658361?hl=en-GB', 'install.link.chrome'],
      ['https://learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps-chromium/ux', 'install.link.edge'],
      ['https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Installing', 'install.link.mdn'],
    ];
    links.forEach(([href, key]) => {
      const link = document.createElement('a');
      link.href = href;
      link.target = '_blank';
      link.rel = 'noreferrer';
      link.textContent = this.t(key);
      const line = document.createElement('p');
      line.append(link);
      content.append(line);
    });
    openModal(this.t('install.title'), content, this.t('common.close'));
  }

  private toast(message: string): void {
    document.querySelector('.toast')?.remove();
    const node = document.createElement('div');
    node.className = 'toast';
    node.textContent = message;
    document.body.append(node);
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => node.remove(), 2400);
  }
}
