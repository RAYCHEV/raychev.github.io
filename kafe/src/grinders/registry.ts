import { DF64_GEN_2 } from './df64';
import { DF64V_GEN_3 } from './df64v';
import { KINGRINDER_K6 } from './k6';
import type { BurrId, GrinderId, GrinderProfile } from './types';

export type { BurrId, GrinderId, GrinderProfile };

/** Add future grinder profiles here. The simulator UI reads this list. */
export const GRINDERS: GrinderProfile[] = [KINGRINDER_K6, DF64_GEN_2, DF64V_GEN_3];

export function getGrinder(id: string): GrinderProfile | undefined {
  return GRINDERS.find((grinder) => grinder.id === id);
}

export function isKnownGrinder(id: string): id is GrinderId {
  return GRINDERS.some((grinder) => grinder.id === id);
}

export function burrAllowed(grinderId: string, burrId: string): boolean {
  const grinder = getGrinder(grinderId);
  if (!grinder) return false;
  if (grinder.burrs.length === 0) return burrId === '';
  return grinder.burrs.includes(burrId as BurrId);
}

export function supportsRpm(grinderId: string): boolean {
  return getGrinder(grinderId)?.motor.kind === 'variable';
}
