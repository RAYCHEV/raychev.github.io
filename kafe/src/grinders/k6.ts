/**
 * KINGrinder K6 profile.
 * Manufacturer reference: https://www.kingrinder.com/exterior-adjustment
 * 60 clicks per rotation, nominal 16 µm of burr travel per click.
 * The micron figure is adjustment travel, not coffee particle diameter.
 */
export const KINGRINDER_K6 = {
  id: 'kingrinder-k6' as const,
  name: 'KINGrinder K6',
  manufacturer: 'KINGrinder',
  documentationUrl: 'https://www.kingrinder.com/exterior-adjustment',
  clicksPerRotation: 60,
  micronsPerClick: 16,
  minClicks: 0,
  maxClicks: 90,
  step: 1,
  finerWhen: 'lower' as const,
};

export type GrinderId = typeof KINGRINDER_K6.id;

export interface GrinderProfile {
  id: GrinderId;
  name: string;
  manufacturer: string;
  documentationUrl: string;
  clicksPerRotation: number;
  micronsPerClick: number;
  minClicks: number;
  maxClicks: number;
  step: number;
  finerWhen: 'lower';
}

/** Dial reading minus the recorded burr-touch zero. Lower effective clicks are finer. */
export function effectiveClicks(dialClicks: number, zeroClicks: number): number {
  return dialClicks - zeroClicks;
}
