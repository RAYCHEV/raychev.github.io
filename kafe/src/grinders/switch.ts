import { paramsForGrinder } from '../engine/defaults';
import type { EspressoParams } from '../engine/types';
import { getGrinder, isKnownGrinder } from './registry';
import type { BurrId, GrinderId } from './types';

export interface GrinderMemoryEntry {
  grind: number;
  zero: number;
  rpm: number | null;
  burrId: BurrId | null;
  customBurr: string;
  hardwareRevision: string;
  referenceDial: number | null;
}

export type GrinderMemory = Partial<Record<GrinderId, GrinderMemoryEntry>>;

export function rememberGrinder(params: EspressoParams): GrinderMemoryEntry {
  return {
    grind: params.grindClicks,
    zero: params.zeroClicks,
    rpm: params.rpm,
    burrId: params.burrId,
    customBurr: params.customBurr,
    hardwareRevision: params.hardwareRevision,
    referenceDial: params.referenceDial,
  };
}

/** Switch grinders without converting the previous dial reading. Brewing parameters stay as they are. */
export function applyGrinderSwitch(current: EspressoParams, nextId: string, memory?: GrinderMemoryEntry): EspressoParams {
  if (!isKnownGrinder(nextId)) return current;
  const grinder = getGrinder(nextId);
  if (!grinder) return current;
  const defaults = paramsForGrinder(nextId);
  const saved = memory;
  const burr =
    grinder.burrs.length === 0
      ? null
      : saved?.burrId && grinder.burrs.includes(saved.burrId)
        ? saved.burrId
        : defaults.burrId;
  return {
    ...current,
    grinderId: nextId,
    grindClicks: saved?.grind ?? defaults.grindClicks,
    zeroClicks: saved?.zero ?? defaults.zeroClicks,
    rpm: grinder.motor.kind === 'variable' ? (saved?.rpm ?? defaults.rpm) : null,
    burrId: burr,
    customBurr: saved?.customBurr ?? '',
    hardwareRevision: saved?.hardwareRevision ?? '',
    referenceDial: grinder.adjustment === 'stepless' ? (saved?.referenceDial ?? defaults.referenceDial) : null,
  };
}
