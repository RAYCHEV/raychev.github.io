(function () {
  const KEY = 'ztable:v1';
  const { prepare, matches, groupProducts } = window.ZSearch;

  const I18N = {
    bg: {
      searchLabel: 'Търсене',
      search: 'Търсене на български или английски',
      settings: 'Настройки',
      share: 'Споделяне',
      info: 'Информация',
      contact: 'Контакт',
      close: 'Затвори',
      'lists.menu': 'Списъци',
      'lists.new': 'Добави нов списък',
      'lists.nameTitle': 'Име на списъка',
      'lists.nameLabel': 'Име',
      'lists.save': 'Запази',
      'lists.prefix': 'списък',
      'lists.addHere': '←добави',
      'lists.listsButton': 'списъци',
      'lists.remove': 'Премахни списъка',
      'lists.pick': 'Маркирай',
      'lists.empty': 'Няма маркирани продукти в този списък.',
      'info.product': 'Информация за продукта',
      clear: 'Изчисти търсенето',
      offline: 'Офлайн',
      tabs: 'Хранителни групи',
      filters: 'Кои продукти да се виждат',
      'tab.protein': 'Протеини',
      'tab.carbohydrate': 'Въглехидрати',
      'tab.fat': 'Мазнини',
      'tab.combined': 'Комбинирани',
      'filter.green': 'Добри',
      'filter.orange': '+ Средни',
      'filter.red': '+ Лоши',
      'status.green': 'Само добри',
      'status.orange': 'Добри и средни',
      'status.red': 'Добри, средни и лоши',
      'col.category': 'Категория',
      'col.categoryShort': 'Кат.',
      'col.product': 'Продукт',
      'col.grams': 'г',
      'col.gramsShort': 'г',
      'col.amount': 'г',
      'col.amountShort': 'г',
      'blocks.label': 'Блокове',
      'blocks.one': 'блок',
      'blocks.many': 'блока',
      'unit.g': 'г',
      'unit.ml': 'мл',
      'unit.pcs.one': 'бр.',
      'unit.pcs.many': 'бр.',
      'unit.tsp': 'ч.л.',
      'color.none': 'Без категория',
      'qty.pending': 'Количеството предстои да бъде определено.',
      'notCounted.many': '(не се броят)',
      'status.proposed': 'Предварителна стойност',
      'status.pending': 'Предстои определяне',
      'status.candidate': 'Допълнителен продукт, предстои одобрение',
      'macro.protein': 'г протеин',
      'macro.carbs': 'г въглехидрати',
      'macro.fat': 'г мазнини',
      'color.green': 'Зелена',
      'color.orange': 'Оранжева',
      'color.red': 'Червена',
      'letter.green': 'З',
      'letter.orange': 'О',
      'letter.red': 'Ч',
      'empty.none': 'Няма добавени продукти.',
      'empty.filter': 'Няма продукти за този избор.',
      'empty.error': 'Списъкът не можа да се зареди.',
      disclaimer: 'Информационен справочник. Не е медицинска препоръка и не гарантира хранителен баланс.',
      'settings.language': 'Език',
      'settings.theme': 'Тема',
      'theme.light': 'Светла',
      'theme.dark': 'Тъмна',
      'theme.system': 'Системна',
      'settings.font': 'Размер на шрифта',
      'settings.density': 'Плътност на редовете',
      'density.compact': 'Плътно',
      'density.normal': 'Нормално',
      'density.comfortable': 'Свободно',
      'settings.sort': 'Подреждане',
      'sort.alpha': 'Азбучно',
      'sort.grams': 'По количество',
      'sort.color': 'По цвят',
      'settings.both': 'Двете наименования',
      'settings.bothHelp': 'Българското и английското име на един ред.',
      'settings.install': 'Инсталиране',
      'install.button': 'Инсталирай',
      'install.done': 'Добавено към устройството.',
      'install.ios': 'В Safari: Споделяне, после Добавяне към началния екран.',
      'install.help': 'След първото отваряне справочникът работи и без интернет.',
      about: 'Цветовете ориентират в рамките на хранителната система. Не са универсална оценка на продуктите.',
    },
    en: {
      searchLabel: 'Search',
      search: 'Search in Bulgarian or English',
      settings: 'Settings',
      share: 'Share',
      info: 'Information',
      contact: 'Contact',
      close: 'Close',
      'lists.menu': 'Lists',
      'lists.new': 'Add a new list',
      'lists.nameTitle': 'List name',
      'lists.nameLabel': 'Name',
      'lists.save': 'Save',
      'lists.prefix': 'list',
      'lists.addHere': '←add',
      'lists.listsButton': 'lists',
      'lists.remove': 'Remove list',
      'lists.pick': 'Mark',
      'lists.empty': 'No products are marked in this list.',
      'info.product': 'Product information',
      clear: 'Clear search',
      offline: 'Offline',
      tabs: 'Food groups',
      filters: 'Which foods to show',
      'tab.protein': 'Protein',
      'tab.carbohydrate': 'Carbohydrates',
      'tab.fat': 'Fats',
      'tab.combined': 'Combined',
      'filter.green': 'Good',
      'filter.orange': '+ Fair',
      'filter.red': '+ Poor',
      'status.green': 'Good only',
      'status.orange': 'Good and fair',
      'status.red': 'Good, fair, and poor',
      'col.category': 'Category',
      'col.categoryShort': 'Cat.',
      'col.product': 'Product',
      'col.grams': 'g',
      'col.gramsShort': 'g',
      'col.amount': 'g',
      'col.amountShort': 'g',
      'blocks.label': 'Blocks',
      'blocks.one': 'block',
      'blocks.many': 'blocks',
      'unit.g': 'g',
      'unit.ml': 'ml',
      'unit.pcs.one': 'pc',
      'unit.pcs.many': 'pcs',
      'unit.tsp': 'tsp',
      'color.none': 'No category',
      'qty.pending': 'Quantity not yet determined.',
      'notCounted.many': '(not counted)',
      'status.proposed': 'Preliminary value',
      'status.pending': 'Not yet determined',
      'status.candidate': 'Additional product, pending approval',
      'color.green': 'Green',
      'color.orange': 'Orange',
      'color.red': 'Red',
      'letter.green': 'G',
      'letter.orange': 'O',
      'letter.red': 'R',
      'empty.none': 'No products yet.',
      'empty.filter': 'No products match this choice.',
      'empty.error': 'The list could not be loaded.',
      disclaimer: 'Informational reference. Not medical advice and not a guarantee of nutritional balance.',
      'settings.language': 'Language',
      'settings.theme': 'Theme',
      'theme.light': 'Light',
      'theme.dark': 'Dark',
      'theme.system': 'System',
      'settings.font': 'Font size',
      'settings.density': 'Row density',
      'density.compact': 'Compact',
      'density.normal': 'Normal',
      'density.comfortable': 'Comfortable',
      'settings.sort': 'Sort',
      'sort.alpha': 'Alphabetical',
      'sort.grams': 'By amount',
      'macro.protein': 'g protein',
      'macro.carbs': 'g carbohydrate',
      'macro.fat': 'g fat',
      'sort.color': 'By color',
      'settings.both': 'Both names',
      'settings.bothHelp': 'Bulgarian and English on the same line.',
      'settings.install': 'Install',
      'install.button': 'Install',
      'install.done': 'Added to this device.',
      'install.ios': 'In Safari: Share, then Add to Home Screen.',
      'install.help': 'After the first open, the reference works offline.',
      about: 'Colors orient you within the food system. They are not a universal rating of the products.',
    },
  };

  const COLOR_RANK = { green: 1, orange: 2, red: 3 };
  const DEFAULTS = {
    lang: 'bg',
    theme: 'system',
    fontSize: 15,
    density: 'compact',
    sort: 'alpha',
    showBoth: false,
    tab: 'protein',
    color: 'red',
    blocks: 1,
  };

  const els = {
    search: document.getElementById('search'),
    clear: document.getElementById('clear-search'),
    rows: document.getElementById('rows'),
    empty: document.getElementById('empty'),
    status: document.getElementById('status'),
    panel: document.getElementById('panel'),
    offline: document.getElementById('offline'),
    dialog: document.getElementById('settings'),
    openSettings: document.getElementById('open-settings'),
    closeSettings: document.getElementById('close-settings'),
    fontSize: document.getElementById('font-size'),
    fontLegend: document.getElementById('font-legend'),
    showBoth: document.getElementById('show-both'),
    sort: document.getElementById('sort'),
    installBox: document.getElementById('install-box'),
    themeColor: document.getElementById('theme-color'),
    detail: document.getElementById('detail'),
    detailTitle: document.getElementById('detail-title'),
    detailBody: document.getElementById('detail-body'),
    openLists: document.getElementById('open-lists'),
    listMenu: document.getElementById('list-menu'),
    listItems: document.getElementById('list-items'),
    addList: document.getElementById('add-list'),
    listDialog: document.getElementById('list-name'),
    listForm: document.getElementById('list-form'),
    listNameInput: document.getElementById('list-name-input'),
    closeListName: document.getElementById('close-list-name'),
    searchMeta: document.getElementById('search-meta'),
    activeListButton: document.getElementById('active-list'),
    addToList: document.getElementById('add-to-list'),
    showLists: document.getElementById('show-lists'),
    contact: document.getElementById('open-contact'),
    table: document.querySelector('.table-wrap table'),
  };

  const state = load();
  let products = [];
  let loaded = false;
  let loadError = false;
  let deferredPrompt = null;

  function oneOf(value, allowed, fallback) {
    return allowed.includes(value) ? value : fallback;
  }

  function readStore() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
      return saved;
    } catch (error) {
      return {};
    }
  }

  function cleanLists(value) {
    if (!Array.isArray(value)) return [];
    const lists = [];
    value.forEach((list) => {
      if (!list || typeof list !== 'object') return;
      const name = typeof list.name === 'string' ? list.name.trim().slice(0, 40) : '';
      const id = typeof list.id === 'string' ? list.id.slice(0, 40) : '';
      if (!name || !id) return;
      const ids = Array.isArray(list.ids) ? list.ids.filter((item) => typeof item === 'string' && item.length < 80).slice(0, 500) : [];
      lists.push({ id: id, name: name, ids: ids });
    });
    return lists.slice(0, 30);
  }

  function load() {
    try {
      const saved = readStore();
      if (!Object.keys(saved).length) return Object.assign({}, DEFAULTS, { lists: [], activeList: null, listOpen: false });
      if (!saved || typeof saved !== 'object') return Object.assign({}, DEFAULTS);
      const fontSize = Number(saved.fontSize);
      const lists = cleanLists(saved.lists);
      const activeList = lists.some((list) => list.id === saved.activeList) ? saved.activeList : null;
      return {
        lang: oneOf(saved.lang, ['bg', 'en'], DEFAULTS.lang),
        theme: oneOf(saved.theme, ['light', 'dark', 'system'], DEFAULTS.theme),
        fontSize: fontSize >= 13 && fontSize <= 20 ? fontSize : DEFAULTS.fontSize,
        density: oneOf(saved.density, ['compact', 'normal', 'comfortable'], DEFAULTS.density),
        sort: oneOf(saved.sort, ['alpha', 'grams', 'color'], DEFAULTS.sort),
        showBoth: Boolean(saved.showBoth),
        tab: oneOf(saved.tab, ['protein', 'carbohydrate', 'fat', 'combined'], DEFAULTS.tab),
        color: oneOf(saved.color, ['green', 'orange', 'red'], DEFAULTS.color),
        blocks: [1, 2, 3, 4].includes(saved.blocks) ? saved.blocks : DEFAULTS.blocks,
        lists: lists,
        activeList: activeList,
        listOpen: Boolean(activeList && saved.listOpen),
      };
    } catch (error) {
      return Object.assign({}, DEFAULTS);
    }
  }

  function save() {
    try {
      const next = Object.assign({}, readStore(), {
        lang: state.lang,
        theme: state.theme,
        fontSize: state.fontSize,
        density: state.density,
        sort: state.sort,
        showBoth: state.showBoth,
        tab: state.tab,
        color: state.color,
        blocks: state.blocks,
        lists: state.lists,
        activeList: state.activeList,
        listOpen: state.listOpen,
      });
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch (error) {
      /* storage can be unavailable; the screen still works for this visit */
    }
  }

  function writeGuide(patch) {
    try {
      localStorage.setItem(KEY, JSON.stringify(Object.assign({}, readStore(), patch)));
    } catch (error) {
      /* same as save */
    }
  }

  function t(key) {
    return I18N[state.lang][key] || key;
  }

  function systemDark() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function applyTheme() {
    const mode = state.theme === 'dark' || (state.theme !== 'light' && systemDark()) ? 'dark' : 'light';
    document.documentElement.dataset.theme = state.theme;
    document.documentElement.dataset.mode = mode;
    document.documentElement.dataset.density = state.density;
    document.documentElement.style.setProperty('--font', state.fontSize + 'px');
    els.themeColor.setAttribute('content', mode === 'dark' ? '#131512' : '#f4f2ec');
  }

  function applyI18n() {
    const dict = I18N[state.lang];
    document.documentElement.lang = state.lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const value = dict[el.getAttribute('data-i18n')];
      if (value != null) el.textContent = value;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = dict[el.getAttribute('data-i18n-placeholder')] || '';
    });
    document.querySelectorAll('[data-i18n-label]').forEach((el) => {
      const value = dict[el.getAttribute('data-i18n-label')];
      if (value != null) el.setAttribute('aria-label', value);
    });
    els.fontLegend.textContent = dict['settings.font'] + ' · ' + state.fontSize;
    if (els.contact) {
      const about = state.lang === 'en' ? 'About ZTable' : 'Относно ZTable';
      els.contact.href = '../contact.html?message=' + encodeURIComponent(about) + '&return=ztable';
    }
    updateInstallUI();
    if (window.ZGuide && ZGuide.refresh) ZGuide.refresh('lang');
    if (detailMembers && els.detail && els.detail.open) fillDetail(detailMembers);
  }

  function locale() {
    return state.lang === 'bg' ? 'bg' : 'en';
  }

  const FRACTIONS = [
    [1 / 2, '½'],
    [1 / 3, '⅓'],
    [2 / 3, '⅔'],
    [1 / 4, '¼'],
    [3 / 4, '¾'],
    [1 / 8, '⅛'],
    [3 / 8, '⅜'],
    [5 / 8, '⅝'],
    [7 / 8, '⅞'],
    [1 / 6, '⅙'],
    [5 / 6, '⅚'],
  ];

  function formatGrams(value) {
    return new Intl.NumberFormat(state.lang === 'bg' ? 'bg-BG' : 'en-GB', {
      maximumFractionDigits: 1,
    }).format(value);
  }

  function formatPretty(value) {
    const sign = value < 0 ? '−' : '';
    const abs = Math.abs(value);
    const whole = Math.floor(abs + 1e-6);
    const fraction = abs - whole;
    if (fraction < 0.02) return sign + String(whole);
    const glyph = FRACTIONS.find((entry) => Math.abs(fraction - entry[0]) < 0.02);
    if (glyph) return sign + (whole ? String(whole) : '') + glyph[1];
    return sign + formatGrams(abs);
  }

  function formatAmount(product, factor) {
    if (product.notCounted || product.quantity == null) return '–';
    const quantity = product.quantity * (factor == null ? 1 : factor);
    const number = formatPretty(quantity);
    const unitKey = product.unit === 'pcs' ? (Math.abs(quantity - 1) < 0.02 ? 'unit.pcs.one' : 'unit.pcs.many') : 'unit.' + product.unit;
    return number + ' ' + t(unitKey);
  }

  function primaryName(product) {
    return state.lang === 'bg' ? product.nameBg : product.nameEn;
  }

  function colorRank(color) {
    return color ? COLOR_RANK[color] : 4;
  }

  function colorVisible(product) {
    if (!product.color) return state.color === 'red';
    return COLOR_RANK[product.color] <= COLOR_RANK[state.color];
  }

  function visibleRows() {
    const query = els.search.value;
    const list = products.filter((product) => product.group === state.tab && colorVisible(product) && matches(product, query));
    const collator = new Intl.Collator(locale(), { sensitivity: 'base', numeric: true });
    const rows = groupProducts(list);
    const amountRank = (row) => (row[0].notCounted || row[0].quantity == null ? Number.POSITIVE_INFINITY : row[0].quantity);
    rows.sort((a, b) => {
      if (state.color !== 'green' || state.sort === 'color') {
        const byColor = colorRank(a[0].color) - colorRank(b[0].color);
        if (byColor) return byColor;
      }
      if (state.sort === 'grams' && amountRank(a) !== amountRank(b)) return amountRank(a) - amountRank(b);
      return collator.compare(primaryName(a[0]), primaryName(b[0])) || collator.compare(a[0].nameEn, b[0].nameEn);
    });
    const picked = currentList();
    if (picked && state.listOpen) return rows.filter((members) => listHas(picked, members));
    return rows;
  }

  function currentList() {
    if (!state.activeList) return null;
    return state.lists.find((list) => list.id === state.activeList) || null;
  }

  function memberIds(members) {
    return members.map((product) => product.id);
  }

  function listHas(list, members) {
    return memberIds(members).some((id) => list.ids.includes(id));
  }

  function setMembers(members, on) {
    const list = currentList();
    if (!list) return;
    const ids = new Set(list.ids);
    memberIds(members).forEach((id) => {
      if (on) ids.add(id);
      else ids.delete(id);
    });
    list.ids = Array.from(ids);
    save();
    render();
  }

  function setListMenuOpen(open) {
    els.listMenu.hidden = !open;
    const expanded = open ? 'true' : 'false';
    els.openLists.setAttribute('aria-expanded', expanded);
    els.showLists.setAttribute('aria-expanded', expanded);
  }

  function closeListMenu() {
    setListMenuOpen(false);
  }

  function infoIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('aria-hidden', 'true');
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '12');
    circle.setAttribute('cy', '12');
    circle.setAttribute('r', '8');
    circle.setAttribute('fill', 'none');
    circle.setAttribute('stroke', 'currentColor');
    circle.setAttribute('stroke-width', '1.8');
    const stem = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    stem.setAttribute('fill', 'none');
    stem.setAttribute('stroke', 'currentColor');
    stem.setAttribute('stroke-width', '1.8');
    stem.setAttribute('stroke-linecap', 'round');
    stem.setAttribute('d', 'M12 11.2V16');
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('cx', '12');
    dot.setAttribute('cy', '8.2');
    dot.setAttribute('r', '0.9');
    dot.setAttribute('fill', 'currentColor');
    svg.append(circle, stem, dot);
    return svg;
  }

  function paintLists() {
    const picked = currentList();
    els.listItems.replaceChildren();
    state.lists.forEach((list) => {
      const row = document.createElement('div');
      row.className = 'list-row';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'list-pick';
      button.dataset.pickList = list.id;
      button.setAttribute('role', 'menuitemradio');
      button.setAttribute('aria-checked', list.id === state.activeList ? 'true' : 'false');
      button.textContent = list.name;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'list-remove';
      remove.dataset.removeList = list.id;
      remove.setAttribute('aria-label', t('lists.remove') + ': ' + list.name);
      remove.textContent = '×';
      row.append(button, remove);
      els.listItems.appendChild(row);
    });
    els.activeListButton.hidden = !picked;
    if (picked) {
      els.activeListButton.textContent = t('lists.prefix') + ': ' + picked.name;
      els.activeListButton.setAttribute('aria-pressed', state.listOpen ? 'true' : 'false');
    }
    els.addToList.setAttribute('aria-pressed', picked && !state.listOpen ? 'true' : 'false');
    if (els.table) els.table.classList.toggle('picking', Boolean(picked));
  }

  function macroTitle(product) {
    const parts = [];
    if (product.protein != null) parts.push(formatGrams(product.protein) + ' ' + t('macro.protein'));
    if (product.carbs != null) parts.push(formatGrams(product.carbs) + ' ' + t('macro.carbs'));
    if (product.fat != null) parts.push(formatGrams(product.fat) + ' ' + t('macro.fat'));
    return parts.join(', ');
  }

  function stripNotCounted(name) {
    return name.replace(/\s*\((?:не се брои|not counted)\)\s*$/iu, '').trim();
  }

  function lowerFirst(name) {
    if (!name) return name;
    return name.charAt(0).toLocaleLowerCase(state.lang === 'bg' ? 'bg' : 'en') + name.slice(1);
  }

  function rowNames(members, pick) {
    if (members.length > 1 && members[0].notCounted) {
      const names = members.map((product, index) => {
        const name = stripNotCounted(pick(product));
        return index === 0 ? name : lowerFirst(name);
      });
      return names.join(', ') + ' ' + t('notCounted.many');
    }
    if (members.length > 1) {
      return members
        .map((product, index) => (index === 0 ? pick(product) : lowerFirst(pick(product))))
        .join(', ');
    }
    return pick(members[0]);
  }

  function productNote(product) {
    if (state.lang === 'en' && product.noteEn) return product.noteEn;
    return product.note || '';
  }

  function detailTitle(members) {
    const lines = [rowNames(members, primaryName)];
    const alt = rowNames(members, (product) => (state.lang === 'bg' ? product.nameEn : product.nameBg));
    if (state.showBoth && alt && alt !== lines[0]) lines[0] += ' · ' + alt;
    members.forEach((product) => {
      const macros = macroTitle(product);
      if (macros) lines.push(primaryName(product) + ': ' + macros);
    });
    const sample = members[0];
    if (sample.quantity == null && !sample.notCounted) lines.push(t('qty.pending'));
    if (sample.status && sample.status !== 'user_confirmed' && !(sample.status === 'pending' && sample.quantity == null)) {
      const label = t('status.' + sample.status);
      if (label && label !== 'status.' + sample.status) lines.push(label);
    }
    const notes = [...new Set(members.map(productNote).filter(Boolean))];
    notes.forEach((note) => lines.push(note));
    return lines.join('\n');
  }

  function render() {
    const rows = loaded && !loadError ? visibleRows() : [];
    const shown = rows.reduce((count, row) => count + row.length, 0);
    const fragment = document.createDocumentFragment();
    const amountHead = document.querySelector('.col-grams');
    amountHead.querySelector('.wide').textContent = t('col.grams');
    amountHead.querySelector('.narrow').textContent = t('col.gramsShort');
    amountHead.setAttribute('aria-label', t('col.grams'));
    const blockWord = state.blocks === 1 ? t('blocks.one') : t('blocks.many');
    document.querySelectorAll('[data-blocks]').forEach((button) => {
      const count = Number(button.dataset.blocks);
      const word = count === 1 ? t('blocks.one') : t('blocks.many');
      button.setAttribute('aria-pressed', count === state.blocks ? 'true' : 'false');
      button.setAttribute('aria-label', count + ' ' + word);
    });
    const blocksLabel = document.getElementById('blocks-label');
    if (blocksLabel) blocksLabel.textContent = blockWord;

    rows.forEach((members) => {
      const sample = members[0];
      const row = document.createElement('tr');
      const category = document.createElement('td');
      category.className = 'cat';
      const dot = document.createElement('span');
      if (sample.color) {
        dot.className = 'dot ' + sample.color;
        dot.textContent = t('letter.' + sample.color);
        dot.title = t('color.' + sample.color);
        dot.setAttribute('aria-label', t('color.' + sample.color));
      } else {
        dot.className = 'dot neutral';
        dot.textContent = '–';
        dot.title = t('color.none');
        dot.setAttribute('aria-label', t('color.none'));
      }
      category.appendChild(dot);

      const nameCell = document.createElement('td');
      const line = document.createElement('div');
      line.className = 'name-line';
      const primary = document.createElement('span');
      primary.className = 'product-name';
      primary.lang = state.lang === 'bg' ? 'bg' : 'en';
      primary.textContent = rowNames(members, primaryName);
      line.appendChild(primary);
      if (state.showBoth) {
        const altName = rowNames(members, (product) => (state.lang === 'bg' ? product.nameEn : product.nameBg));
        if (altName && altName !== primary.textContent) {
          const separator = document.createElement('span');
          separator.className = 'sep';
          separator.setAttribute('aria-hidden', 'true');
          separator.textContent = ' · ';
          const alt = document.createElement('span');
          alt.className = 'secondary';
          alt.lang = state.lang === 'bg' ? 'en' : 'bg';
          alt.textContent = altName;
          line.append(separator, alt);
        }
      }
      const productLine = document.createElement('div');
      productLine.className = 'product-line';
      const picked = currentList();
      if (picked) {
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.className = 'pick';
        box.checked = listHas(picked, members);
        box.setAttribute('aria-label', t('lists.pick') + ' ' + primary.textContent);
        box.addEventListener('click', (event) => event.stopPropagation());
        box.addEventListener('change', () => setMembers(members, box.checked));
        productLine.appendChild(box);
        nameCell.addEventListener('click', (event) => {
          if (event.target === box) return;
          const list = currentList();
          if (!list) return;
          setMembers(members, !listHas(list, members));
        });
      }
      productLine.appendChild(line);
      nameCell.appendChild(productLine);
      nameCell.title = detailTitle(members);

      const grams = document.createElement('td');
      grams.className = 'grams' + (sample.notCounted || sample.quantity == null ? ' pending' : '');
      const gramsLine = document.createElement('span');
      gramsLine.className = 'grams-line';
      const info = document.createElement('button');
      info.type = 'button';
      info.className = 'row-info';
      info.setAttribute('aria-label', t('info.product'));
      info.appendChild(infoIcon());
      info.addEventListener('click', (event) => {
        event.stopPropagation();
        openDetail(members);
      });
      const amount = document.createElement('span');
      amount.className = 'amount';
      amount.textContent = formatAmount(sample, state.blocks);
      gramsLine.append(info, amount);
      grams.append(gramsLine);

      row.append(category, nameCell, grams);
      fragment.appendChild(row);
    });
    els.rows.replaceChildren(fragment);

    document.querySelectorAll('.app [role="tab"]').forEach((tab) => {
      const selected = tab.dataset.tab === state.tab;
      tab.setAttribute('aria-selected', selected ? 'true' : 'false');
      tab.tabIndex = selected ? 0 : -1;
    });
    els.panel.setAttribute('aria-labelledby', 'tab-' + state.tab);
    document.querySelectorAll('.app [data-color]').forEach((button) => {
      button.setAttribute('aria-checked', button.dataset.color === state.color ? 'true' : 'false');
    });
    document.querySelectorAll('[data-segment]').forEach((button) => {
      const pressed = state[button.dataset.segment] === button.dataset.value;
      button.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    });

    paintLists();
    els.clear.hidden = els.search.value.length === 0;
    els.status.textContent = t('status.' + state.color) + ' · ' + (loadError ? 0 : shown);
    els.empty.hidden = !loaded || rows.length > 0;
    if (loadError) els.empty.textContent = t('empty.error');
    else if (products.length === 0) els.empty.textContent = t('empty.none');
    else if (currentList() && state.listOpen && !els.search.value.trim()) els.empty.textContent = t('lists.empty');
    else els.empty.textContent = t('empty.filter');
    els.panel.setAttribute('aria-busy', loaded ? 'false' : 'true');
  }

  let detailMembers = null;

  function fillDetail(members) {
    const sample = members[0];
    els.detailTitle.textContent = rowNames(members, primaryName);
    const body = els.detailBody;
    body.replaceChildren();
    const amount = document.createElement('p');
    amount.className = 'detail-amount';
    const blockWord = state.blocks === 1 ? t('blocks.one') : t('blocks.many');
    amount.textContent = sample.notCounted ? t('notCounted.many') : formatAmount(sample, state.blocks) + ' · ' + state.blocks + ' ' + blockWord;
    const group = document.createElement('p');
    group.textContent = t('tab.' + sample.group);
    body.append(amount, group);
    if (sample.color) {
      const color = document.createElement('p');
      color.textContent = t('color.' + sample.color);
      body.append(color);
    }
    detailTitle(members)
      .split('\n')
      .slice(1)
      .forEach((line) => {
        const note = document.createElement('p');
        note.textContent = line;
        body.append(note);
      });
  }

  function openDetail(members) {
    detailMembers = members;
    fillDetail(members);
    if (!els.detail.open) els.detail.showModal();
  }

  function ios() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function standalone() {
    return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  }

  function platform() {
    if (ios()) return 'ios';
    const ua = navigator.userAgent || '';
    if (/android/i.test(ua)) return 'android';
    if (/win/i.test(ua)) return 'windows';
    if (/mac/i.test(ua)) return 'mac';
    if (/linux/i.test(ua)) return 'linux';
    return 'linux';
  }

  function updateInstallUI() {
    els.installBox.replaceChildren();
    const note = document.createElement('p');
    note.className = 'install-note';
    if (standalone()) {
      note.textContent = t('install.done');
      els.installBox.appendChild(note);
      return;
    }
    if (deferredPrompt) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'primary';
      button.textContent = t('install.button');
      button.addEventListener('click', async () => {
        try {
          deferredPrompt.prompt();
          await deferredPrompt.userChoice;
        } catch (error) {
          /* the browser dismissed the prompt */
        }
        deferredPrompt = null;
        updateInstallUI();
      });
      els.installBox.appendChild(button);
    }
    note.textContent = ios() ? t('install.ios') : t('install.help');
    els.installBox.appendChild(note);
  }

  function setOffline() {
    els.offline.hidden = navigator.onLine;
  }

  function bind() {
    document.getElementById('search-form').addEventListener('submit', (event) => event.preventDefault());
    els.search.addEventListener('input', render);
    els.clear.addEventListener('click', () => {
      els.search.value = '';
      render();
      els.search.focus();
    });

    document.querySelectorAll('.app [role="tab"]').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.tab = tab.dataset.tab;
        save();
        render();
      });
    });
    document.querySelector('.app .tabs').addEventListener('keydown', (event) => {
      const buttons = Array.from(document.querySelectorAll('[role="tab"]'));
      const index = buttons.indexOf(document.activeElement);
      if (index < 0) return;
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % buttons.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + buttons.length) % buttons.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = buttons.length - 1;
      else return;
      event.preventDefault();
      buttons[next].focus();
      buttons[next].click();
    });

    document.querySelectorAll('.app [data-color]').forEach((button) => {
      button.addEventListener('click', () => {
        state.color = button.dataset.color;
        save();
        render();
      });
    });

    document.querySelectorAll('[data-blocks]').forEach((button) => {
      button.addEventListener('click', () => {
        const blocks = Number(button.dataset.blocks);
        if (![1, 2, 3, 4].includes(blocks)) return;
        state.blocks = blocks;
        save();
        render();
      });
    });

    els.openSettings.addEventListener('click', () => els.dialog.showModal());
    els.closeSettings.addEventListener('click', () => els.dialog.close());
    document.getElementById('close-detail').addEventListener('click', () => els.detail.close());

    function toggleListMenu(event) {
      event.stopPropagation();
      setListMenuOpen(els.listMenu.hidden);
    }
    els.openLists.addEventListener('click', toggleListMenu);
    els.showLists.addEventListener('click', toggleListMenu);
    els.addToList.addEventListener('click', () => {
      if (!currentList()) {
        closeListMenu();
        els.listNameInput.value = '';
        els.listDialog.showModal();
        els.listNameInput.focus();
        return;
      }
      if (!state.listOpen) return;
      state.listOpen = false;
      save();
      render();
    });
    document.addEventListener('click', (event) => {
      if (els.listMenu.hidden) return;
      if (els.listMenu.contains(event.target) || els.openLists.contains(event.target) || els.showLists.contains(event.target)) return;
      closeListMenu();
    });
    els.listMenu.addEventListener('click', (event) => {
      const remove = event.target.closest('[data-remove-list]');
      if (remove) {
        const id = remove.dataset.removeList;
        state.lists = state.lists.filter((list) => list.id !== id);
        if (state.activeList === id) {
          state.activeList = null;
          state.listOpen = false;
        }
        save();
        render();
        return;
      }
      const pick = event.target.closest('[data-pick-list]');
      if (!pick) return;
      const id = pick.dataset.pickList;
      if (state.activeList === id) {
        state.activeList = null;
        state.listOpen = false;
      } else {
        state.activeList = id;
        state.listOpen = true;
      }
      closeListMenu();
      save();
      render();
    });
    els.addList.addEventListener('click', () => {
      closeListMenu();
      els.listNameInput.value = '';
      els.listDialog.showModal();
      els.listNameInput.focus();
    });
    els.closeListName.addEventListener('click', () => els.listDialog.close());
    els.listForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = els.listNameInput.value.trim().slice(0, 40);
      if (!name) return;
      const id = 'l' + Date.now().toString(36);
      state.lists.push({ id: id, name: name, ids: [] });
      state.activeList = id;
      state.listOpen = false;
      els.listDialog.close();
      save();
      render();
    });
    els.activeListButton.addEventListener('click', () => {
      if (!currentList()) return;
      state.listOpen = !state.listOpen;
      save();
      render();
    });

    document.querySelectorAll('[data-segment]').forEach((button) => {
      button.addEventListener('click', () => {
        state[button.dataset.segment] = button.dataset.value;
        save();
        applyTheme();
        applyI18n();
        render();
      });
    });

    els.fontSize.value = String(state.fontSize);
    els.fontSize.addEventListener('input', () => {
      state.fontSize = Number(els.fontSize.value);
      save();
      applyTheme();
      applyI18n();
    });

    els.sort.value = state.sort;
    els.sort.addEventListener('change', () => {
      state.sort = els.sort.value;
      save();
      render();
    });

    els.showBoth.checked = state.showBoth;
    els.showBoth.addEventListener('change', () => {
      state.showBoth = els.showBoth.checked;
      save();
      render();
    });

    document.addEventListener('keydown', (event) => {
      const typing = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
      const modalOpen = els.dialog.open || els.detail.open || els.listDialog.open;
      if (event.key === '/' && !typing && !modalOpen) {
        event.preventDefault();
        els.search.focus();
      }
      if (event.key === 'Escape' && !els.listMenu.hidden) closeListMenu();
      if (event.key === 'Escape' && document.activeElement === els.search && els.search.value) {
        els.search.value = '';
        render();
      }
    });

    window.addEventListener('online', setOffline);
    window.addEventListener('offline', setOffline);
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (state.theme === 'system') applyTheme();
    });
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredPrompt = event;
      updateInstallUI();
      if (window.ZGuide && ZGuide.refresh) ZGuide.refresh('install');
    });
    window.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      updateInstallUI();
    });
  }

  async function loadFoods() {
    try {
      const response = await fetch('foods.json', { cache: 'no-cache' });
      if (!response.ok) throw new Error('status ' + response.status);
      const data = await response.json();
      const list = Array.isArray(data) ? data : data && Array.isArray(data.products) ? data.products : [];
      products = list.map(prepare).filter(Boolean);
      loadError = false;
    } catch (error) {
      products = [];
      loadError = true;
    } finally {
      loaded = true;
      render();
      if (window.ZGuide && ZGuide.refresh) ZGuide.refresh('data');
    }
  }

  function registerWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload());
    }
    navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' }).catch(() => {});
  }

  function promptInstall() {
    if (!deferredPrompt) return Promise.resolve('unavailable');
    const prompt = deferredPrompt;
    deferredPrompt = null;
    updateInstallUI();
    return Promise.resolve()
      .then(() => prompt.prompt())
      .then(() => prompt.userChoice)
      .then((choice) => (choice && choice.outcome ? choice.outcome : 'dismissed'))
      .catch(() => 'unavailable');
  }

  try {
    applyTheme();
    applyI18n();
    bind();
    render();
    setOffline();
    loadFoods();
    registerWorker();
    if (window.ZGuide) {
      ZGuide.start({
        getLang: () => state.lang,
        setLang: (code) => {
          state.lang = oneOf(code, ['bg', 'en'], state.lang);
          save();
          applyTheme();
          applyI18n();
          render();
        },
        read: readStore,
        write: writeGuide,
        getProducts: () => products,
        formatAmount: formatAmount,
        installState: () => ({
          canPrompt: !!deferredPrompt,
          standalone: standalone(),
          platform: platform(),
        }),
        promptInstall: promptInstall,
        focusSearch: () => {
          if (els.search) els.search.focus();
        },
      });
    }
  } catch (error) {
    /* the table still works if the introduction fails to open */
  }
  document.documentElement.removeAttribute('data-intro');
})();
