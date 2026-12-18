import type { EspressoParams } from './types';

/**
 * Starting simulation values. These are not universal brewing recommendations.
 */
export function defaultParams(): EspressoParams {
  return {
    grinderId: 'kingrinder-k6',
    dose: 18,
    yield: 36,
    grindClicks: 40,
    zeroClicks: 0,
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
  };
}
