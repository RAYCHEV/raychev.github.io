import { ENGINE_VERSION, RECIPE_SCHEMA_VERSION } from '../config';
import { hydrateParams } from '../engine/hydrate';
import { validateParams } from '../engine/validate';
import type { EspressoParams } from '../engine/types';
import { getGrinder, isKnownGrinder } from '../grinders/registry';
import type { AdjustmentMechanism, BurrId } from '../grinders/types';
import { createId } from './ids';
import type { EquipmentProfile, Recipe, RecipeInput, TastingRecord } from './types';

export type ParseResult<T> = { ok: true; value: T } | { ok: false; error: string };

const NAME_MAX = 80;
const TEXT_MAX = 600;

function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length > max) return null;
  return trimmed;
}

function cleanScore(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 5) return null;
  return value;
}

function finite(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function parseTasting(value: unknown): ParseResult<TastingRecord | null> {
  if (value == null) return { ok: true, value: null };
  if (typeof value !== 'object') return { ok: false, error: 'tasting must be an object' };
  const raw = value as Record<string, unknown>;
  const keys = ['sourness', 'acidity', 'sweetness', 'bitterness', 'saltiness', 'astringency', 'body', 'balance'] as const;
  const tasting = { notes: '' } as TastingRecord;
  for (const key of keys) {
    const score = cleanScore(raw[key]);
    if (score == null) return { ok: false, error: `tasting.${key} must be an integer from 1 to 5` };
    tasting[key] = score;
  }
  const notes = raw.notes == null ? '' : cleanText(raw.notes, TEXT_MAX);
  if (notes == null) return { ok: false, error: 'tasting notes are too long' };
  tasting.notes = notes;
  return { ok: true, value: tasting };
}

export function recipeToParams(recipe: Recipe): EspressoParams {
  return hydrateParams({
    grinderId: recipe.grinderId,
    dose: recipe.dose,
    yield: recipe.yield,
    grindClicks: recipe.grindClicks,
    zeroClicks: recipe.grinderZeroClicks,
    temperature: recipe.temperature,
    time: recipe.time,
    roast: recipe.roast,
    pressure: recipe.pressure,
    preinfusion: recipe.preinfusion,
    basketCapacity: recipe.basketCapacity,
    basketType: recipe.basketType,
    puckPrep: recipe.puckPrep,
    coffeeAgeDays: recipe.coffeeAgeDays,
    variety: recipe.variety,
    water: recipe.water,
    rpm: recipe.rpm,
    burrId: recipe.burrId,
    customBurr: recipe.customBurr,
    hardwareRevision: recipe.hardwareRevision,
    referenceDial: recipe.referenceDial,
  });
}

function grinderFields(params: EspressoParams): Pick<
  Recipe,
  'grinderId' | 'grinderModel' | 'hardwareRevision' | 'adjustment' | 'burrId' | 'customBurr' | 'rpm' | 'referenceDial' | 'grinderUnavailable'
> {
  const grinder = getGrinder(params.grinderId);
  return {
    grinderId: params.grinderId,
    grinderModel: grinder?.name ?? params.grinderId,
    hardwareRevision: params.hardwareRevision,
    adjustment: grinder?.adjustment ?? 'unknown',
    burrId: params.burrId,
    customBurr: params.customBurr,
    rpm: params.rpm,
    referenceDial: params.referenceDial,
    grinderUnavailable: !grinder,
  };
}

export function createRecipe(input: RecipeInput, now = new Date()): Recipe {
  const checked = validateParams(hydrateParams(input.params));
  if (!checked.ok) throw new Error(checked.issues.join('; '));
  const name = input.name.trim();
  if (!name) throw new Error('Recipe name is required');
  if (name.length > NAME_MAX) throw new Error('Recipe name is too long');
  const coffeeName = input.coffeeName.trim();
  if (coffeeName.length > NAME_MAX) throw new Error('Coffee name is too long');
  const notes = input.notes.trim();
  if (notes.length > TEXT_MAX) throw new Error('Notes are too long');
  const rating = Number.isInteger(input.rating) && input.rating >= 0 && input.rating <= 5 ? input.rating : 0;
  const stamp = now.toISOString();
  return {
    id: input.id ?? createId(),
    schemaVersion: RECIPE_SCHEMA_VERSION,
    method: 'espresso',
    name,
    coffeeName,
    roast: checked.params.roast,
    ...grinderFields(checked.params),
    grindClicks: checked.params.grindClicks,
    grinderZeroClicks: checked.params.zeroClicks,
    dose: checked.params.dose,
    yield: checked.params.yield,
    temperature: checked.params.temperature,
    time: checked.params.time,
    pressure: checked.params.pressure,
    preinfusion: checked.params.preinfusion,
    basketCapacity: checked.params.basketCapacity,
    basketType: checked.params.basketType,
    puckPrep: checked.params.puckPrep,
    coffeeAgeDays: checked.params.coffeeAgeDays,
    variety: checked.params.variety,
    water: checked.params.water,
    machineName: input.machineName,
    brewRatio: checked.params.yield / checked.params.dose,
    notes,
    rating,
    favourite: Boolean(input.favourite),
    tasting: input.tasting,
    createdAt: input.createdAt ?? stamp,
    updatedAt: stamp,
    engineVersion: ENGINE_VERSION,
  };
}

export function duplicateRecipe(recipe: Recipe, suffix: string, now = new Date()): Recipe {
  const stamp = now.toISOString();
  return {
    ...recipe,
    id: createId(),
    name: `${recipe.name} ${suffix}`.slice(0, NAME_MAX),
    favourite: false,
    createdAt: stamp,
    updatedAt: stamp,
    tasting: recipe.tasting ? { ...recipe.tasting } : null,
  };
}

function parseUnavailableRecipe(raw: Record<string, unknown>, name: string, coffeeName: string, notes: string): ParseResult<Recipe> {
  if (typeof raw.id !== 'string' || raw.id.length < 4 || raw.id.length > 80) return { ok: false, error: 'recipe id is invalid' };
  if (!finite(raw.dose) || !finite(raw.yield) || !finite(raw.grindClicks) || !finite(raw.temperature) || !finite(raw.time)) {
    return { ok: false, error: 'recipe numbers are invalid' };
  }
  const rating = raw.rating == null ? 0 : raw.rating;
  if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 0 || rating > 5) {
    return { ok: false, error: 'rating must be from 0 to 5' };
  }
  const tasting = parseTasting(raw.tasting);
  if (!tasting.ok) return tasting;
  if (typeof raw.createdAt !== 'string' || typeof raw.updatedAt !== 'string') {
    return { ok: false, error: 'recipe dates are required' };
  }
  const machineName = raw.machineName == null || raw.machineName === '' ? null : cleanText(raw.machineName, NAME_MAX);
  if (raw.machineName && machineName == null) return { ok: false, error: 'machine name is invalid' };
  const roast = typeof raw.roast === 'string' ? raw.roast : 'medium';
  return {
    ok: true,
    value: {
      id: raw.id,
      schemaVersion: 1,
      method: 'espresso',
      name,
      coffeeName,
      roast: roast as Recipe['roast'],
      grinderId: typeof raw.grinderId === 'string' ? raw.grinderId : 'unknown',
      grinderModel: typeof raw.grinderModel === 'string' ? raw.grinderModel : String(raw.grinderId ?? 'unknown'),
      hardwareRevision: typeof raw.hardwareRevision === 'string' ? raw.hardwareRevision : '',
      adjustment: 'unknown',
      grindClicks: raw.grindClicks,
      grinderZeroClicks: finite(raw.grinderZeroClicks) ? raw.grinderZeroClicks : 0,
      burrId: typeof raw.burrId === 'string' ? (raw.burrId as BurrId) : null,
      customBurr: typeof raw.customBurr === 'string' ? raw.customBurr : '',
      rpm: finite(raw.rpm) ? raw.rpm : null,
      referenceDial: finite(raw.referenceDial) ? raw.referenceDial : null,
      grinderUnavailable: true,
      dose: raw.dose,
      yield: raw.yield,
      temperature: raw.temperature,
      time: raw.time,
      pressure: finite(raw.pressure) ? raw.pressure : 9,
      preinfusion: finite(raw.preinfusion) ? raw.preinfusion : 0,
      basketCapacity: finite(raw.basketCapacity) ? raw.basketCapacity : 18,
      basketType: (typeof raw.basketType === 'string' ? raw.basketType : 'double') as Recipe['basketType'],
      puckPrep: (typeof raw.puckPrep === 'string' ? raw.puckPrep : 'good') as Recipe['puckPrep'],
      coffeeAgeDays: finite(raw.coffeeAgeDays) ? raw.coffeeAgeDays : 14,
      variety: (typeof raw.variety === 'string' ? raw.variety : 'arabica') as Recipe['variety'],
      water: (typeof raw.water === 'string' ? raw.water : 'balanced') as Recipe['water'],
      machineName,
      brewRatio: raw.yield / raw.dose,
      notes,
      rating,
      favourite: Boolean(raw.favourite),
      tasting: tasting.value,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      engineVersion: typeof raw.engineVersion === 'string' ? raw.engineVersion : 'unknown',
    },
  };
}

