import { getGrinder, isKnownGrinder } from '../grinders/registry';
import type { BurrId } from '../grinders/types';
import { defaultParams, paramsForGrinder } from './defaults';
import type { EspressoParams } from './types';

function asNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function asText(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback;
}

/** Fill missing grinder fields so older K6 recipes and drafts keep working. */
export function hydrateParams(input: unknown): EspressoParams {
  const raw = input && typeof input === 'object' ? (input as Record<string, unknown>) : {};
  const grinderId = typeof raw.grinderId === 'string' && raw.grinderId ? raw.grinderId : 'kingrinder-k6';
  const base = isKnownGrinder(grinderId) ? paramsForGrinder(grinderId) : defaultParams();
  const grinder = getGrinder(grinderId);
  const burr = raw.burrId == null || raw.burrId === '' ? base.burrId : (raw.burrId as BurrId);
  return {
    ...base,
    grinderId: grinderId as EspressoParams['grinderId'],
    dose: asNumber(raw.dose, base.dose),
    yield: asNumber(raw.yield, base.yield),
    grindClicks: asNumber(raw.grindClicks, base.grindClicks),
    zeroClicks: asNumber(raw.zeroClicks, base.zeroClicks),
    temperature: asNumber(raw.temperature, base.temperature),
    time: asNumber(raw.time, base.time),
    roast: (raw.roast as EspressoParams['roast']) ?? base.roast,
    pressure: asNumber(raw.pressure, base.pressure),
    preinfusion: asNumber(raw.preinfusion, base.preinfusion),
    basketCapacity: asNumber(raw.basketCapacity, base.basketCapacity),
    basketType: (raw.basketType as EspressoParams['basketType']) ?? base.basketType,
    puckPrep: (raw.puckPrep as EspressoParams['puckPrep']) ?? base.puckPrep,
    coffeeAgeDays: asNumber(raw.coffeeAgeDays, base.coffeeAgeDays),
    variety: (raw.variety as EspressoParams['variety']) ?? base.variety,
    water: (raw.water as EspressoParams['water']) ?? base.water,
    rpm: grinder?.motor.kind === 'variable' ? asNumber(raw.rpm, base.rpm ?? 1400) : null,
    burrId: grinder && grinder.burrs.length > 0 ? burr : null,
    customBurr: asText(raw.customBurr, base.customBurr),
    hardwareRevision: asText(raw.hardwareRevision, base.hardwareRevision),
    referenceDial:
      grinder?.adjustment === 'stepless'
        ? raw.referenceDial == null
          ? base.referenceDial
          : asNumber(raw.referenceDial, base.referenceDial ?? grinder.defaults.grind)
        : null,
  };
}
