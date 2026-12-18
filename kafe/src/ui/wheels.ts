import { infoToggle } from './dom';
import { clampIndex, indexFromOffset, snapToStep } from './wheel-math';

export interface WheelItem {
  value: string;
  label: string;
}

export interface WheelOptions {
  id: string;
  label: string;
  unit: string;
  items: WheelItem[];
  value: string;
  help: string;
  info?: string;
  numeric?: { min: number; max: number; step: number };
  onChange: (value: string) => void;
  onFeedback: () => void;
}

const ITEM = 44;

export class WheelControl {
  readonly element: HTMLElement;
  private items: WheelItem[];
  private index = 0;
  private offset = 0;
  private dragging = false;
  private startY = 0;
  private startOffset = 0;
  private track: HTMLElement;
  private spin: HTMLElement;
  private edit: HTMLInputElement;
  private labelEl: HTMLElement;
  private unitEl: HTMLElement;

  constructor(private options: WheelOptions) {
    this.items = options.items;
    this.element = document.createElement('div');
    this.element.className = 'wheel';
    this.element.dataset.wheel = options.id;

    const face = document.createElement('div');
    face.className = 'wheel-face';
    face.tabIndex = 0;
    face.setAttribute('role', 'spinbutton');
    this.spin = face;
    const ticks = document.createElement('div');
    ticks.className = 'wheel-ticks';
    ticks.setAttribute('aria-hidden', 'true');
    this.track = document.createElement('div');
    this.track.className = 'wheel-track';
    const selection = document.createElement('div');
    selection.className = 'wheel-selection';
    selection.setAttribute('aria-hidden', 'true');
    face.append(ticks, this.track, selection);

    const caption = document.createElement('div');
    caption.className = 'wheel-caption';
    this.labelEl = document.createElement('div');
    this.labelEl.className = 'wheel-label';
    caption.append(this.labelEl);
    let infoPanel: HTMLElement | null = null;
    if (options.info) {
      const info = infoToggle(options.label, [options.info]);
      info.button.classList.add('info-btn-sm');
      caption.append(info.button);
      infoPanel = info.panel;
    }
    this.unitEl = document.createElement('div');
    this.unitEl.className = 'wheel-unit';
    this.edit = document.createElement('input');
    this.edit.className = 'wheel-edit';
    this.edit.inputMode = options.numeric ? 'decimal' : 'text';
    this.edit.setAttribute('aria-label', options.label);
    const help = document.createElement('p');
    help.className = 'sr-only';
    help.id = `${options.id}-help`;
    help.textContent = options.help;

    this.element.append(face, caption, this.unitEl);
    if (infoPanel) this.element.append(infoPanel);
    this.element.append(this.edit, help);
    this.renderItems();
    this.setLabels(options.label, options.unit, options.help);
    this.setValue(options.value, true);
    this.bind();
  }

  setLabels(label: string, unit: string, help: string): void {
    this.options.label = label;
    this.options.unit = unit;
    this.options.help = help;
    this.labelEl.textContent = label;
    this.unitEl.textContent = unit;
    this.edit.setAttribute('aria-label', label);
    this.spin.setAttribute('aria-describedby', `${this.options.id}-help`);
    const helpEl = this.element.querySelector(`#${CSS.escape(this.options.id)}-help`);
    if (helpEl) helpEl.textContent = help;
    this.syncAria();
  }

  setItems(items: WheelItem[], value: string): void {
    this.items = items;
    this.renderItems();
    this.setValue(value, true);
  }

  setValue(value: string, silent: boolean): void {
    const next = Math.max(0, this.items.findIndex((item) => item.value === value));
    const changed = next !== this.index;
    this.index = next < 0 ? 0 : next;
    this.offset = this.index * ITEM;
    this.paint();
    this.edit.value = this.items[this.index]?.label ?? value;
    this.syncAria();
    if (changed && !silent) this.options.onChange(this.items[this.index].value);
  }

  private renderItems(): void {
    this.track.replaceChildren();
    this.items.forEach((item, index) => {
      const node = document.createElement('div');
      node.className = 'wheel-item';
      node.textContent = item.label;
      node.dataset.index = String(index);
      this.track.append(node);
    });
  }

