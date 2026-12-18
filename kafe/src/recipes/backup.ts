import { BACKUP_VERSION, ENGINE_VERSION } from '../config';
import { createId } from './ids';
import { parseEquipment, parseRecipe } from './schema';
import type { EquipmentProfile, Recipe } from './types';

export interface BackupSettings {
  language?: 'bg' | 'en';
  theme?: 'christmas' | 'light' | 'dark' | 'system';
  sound?: boolean;
  vibration?: boolean;
  mode?: 'basic' | 'advanced';
  defaultEquipmentId?: string | null;
}

export interface BackupFile {
  format: 'kafe-backup';
  version: 1;
  exportedAt: string;
  engineVersion: string;
  recipes: Recipe[];
  equipment: EquipmentProfile[];
  settings: BackupSettings;
}

export interface ImportIssue {
  index: number;
  kind: 'recipe' | 'equipment';
  error: string;
}

export interface ImportPreview {
  recipes: Recipe[];
  equipment: EquipmentProfile[];
  settings: BackupSettings | null;
  conflicts: string[];
  equipmentConflicts: string[];
  invalid: ImportIssue[];
}

export type ConflictPolicy = 'keep-both' | 'skip' | 'replace';

export function exportBackup(
  recipes: Recipe[],
  equipment: EquipmentProfile[],
  settings: BackupSettings,
  now = new Date(),
): BackupFile {
  return {
    format: 'kafe-backup',
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    engineVersion: ENGINE_VERSION,
    recipes,
    equipment,
    settings,
  };
}

export function parseBackup(value: unknown): { ok: true; preview: ImportPreview } | { ok: false; error: string } {
  if (!value || typeof value !== 'object') return { ok: false, error: 'backup must be a JSON object' };
  const raw = value as Record<string, unknown>;
  if (raw.format !== 'kafe-backup') return { ok: false, error: 'not a kafe backup' };
  if (raw.version !== BACKUP_VERSION) return { ok: false, error: 'unsupported backup version' };
  if (!Array.isArray(raw.recipes)) return { ok: false, error: 'recipes must be an array' };
  const equipmentRaw = raw.equipment == null ? [] : raw.equipment;
  if (!Array.isArray(equipmentRaw)) return { ok: false, error: 'equipment must be an array' };

  const recipes: Recipe[] = [];
  const equipment: EquipmentProfile[] = [];
  const invalid: ImportIssue[] = [];

  raw.recipes.forEach((item, index) => {
    const parsed = parseRecipe(item);
    if (parsed.ok) recipes.push(parsed.value);
    else invalid.push({ index, kind: 'recipe', error: parsed.error });
  });
  equipmentRaw.forEach((item, index) => {
    const parsed = parseEquipment(item);
    if (parsed.ok) equipment.push(parsed.value);
    else invalid.push({ index, kind: 'equipment', error: parsed.error });
  });

  let settings: BackupSettings | null = null;
  if (raw.settings && typeof raw.settings === 'object') {
    const source = raw.settings as Record<string, unknown>;
    settings = {};
    if (source.language === 'bg' || source.language === 'en') settings.language = source.language;
    if (source.theme === 'christmas' || source.theme === 'light' || source.theme === 'dark' || source.theme === 'system') settings.theme = source.theme;
    if (typeof source.sound === 'boolean') settings.sound = source.sound;
    if (typeof source.vibration === 'boolean') settings.vibration = source.vibration;
    if (source.mode === 'basic' || source.mode === 'advanced') settings.mode = source.mode;
    if (source.defaultEquipmentId === null || typeof source.defaultEquipmentId === 'string') {
      settings.defaultEquipmentId = source.defaultEquipmentId as string | null;
    }
  }

  return {
    ok: true,
    preview: {
      recipes,
      equipment,
      settings,
      conflicts: [],
      equipmentConflicts: [],
      invalid,
    },
  };
}

export function withConflicts(preview: ImportPreview, existingRecipes: Recipe[], existingEquipment: EquipmentProfile[]): ImportPreview {
  const recipeIds = new Set(existingRecipes.map((recipe) => recipe.id));
  const equipmentIds = new Set(existingEquipment.map((item) => item.id));
  return {
    ...preview,
    conflicts: preview.recipes.filter((recipe) => recipeIds.has(recipe.id)).map((recipe) => recipe.id),
    equipmentConflicts: preview.equipment.filter((item) => equipmentIds.has(item.id)).map((item) => item.id),
  };
}

export function applyRecipeImport(
  existing: Recipe[],
  incoming: Recipe[],
  policy: ConflictPolicy,
  replaceIds: string[] = [],
): Recipe[] {
  const next = existing.map((recipe) => ({ ...recipe }));
  const byId = new Map(next.map((recipe) => [recipe.id, recipe]));
  const replace = new Set(replaceIds);
  for (const recipe of incoming) {
    const current = byId.get(recipe.id);
    if (!current) {
      next.push({ ...recipe });
      byId.set(recipe.id, recipe);
      continue;
    }
    if (policy === 'skip') continue;
    if (policy === 'replace' && replace.has(recipe.id)) {
      const index = next.findIndex((item) => item.id === recipe.id);
      next[index] = { ...recipe };
      byId.set(recipe.id, recipe);
      continue;
    }
    const copy = { ...recipe, id: createId() };
    next.push(copy);
    byId.set(copy.id, copy);
  }
  return next;
}

export function applyEquipmentImport(
  existing: EquipmentProfile[],
  incoming: EquipmentProfile[],
  policy: ConflictPolicy,
  replaceIds: string[] = [],
): EquipmentProfile[] {
  const next = existing.map((item) => ({ ...item }));
  const byId = new Map(next.map((item) => [item.id, item]));
  const replace = new Set(replaceIds);
  for (const item of incoming) {
    const current = byId.get(item.id);
    if (!current) {
      next.push({ ...item });
      byId.set(item.id, item);
      continue;
    }
    if (policy === 'skip') continue;
    if (policy === 'replace' && replace.has(item.id)) {
      const index = next.findIndex((entry) => entry.id === item.id);
      next[index] = { ...item };
      byId.set(item.id, item);
      continue;
    }
    const copy = { ...item, id: createId() };
    next.push(copy);
    byId.set(copy.id, copy);
  }
  return next;
}
