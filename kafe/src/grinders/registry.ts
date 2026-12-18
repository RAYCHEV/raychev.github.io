import { KINGRINDER_K6, type GrinderProfile } from './k6';

/** Add future grinder profiles here. The simulator UI reads this list. */
export const GRINDERS: GrinderProfile[] = [KINGRINDER_K6];

export function getGrinder(id: string): GrinderProfile | undefined {
  return GRINDERS.find((grinder) => grinder.id === id);
}

export function isKnownGrinder(id: string): id is GrinderProfile['id'] {
  return GRINDERS.some((grinder) => grinder.id === id);
}
