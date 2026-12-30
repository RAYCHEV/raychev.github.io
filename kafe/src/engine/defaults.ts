import { getGrinder } from '../grinders/registry';
import type { GrinderId } from '../grinders/types';
import type { EspressoParams } from './types';

/**
 * Starting simulation values. These are not universal brewing recommendations.
 */
export function defaultParams(): EspressoParams {
  return paramsForGrinder('kingrinder-k6');
}

export function paramsForGrinder(grinderId: GrinderId): EspressoParams {
  const grinder = getGrinder(grinderId);
  const defaults = grinder?.defaults ?? {
    grind: 40,
    zero: 0,
    rpm: null,
    burr: null,
    referenceDial: null,
  };
  return {
    grinderId,
    dose: 18,
    yield: 36,
    grindClicks: defaults.grind,
    zeroClicks: defaults.zero,
    temperature: 93,
    time: 28,
    roast: 'medium',
    pressure: 9,
    preinfusion: 0,
    basketCapacity: 18,
    basketType: 'double',
    puckPrep: 'good',
    coffeeAgeDays: 14,
    variety: 'arabica',
    water: 'balanced',
    rpm: defaults.rpm,
    burrId: defaults.burr,
    customBurr: '',
    hardwareRevision: '',
    referenceDial: defaults.referenceDial,
  };
}