export function parseRecipe(value: unknown): ParseResult<Recipe> {
  if (!value || typeof value !== 'object') return { ok: false, error: 'recipe must be an object' };
  const raw = value as Record<string, unknown>;
  if (raw.schemaVersion !== RECIPE_SCHEMA_VERSION) return { ok: false, error: 'unsupported recipe schema' };
  if (raw.method !== 'espresso') return { ok: false, error: 'unsupported brewing method' };
  const name = cleanText(raw.name, NAME_MAX);
  if (!name) return { ok: false, error: 'recipe name is required' };
  const coffeeName = raw.coffeeName == null ? '' : cleanText(raw.coffeeName, NAME_MAX);
  if (coffeeName == null) return { ok: false, error: 'coffee name is invalid' };
  const notes = raw.notes == null ? '' : cleanText(raw.notes, TEXT_MAX);
  if (notes == null) return { ok: false, error: 'notes are invalid' };
  const grinderId = typeof raw.grinderId === 'string' ? raw.grinderId : 'kingrinder-k6';
  if (!isKnownGrinder(grinderId)) return parseUnavailableRecipe(raw, name, coffeeName, notes);

  const params = hydrateParams({
    grinderId,
    dose: raw.dose,
    yield: raw.yield,
    grindClicks: raw.grindClicks,
    zeroClicks: raw.grinderZeroClicks,
    temperature: raw.temperature,
    time: raw.time,
    roast: raw.roast,
    pressure: raw.pressure,
    preinfusion: raw.preinfusion,
    basketCapacity: raw.basketCapacity,
    basketType: raw.basketType,
    puckPrep: raw.puckPrep,
    coffeeAgeDays: raw.coffeeAgeDays,
    variety: raw.variety,
    water: raw.water,
    rpm: raw.rpm,
    burrId: raw.burrId,
    customBurr: raw.customBurr,
    hardwareRevision: raw.hardwareRevision,
    referenceDial: raw.referenceDial,
  });
  const checked = validateParams(params);
  if (!checked.ok) return { ok: false, error: checked.issues.join('; ') };
  if (typeof raw.id !== 'string' || raw.id.length < 4 || raw.id.length > 80) return { ok: false, error: 'recipe id is invalid' };
  const rating = raw.rating == null ? 0 : raw.rating;
  if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 0 || rating > 5) {
    return { ok: false, error: 'rating must be from 0 to 5' };
  }
  const tasting = parseTasting(raw.tasting);
  if (!tasting.ok) return tasting;
  if (typeof raw.createdAt !== 'string' || typeof raw.updatedAt !== 'string') {
    return { ok: false, error: 'recipe dates are required' };
  }
  const machineName = raw.machineName == null || raw.machineName === '' ? null : cleanText(raw.machineName, NAME_MAX);
  if (raw.machineName && machineName == null) return { ok: false, error: 'machine name is invalid' };
  const recipe: Recipe = {
    id: raw.id,
    schemaVersion: 1,
    method: 'espresso',
    name,
    coffeeName,
    roast: checked.params.roast,
    ...grinderFields(checked.params),
    grindClicks: checked.params.grindClicks,
    grinderZeroClicks: checked.params.zeroClicks,
    dose: checked.params.dose,
    yield: checked.params.yield,
    temperature: checked.params.temperature,
    time: checked.params.time,
    pressure: checked.params.pressure,
    preinfusion: checked.params.preinfusion,
    basketCapacity: checked.params.basketCapacity,
    basketType: checked.params.basketType,
    puckPrep: checked.params.puckPrep,
    coffeeAgeDays: checked.params.coffeeAgeDays,
    variety: checked.params.variety,
    water: checked.params.water,
    machineName,
    brewRatio: checked.params.yield / checked.params.dose,
    notes,
    rating,
    favourite: Boolean(raw.favourite),
    tasting: tasting.value,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    engineVersion: typeof raw.engineVersion === 'string' ? raw.engineVersion : 'unknown',
  };
  return { ok: true, value: recipe };
}

