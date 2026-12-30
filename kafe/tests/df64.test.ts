import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { defaultParams, paramsForGrinder } from '../src/engine/defaults';
import { hydrateParams } from '../src/engine/hydrate';
import { simulate } from '../src/engine/simulate';
import { validateParams } from '../src/engine/validate';
import { DF64_GEN_2 } from '../src/grinders/df64';
import { DF64V_GEN_3 } from '../src/grinders/df64v';
import { relativeFineness } from '../src/grinders/fineness';
import { KINGRINDER_K6 } from '../src/grinders/k6';
import { GRINDERS, burrAllowed, getGrinder, supportsRpm } from '../src/grinders/registry';
import { applyGrinderSwitch, rememberGrinder } from '../src/grinders/switch';
import { translate } from '../src/i18n';
import { exportBackup, parseBackup } from '../src/recipes/backup';
import { planRecipeCard } from '../src/recipes/image';
import { createRecipe, parseEquipment, parseRecipe, recipeToParams } from '../src/recipes/schema';
import { decodeShare, encodeShare, payloadFromRecipe } from '../src/recipes/share';
import { IndexedDbStore } from '../src/storage/db';
import { valuesForRange } from '../src/ui/wheel-math';

function recipeFor(grinderId: 'kingrinder-k6' | 'df64-gen-2' | 'df64v-gen-3', name: string) {
  return createRecipe({
    name,
    coffeeName: 'House',
    notes: '',
    rating: 0,
    favourite: false,
    machineName: null,
    tasting: null,
    params: paramsForGrinder(grinderId),
  });
}

