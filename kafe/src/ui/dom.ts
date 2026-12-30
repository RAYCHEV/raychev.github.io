import { DISCORD_INVITE_URL } from '../config';

export function clear(node: HTMLElement): void {
  node.replaceChildren();
}

export function button(label: string, className = 'ghost'): HTMLButtonElement {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = className;
  el.textContent = label;
  return el;
}

export function discordLogo(): HTMLElement {
  const mark = document.createElement('span');
  mark.className = 'discord-logo';
  mark.setAttribute('aria-hidden', 'true');
  const light = document.createElement('img');
  light.className = 'discord-logo-on-light';
  light.src = `${import.meta.env.BASE_URL}discord.svg`;
  light.alt = '';
  const dark = document.createElement('img');
  dark.className = 'discord-logo-on-dark';
  dark.src = `${import.meta.env.BASE_URL}discord-white.svg`;
  dark.alt = '';
  mark.append(light, dark);
  return mark;
}

export function discordLink(label: string, className: string, withText = false): HTMLAnchorElement {
  const link = document.createElement('a');
  link.href = DISCORD_INVITE_URL;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.className = className;
  link.setAttribute('aria-label', label);
  link.title = label;
  link.append(discordLogo());
  if (withText) {
    const text = document.createElement('span');
    text.textContent = label;
    link.append(text);
  }
  return link;
}

export function shareButton(label: string, className = 'ghost'): HTMLButtonElement {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = `${className} share-btn`.trim();
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '18');
  svg.setAttribute('height', '18');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('fill', 'currentColor');
  path.setAttribute(
    'd',
    'M18 16.1c-.8 0-1.5.3-2 .8l-7.1-4.1c.1-.3.1-.5.1-.8s0-.5-.1-.8L16 7.1c.5.5 1.2.8 2 .8 1.7 0 3-1.3 3-3s-1.3-3-3-3-3 1.3-3 3c0 .3 0 .5.1.8L8 9.8C7.5 9.3 6.8 9 6 9 4.3 9 3 10.3 3 12s1.3 3 3 3c.8 0 1.5-.3 2-.8l7.1 4.1c-.1.2-.1.5-.1.7 0 1.7 1.3 3 3 3s3-1.3 3-3-1.3-3-3-3z',
  );
  svg.append(path);
  const text = document.createElement('span');
  text.textContent = label;
  el.append(svg, text);
  return el;
}

let infoCount = 0;

export function infoToggle(label: string, paragraphs: string[]): { button: HTMLButtonElement; panel: HTMLElement } {
  infoCount += 1;
  const panelId = `info-${infoCount}`;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `info-btn bauble-${['red', 'gold', 'green'][(infoCount - 1) % 3]}`;
  btn.textContent = 'i';
  btn.setAttribute('aria-label', label);
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', panelId);
  const panel = document.createElement('div');
  panel.className = 'info-panel';
  panel.id = panelId;
  panel.hidden = true;
  paragraphs.forEach((text) => {
    const line = document.createElement('p');
    line.textContent = text;
    panel.append(line);
  });
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
  });
  return { button: btn, panel };
}

export function openModal(title: string, content: HTMLElement, closeLabel: string): { close: () => void; root: HTMLElement } {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const dialog = document.createElement('div');
  dialog.className = 'modal';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-label', title);
  const heading = document.createElement('h2');
  heading.textContent = title;
  const closeBtn = button(closeLabel, 'ghost');
  dialog.append(heading, content, closeBtn);
  backdrop.append(dialog);
  document.body.append(backdrop);
  const previously = document.activeElement as HTMLElement | null;
  closeBtn.focus();

  const close = () => {
    backdrop.remove();
    previously?.focus();
  };
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  });
  return { close, root: dialog };
}

export function confirmDialog(title: string, body: string, confirmLabel: string, cancelLabel: string, danger = false): Promise<boolean> {
  return new Promise((resolve) => {
    const content = document.createElement('div');
    const text = document.createElement('p');
    text.textContent = body;
    const actions = document.createElement('div');
    actions.className = 'actions';
    const cancel = button(cancelLabel, 'ghost');
    const confirm = button(confirmLabel, danger ? 'danger' : 'btn');
    actions.append(cancel, confirm);
    content.append(text, actions);
    const modal = openModal(title, content, cancelLabel);
    const finish = (value: boolean) => {
      modal.close();
      resolve(value);
    };
    cancel.addEventListener('click', () => finish(false));
    confirm.addEventListener('click', () => finish(true));
  });
}
