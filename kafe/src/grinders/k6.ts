import type { GrinderProfile } from './types';

/**
 * KINGrinder K6 profile.
 * Manufacturer reference: https://www.kingrinder.com/exterior-adjustment
 * 60 clicks per rotation, nominal 16 µm of burr travel per click.
 * The micron figure is adjustment travel, not coffee particle diameter.
 */
export const KINGRINDER_K6: GrinderProfile & {
  id: 'kingrinder-k6';
  clicksPerRotation: number;
  micronsPerClick: number;
  documentationUrl: string;
  minClicks: number;
  maxClicks: number;
  step: number;
} = {
  id: 'kingrinder-k6',
  manufacturer: 'KINGrinder',
  family: 'KINGrinder',
  model: 'K6',
  generation: 'K6',
  name: 'KINGrinder K6',
  documentationUrl: 'https://www.kingrinder.com/exterior-adjustment',
  adjustment: 'stepped',
  burrSizeMm: null,
  burrGeometry: 'conical',
  clicksPerRotation: 60,
  micronsPerClick: 16,
  minClicks: 0,
  maxClicks: 90,
  step: 1,
  grind: { min: 0, max: 90, step: 1 },
  zero: { min: -30, max: 30, step: 1 },
  grindUnit: 'clicks',
  motor: { kind: 'fixed', rpm: 0 },
  burrs: [],
  hardwareRevisions: [],
  defaults: { grind: 40, zero: 0, rpm: null, burr: null, referenceDial: null },
  documentation: ['https://www.kingrinder.com/exterior-adjustment'],
  finerWhen: 'lower',
};

export type { GrinderProfile };
export type GrinderId = GrinderProfile['id'];

/** Dial reading minus the recorded burr-touch zero. Lower effective clicks are finer. */
export function effectiveClicks(dialClicks: number, zeroClicks: number): number {
  return dialClicks - zeroClicks;
}