  private paint(): void {
    this.track.style.transform = `translateY(${-this.offset}px)`;
    [...this.track.children].forEach((child, index) => {
      child.classList.toggle('is-selected', index === this.index);
    });
  }

  private syncAria(): void {
    const item = this.items[this.index];
    this.spin.setAttribute('aria-label', this.options.label);
    this.spin.setAttribute('aria-valuetext', `${item?.label ?? ''} ${this.options.unit}`.trim());
    if (this.options.numeric) {
      this.spin.setAttribute('aria-valuemin', String(this.options.numeric.min));
      this.spin.setAttribute('aria-valuemax', String(this.options.numeric.max));
      this.spin.setAttribute('aria-valuenow', item?.value ?? '');
    }
  }

  private commit(index: number, feedback: boolean): void {
    const next = clampIndex(index, this.items.length);
    if (next === this.index && this.offset === next * ITEM) {
      this.offset = next * ITEM;
      this.paint();
      return;
    }
    const changed = next !== this.index;
    this.index = next;
    this.offset = next * ITEM;
    this.paint();
    this.edit.value = this.items[next].label;
    this.syncAria();
    if (changed) {
      if (feedback) this.options.onFeedback();
      this.options.onChange(this.items[next].value);
    }
  }

  private bind(): void {
    const face = this.element.querySelector('.wheel-face') as HTMLElement;
    face.addEventListener('pointerdown', (event) => {
      this.dragging = true;
      this.startY = event.clientY;
      this.startOffset = this.offset;
      face.setPointerCapture(event.pointerId);
    });
    face.addEventListener('pointermove', (event) => {
      if (!this.dragging) return;
      const maxOffset = (this.items.length - 1) * ITEM;
      const raw = Math.min(maxOffset, Math.max(0, this.startOffset + (this.startY - event.clientY)));
      this.offset = raw;
      this.paint();
      const next = indexFromOffset(raw, ITEM, this.items.length);
      if (next !== this.index) {
        this.index = next;
        this.syncAria();
        this.edit.value = this.items[next].label;
        this.options.onFeedback();
        this.options.onChange(this.items[next].value);
        this.paint();
      }
    });
    const endDrag = () => {
      if (!this.dragging) return;
      this.dragging = false;
      this.offset = this.index * ITEM;
      this.paint();
    };
    face.addEventListener('pointerup', endDrag);
    face.addEventListener('pointercancel', endDrag);
    face.addEventListener(
      'wheel',
      (event) => {
        event.preventDefault();
        const direction = event.deltaY > 0 ? 1 : -1;
        this.commit(this.index + direction, true);
      },
      { passive: false },
    );
    this.spin.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowUp' || event.key === 'ArrowRight') {
        event.preventDefault();
        this.commit(this.index + 1, true);
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') {
        event.preventDefault();
        this.commit(this.index - 1, true);
      } else if (event.key === 'Home') {
        event.preventDefault();
        this.commit(0, true);
      } else if (event.key === 'End') {
        event.preventDefault();
        this.commit(this.items.length - 1, true);
      } else if (event.key === 'PageUp') {
        event.preventDefault();
        this.commit(this.index + 5, true);
      } else if (event.key === 'PageDown') {
        event.preventDefault();
        this.commit(this.index - 5, true);
      }
    });
    this.edit.addEventListener('change', () => this.applyTyped());
    this.edit.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        this.applyTyped();
      }
    });
  }

  private applyTyped(): void {
    const raw = this.edit.value.trim().replace(',', '.');
    if (this.options.numeric) {
      const parsed = Number(raw);
      if (!Number.isFinite(parsed)) {
        this.edit.value = this.items[this.index].label;
        return;
      }
      const snapped = snapToStep(parsed, this.options.numeric.min, this.options.numeric.max, this.options.numeric.step);
      const match = this.items.findIndex((item) => Number(item.value) === snapped);
      if (match >= 0) this.commit(match, true);
      return;
    }
    const match = this.items.findIndex((item) => item.label.toLowerCase() === raw.toLowerCase() || item.value === raw);
    if (match >= 0) this.commit(match, true);
    else this.edit.value = this.items[this.index].label;
  }
}