describe('DF64 grinder profiles', () => {
  it('registers all three supported grinders', () => {
    expect(GRINDERS.map((item) => item.name)).toEqual(['KINGrinder K6', 'DF64 Gen 2', 'DF64V Gen 3']);
    expect(getGrinder('df64-gen-2')?.adjustment).toBe('stepless');
    expect(getGrinder('df64v-gen-3')?.motor.kind).toBe('variable');
    expect(supportsRpm('df64-gen-2')).toBe(false);
    expect(supportsRpm('df64v-gen-3')).toBe(true);
    expect(supportsRpm('kingrinder-k6')).toBe(false);
  });

  it('keeps K6 clicks as integers and DF64 dials on a 0.1 step', () => {
    expect(KINGRINDER_K6.grind.step).toBe(1);
    expect(validateParams({ ...defaultParams(), grindClicks: 40.5 }).ok).toBe(false);
    expect(validateParams({ ...paramsForGrinder('df64-gen-2'), grindClicks: 15.2 }).ok).toBe(true);
    expect(validateParams({ ...paramsForGrinder('df64-gen-2'), grindClicks: 15.25 }).ok).toBe(false);
    expect(validateParams({ ...paramsForGrinder('df64-gen-2'), grindClicks: 90.1 }).ok).toBe(false);
    expect(valuesForRange(14.8, 15.2, 0.1)).toEqual([14.8, 14.9, 15, 15.1, 15.2]);
  });

  it('limits DF64V Gen 3 speed to the Gen 3 manual range', () => {
    expect(DF64V_GEN_3.motor).toMatchObject({ kind: 'variable', rpm: { min: 800, max: 1800, step: 100 } });
    expect(validateParams({ ...paramsForGrinder('df64v-gen-3'), rpm: 1400 }).ok).toBe(true);
    expect(validateParams({ ...paramsForGrinder('df64v-gen-3'), rpm: 700 }).ok).toBe(false);
    expect(validateParams({ ...paramsForGrinder('df64v-gen-3'), rpm: 1450 }).ok).toBe(false);
    expect(validateParams({ ...paramsForGrinder('df64-gen-2'), rpm: 1400 }).ok).toBe(false);
    expect(DF64_GEN_2.grind).toEqual({ min: 0, max: 90, step: 0.1 });
  });

  it('filters burrs per grinder and stores custom burrs as text', () => {
    expect(burrAllowed('df64-gen-2', 'stainless')).toBe(true);
    expect(burrAllowed('df64v-gen-3', 'stainless')).toBe(false);
    expect(burrAllowed('df64v-gen-3', 'red-titanium')).toBe(true);
    expect(burrAllowed('kingrinder-k6', 'stainless')).toBe(false);
    expect(validateParams({ ...paramsForGrinder('df64v-gen-3'), burrId: 'dlc' }).ok).toBe(false);
    expect(validateParams({ ...paramsForGrinder('df64-gen-2'), burrId: 'custom', customBurr: 'Lab set' }).ok).toBe(true);
  });

  it('uses personal calibration without converting between grinders', () => {
    const k6 = simulate(defaultParams());
    const df64 = simulate(paramsForGrinder('df64-gen-2'));
    expect(k6.zone).toBe('golden');
    expect(df64.zone).toBe('golden');
    expect(relativeFineness(defaultParams())).toBe(40);
    expect(relativeFineness(paramsForGrinder('df64-gen-2'))).toBe(40);
    const finer = simulate({ ...paramsForGrinder('df64-gen-2'), grindClicks: 14 });
    expect(finer.index).toBeGreaterThan(df64.index);
    const calibrated = simulate({ ...paramsForGrinder('df64-gen-2'), zeroClicks: 1, referenceDial: 16, grindClicks: 16 });
    expect(calibrated.effectiveClicks).toBe(40);
    const rpm = simulate({ ...paramsForGrinder('df64v-gen-3'), rpm: 1200 });
    const otherRpm = simulate({ ...paramsForGrinder('df64v-gen-3'), rpm: 1600 });
    expect(rpm.index).toBe(otherRpm.index);
  });

  it('switches grinders without converting the previous setting or changing saved recipes', async () => {
    const saved = recipeFor('kingrinder-k6', 'K6 saved');
    const switched = applyGrinderSwitch(defaultParams(), 'df64-gen-2');
    expect(switched.grinderId).toBe('df64-gen-2');
    expect(switched.grindClicks).toBe(15);
    expect(switched.dose).toBe(18);
    expect(switched.temperature).toBe(93);
    expect(switched.time).toBe(28);
    const back = applyGrinderSwitch(switched, 'kingrinder-k6', rememberGrinder(defaultParams()));
    expect(back.grindClicks).toBe(40);
    expect(saved.grindClicks).toBe(40);
    expect(saved.grinderId).toBe('kingrinder-k6');
  });

  it('saves and loads a recipe for each grinder, including an old K6 recipe', async () => {
    const store = new IndexedDbStore();
    await store.clear();
    const recipes = [recipeFor('kingrinder-k6', 'K6'), recipeFor('df64-gen-2', 'DF64'), recipeFor('df64v-gen-3', 'DF64V')];
    for (const recipe of recipes) await store.putRecipe(recipe);
    const listed = await store.listRecipes();
    expect(listed).toHaveLength(3);
    expect(listed.find((item) => item.name === 'DF64V')?.rpm).toBe(1400);

    const legacy = {
      id: 'legacy-k6-recipe',
      schemaVersion: 1,
      method: 'espresso',
      name: 'Old K6',
      coffeeName: '',
      roast: 'medium',
      grinderId: 'kingrinder-k6',
      grindClicks: 40,
      grinderZeroClicks: 0,
      dose: 18,
      yield: 36,
      temperature: 93,
      time: 28,
      pressure: 9,
      preinfusion: 0,
      basketCapacity: 18,
      basketType: 'double',
      puckPrep: 'good',
      coffeeAgeDays: 14,
      variety: 'arabica',
      water: 'balanced',
      machineName: null,
      brewRatio: 2,
      notes: '',
      rating: 0,
      favourite: false,
      tasting: null,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      engineVersion: '1.0.0',
    };
    const parsed = parseRecipe(legacy);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.value.grindClicks).toBe(40);
    expect(simulate(recipeToParams(parsed.value)).index).toBe(simulate(defaultParams()).index);

    const unknown = parseRecipe({ ...legacy, id: 'unknown-grinder', grinderId: 'future-grinder', name: 'Unknown' });
    expect(unknown.ok).toBe(true);
    if (unknown.ok) expect(unknown.value.grinderUnavailable).toBe(true);
    await store.clear();
  });

  it('round-trips DF64 share links, images and backups', () => {
    const recipe = recipeFor('df64v-gen-3', 'Morning Espresso');
    const decoded = decodeShare(encodeShare(payloadFromRecipe({ ...recipe, params: recipeToParams(recipe) }, false)));
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;
    expect(decoded.value.params.rpm).toBe(1400);
    expect(decoded.value.params.grindClicks).toBe(20);

    const plan = planRecipeCard({ name: recipe.name, coffeeName: '', notes: '', recipe }, 'en', 'card', false);
    expect(plan.texts.some((item) => item.text.includes('DF64V Gen 3'))).toBe(true);
    expect(plan.texts.some((item) => item.text.includes('1400 RPM'))).toBe(true);
    expect(plan.footer.text).toBe('theXcoder.com/kafe');

    const gen2 = recipeFor('df64-gen-2', 'Morning Espresso');
    const gen2Plan = planRecipeCard({ name: gen2.name, coffeeName: '', notes: '', recipe: gen2 }, 'en', 'card', false);
    expect(gen2Plan.texts.some((item) => item.text.includes('RPM'))).toBe(false);

    const backup = exportBackup([recipe, gen2], [], { language: 'en' });
    const parsed = parseBackup(JSON.parse(JSON.stringify(backup)));
    expect(parsed.ok && parsed.preview.recipes).toHaveLength(2);
  });

  it('keeps old equipment and rejects invalid grinder data', () => {
    const equipment = parseEquipment({
      id: 'equip-old',
      machineName: 'Linea',
      grinderId: 'kingrinder-k6',
      zeroClicks: 2,
      basketType: 'double',
      basketCapacity: 18,
      pressure: 9,
      temperature: 93,
    });
    expect(equipment.ok).toBe(true);
    expect(validateParams(hydrateParams({ grindClicks: 40 })).ok).toBe(true);
    expect(validateParams({ ...defaultParams(), grinderId: 'missing' }).ok).toBe(false);
    expect(parseRecipe({ name: 'x' }).ok).toBe(false);
  });

  it('translates the new grinder labels in both languages', () => {
    expect(translate('en', 'sim.grinder')).toBe('Grinder');
    expect(translate('bg', 'sim.grinder')).toBe('Мелница');
    expect(translate('en', 'param.grind')).toBe('Grind setting');
    expect(translate('bg', 'param.grind')).toBe('Настройка на смилане');
    expect(translate('en', 'param.burrs')).toBe('Burrs');
    expect(translate('bg', 'param.burrs')).toBe('Ножове');
    expect(translate('en', 'param.rpm')).toBe('Grinder speed');
    expect(translate('bg', 'param.rpm')).toBe('Обороти на мелницата');
    expect(translate('en', 'param.zero')).toBe('Zero point');
    expect(translate('bg', 'param.zero')).toBe('Нулева точка');
    expect(translate('en', 'sim.calibration')).toBe('Calibration');
    expect(translate('bg', 'sim.calibration')).toBe('Калибриране');
    expect(translate('en', 'param.revision')).toBe('Hardware revision');
    expect(translate('bg', 'param.revision')).toBe('Хардуерна ревизия');
    expect(translate('en', 'sim.stepless')).toBe('Stepless adjustment');
    expect(translate('bg', 'sim.stepless')).toBe('Безстепенна настройка');
  });
});
