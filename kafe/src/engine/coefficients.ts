import type { BasketType, PuckPrep, Roast, Variety, WaterProfile } from './types';

/**
 * Heuristic coefficients for espresso-heuristic-1.0.0.
 * These are educational model weights, not laboratory constants.
 * See docs/SIMULATION.md.
 */
export const COEFFICIENTS = {
  indexOrigin: 50,
  ratioGain: 12,
  ratioClamp: 18,
  grindGain: 16,
  grindSpread: 12,
  resistanceStart: 10,
  resistanceGain: 0.55,
  resistancePower: 1.25,
  timeReference: 28,
  timeGain: 0.7,
  timeClamp: 12,
  correlationDiscount: 0.55,
  tempGain: 1.6,
  tempClamp: 12,
  pressureReference: 9,
  pressureLowGain: 2.2,
  pressureHighGain: 0.8,
  pressureHighCap: 2.5,
  pressureChannelStart: 9.5,
  pressureChannelGain: 10,
  preinfusionTau: 6,
  preinfusionLight: 4,
  preinfusionOther: 2,
  channelBase: 4,
  channelOverFine: 2.4,
  channelFreshStart: 5,
  channelFreshGain: 3.5,
  channelPenaltyStart: 10,
  channelPenaltyGain: 0.22,
  goldenHalf: 10,
  underGap: 14,
  fillLow: 0.85,
  fillHigh: 1.12,
  fillLowGain: 10,
  fillHighGain: 8,
  fillChannelLow: 0.8,
  fillChannelHigh: 1.15,
  fillChannelGain: 40,
  freshDays: 4,
  freshGain: 0.8,
  staleStart: 35,
  staleGain: 0.12,
  staleCap: 5,
} as const;

export const ROAST_TARGETS: Record<
  Roast,
  { grind: number; temp: number; ratio: number; golden: number }
> = {
  light: { grind: 34, temp: 95, ratio: 2.3, golden: 58 },
  'medium-light': { grind: 37, temp: 94, ratio: 2.15, golden: 54 },
  medium: { grind: 40, temp: 93, ratio: 2.0, golden: 50 },
  'medium-dark': { grind: 43, temp: 91, ratio: 1.9, golden: 46 },
  dark: { grind: 46, temp: 90, ratio: 1.75, golden: 42 },
};

export const PUCK_EFFECT: Record<PuckPrep, { extraction: number; channel: number }> = {
  poor: { extraction: -6, channel: 28 },
  average: { extraction: -1, channel: 8 },
  good: { extraction: 0, channel: 2 },
  excellent: { extraction: 1.5, channel: 0 },
};

export const BASKET_CHANNEL: Record<BasketType, number> = {
  single: 6,
  double: 0,
  triple: 1,
  precision: -3,
};

export const WATER_EFFECT: Record<WaterProfile, number> = {
  soft: -2.5,
  balanced: 0,
  hard: 1.2,
};

export const VARIETY_EFFECT: Record<Variety, number> = {
  arabica: 0,
  blend: 0.4,
  robusta: 1.2,
};
