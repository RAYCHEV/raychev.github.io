import { STORAGE } from '../config';
import { isKnownGrinder } from '../grinders/registry';
import type { GrinderMemory, GrinderMemoryEntry } from '../grinders/switch';
import type { GrinderId } from '../grinders/types';

export function loadGrinderMemory(): GrinderMemory {
  try {
    const raw = localStorage.getItem(STORAGE.grinders);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, GrinderMemoryEntry>;
    const memory: GrinderMemory = {};
    for (const [id, entry] of Object.entries(parsed)) {
      if (!isKnownGrinder(id) || !entry || typeof entry !== 'object') continue;
      memory[id as GrinderId] = entry;
    }
    return memory;
  } catch {
    return {};
  }
}

export function saveGrinderMemory(memory: GrinderMemory): void {
  localStorage.setItem(STORAGE.grinders, JSON.stringify(memory));
}