export function parseEquipment(value: unknown): ParseResult<EquipmentProfile> {
  if (!value || typeof value !== 'object') return { ok: false, error: 'equipment must be an object' };
  const raw = value as Record<string, unknown>;
  if (typeof raw.id !== 'string' || raw.id.length < 4) return { ok: false, error: 'equipment id is invalid' };
  const machineName = cleanText(raw.machineName, NAME_MAX);
  if (!machineName) return { ok: false, error: 'machine name is required' };
  const grinderId = typeof raw.grinderId === 'string' ? raw.grinderId : 'kingrinder-k6';
  if (!isKnownGrinder(grinderId)) {
    return {
      ok: true,
      value: {
        id: raw.id,
        machineName,
        grinderId,
        hardwareRevision: typeof raw.hardwareRevision === 'string' ? raw.hardwareRevision : '',
        burrId: typeof raw.burrId === 'string' ? (raw.burrId as BurrId) : null,
        customBurr: typeof raw.customBurr === 'string' ? raw.customBurr : '',
        zeroClicks: finite(raw.zeroClicks) ? raw.zeroClicks : 0,
        referenceDial: finite(raw.referenceDial) ? raw.referenceDial : null,
        rpm: finite(raw.rpm) ? raw.rpm : null,
        notes: typeof raw.notes === 'string' ? raw.notes.slice(0, TEXT_MAX) : '',
        basketType: (typeof raw.basketType === 'string' ? raw.basketType : 'double') as EquipmentProfile['basketType'],
        basketCapacity: finite(raw.basketCapacity) ? raw.basketCapacity : 18,
        pressure: finite(raw.pressure) ? raw.pressure : 9,
        temperature: finite(raw.temperature) ? raw.temperature : 93,
        createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
        updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
      },
    };
  }
  const params = hydrateParams({
    grinderId,
    zeroClicks: raw.zeroClicks,
    basketType: raw.basketType,
    basketCapacity: raw.basketCapacity,
    pressure: raw.pressure,
    temperature: raw.temperature,
    rpm: raw.rpm,
    burrId: raw.burrId,
    customBurr: raw.customBurr,
    hardwareRevision: raw.hardwareRevision,
    referenceDial: raw.referenceDial,
  });
  const checked = validateParams(params);
  if (!checked.ok) return { ok: false, error: checked.issues.join('; ') };
  const notes = raw.notes == null || raw.notes === '' ? '' : cleanText(raw.notes, TEXT_MAX);
  if (raw.notes && notes == null) return { ok: false, error: 'equipment notes are invalid' };
  return {
    ok: true,
    value: {
      id: raw.id,
      machineName,
      grinderId: checked.params.grinderId,
      hardwareRevision: checked.params.hardwareRevision,
      burrId: checked.params.burrId,
      customBurr: checked.params.customBurr,
      zeroClicks: checked.params.zeroClicks,
      referenceDial: checked.params.referenceDial,
      rpm: checked.params.rpm,
      notes: notes ?? '',
      basketType: checked.params.basketType,
      basketCapacity: checked.params.basketCapacity,
      pressure: checked.params.pressure,
      temperature: checked.params.temperature,
      createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
    },
  };
}

export type { AdjustmentMechanism };
