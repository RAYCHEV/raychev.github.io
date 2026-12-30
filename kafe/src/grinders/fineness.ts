import { ROAST_TARGETS } from '../engine/coefficients';
import type { EspressoParams } from '../engine/types';
import { effectiveClicks } from './k6';
import { getGrinder } from './registry';

/**
 * Relative fineness used by the existing heuristic.
 * K6 keeps effective clicks.
 * A stepless grinder is placed on that same heuristic scale from the user's
 * own reference espresso dial. One dial unit moves the heuristic by one unit.
 * That is an interface assumption, not a conversion between grinders and not
 * a particle-size measurement.
 */
export function relativeFineness(params: Pick<EspressoParams, 'grinderId' | 'grindClicks' | 'zeroClicks' | 'referenceDial'>): number {
  const grinder = getGrinder(params.grinderId);
  const effective = effectiveClicks(params.grindClicks, params.zeroClicks);
  if (!grinder || grinder.adjustment === 'stepped') return effective;
  const referenceDial = params.referenceDial ?? grinder.defaults.referenceDial ?? params.grindClicks;
  const reference = effectiveClicks(referenceDial, params.zeroClicks);
  return ROAST_TARGETS.medium.grind + (effective - reference);
}

export function onGrinderStep(value: number, min: number, step: number): boolean {
  const steps = (value - min) / step;
  return Math.abs(steps - Math.round(steps)) < 1e-6;
}
