import { STORAGE } from '../config';
import { defaultParams } from '../engine/defaults';
import { hydrateParams } from '../engine/hydrate';
import { validateParams } from '../engine/validate';
import type { DraftState } from '../recipes/types';

export function defaultDraft(): DraftState {
  return {
    params: defaultParams(),
    name: '',
    coffeeName: '',
    notes: '',
    editingId: null,
    machineName: null,
  };
}

export function loadDraft(): DraftState | null {
  try {
    const raw = localStorage.getItem(STORAGE.draft);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DraftState>;
    const checked = validateParams(hydrateParams(parsed.params));
    if (!checked.ok) return null;
    return {
      params: checked.params,
      name: typeof parsed.name === 'string' ? parsed.name.slice(0, 80) : '',
      coffeeName: typeof parsed.coffeeName === 'string' ? parsed.coffeeName.slice(0, 80) : '',
      notes: typeof parsed.notes === 'string' ? parsed.notes.slice(0, 600) : '',
      editingId: typeof parsed.editingId === 'string' ? parsed.editingId : null,
      machineName: typeof parsed.machineName === 'string' ? parsed.machineName.slice(0, 80) : null,
    };
  } catch {
    return null;
  }
}

export function saveDraft(draft: DraftState): void {
  localStorage.setItem(STORAGE.draft, JSON.stringify(draft));
}
