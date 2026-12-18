import type { BasketType, PuckPrep, Roast, Variety, WaterProfile } from './types';

export const RANGES = {
  dose: { min: 12, max: 25, step: 0.5 },
  yield: { min: 15, max: 70, step: 1 },
  grindClicks: { min: 0, max: 90, step: 1 },
  zeroClicks: { min: -30, max: 30, step: 1 },
  temperature: { min: 85, max: 98, step: 1 },
  time: { min: 15, max: 50, step: 1 },
  pressure: { min: 6, max: 12, step: 0.5 },
  preinfusion: { min: 0, max: 15, step: 1 },
  basketCapacity: { min: 7, max: 25, step: 1 },
  coffeeAgeDays: { min: 0, max: 90, step: 1 },
} as const;

export const ROASTS: Roast[] = ['light', 'medium-light', 'medium', 'medium-dark', 'dark'];
export const BASKET_TYPES: BasketType[] = ['single', 'double', 'triple', 'precision'];
export const PUCK_LEVELS: PuckPrep[] = ['poor', 'average', 'good', 'excellent'];
export const VARIETIES: Variety[] = ['arabica', 'blend', 'robusta'];
export const WATER_PROFILES: WaterProfile[] = ['soft', 'balanced', 'hard'];

export type NumericRangeKey = keyof typeof RANGES;
