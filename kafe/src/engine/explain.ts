import { relativeFineness } from '../grinders/fineness';
import { getGrinder } from '../grinders/registry';
import { ROAST_TARGETS } from './coefficients';
import { simulate } from './simulate';
import type { ChangeNote, EspressoParams } from './types';

const KEYS: Array<keyof EspressoParams> = [
  'dose',
  'yield',
  'grindClicks',
  'zeroClicks',
  'temperature',
  'time',
  'roast',
  'pressure',
  'preinfusion',
  'basketCapacity',
  'basketType',
  'puckPrep',
  'coffeeAgeDays',
  'variety',
  'water',
  'rpm',
  'burrId',
  'customBurr',
  'hardwareRevision',
  'referenceDial',
  'grinderId',
];

export function explainChange(prev: EspressoParams, next: EspressoParams): ChangeNote[] {
  const changed = KEYS.filter((key) => prev[key] !== next[key]);
  if (changed.length === 0) return [];
  if (changed.length > 1) {
    return [{ key: 'change.multiple', vars: {} }];
  }

  const key = changed[0];
  const notes: ChangeNote[] = [];
  const dial = getGrinder(next.grinderId)?.grindUnit === 'dial';
  if (key === 'grindClicks' || key === 'zeroClicks' || key === 'referenceDial') {
    const finer = relativeFineness(next) < relativeFineness(prev);
    if (key === 'zeroClicks') {
      notes.push({ key: 'change.zero', vars: { from: prev.zeroClicks, to: next.zeroClicks } });
    } else if (key === 'referenceDial') {
      notes.push({ key: 'change.reference', vars: { from: prev.referenceDial ?? 0, to: next.referenceDial ?? 0 } });
    } else {
      notes.push({
        key: finer ? (dial ? 'change.grind.finer.dial' : 'change.grind.finer') : dial ? 'change.grind.coarser.dial' : 'change.grind.coarser',
        vars: { from: prev.grindClicks, to: next.grindClicks },
      });
    }
    const deltaFine = ROAST_TARGETS[next.roast].grind - relativeFineness(next);
    if (deltaFine >= 12) notes.push({ key: 'change.grind.tooFine', vars: {} });
  } else if (key === 'temperature') {
    notes.push({
      key: next.temperature > prev.temperature ? 'change.temp.up' : 'change.temp.down',
      vars: { from: prev.temperature, to: next.temperature },
    });
  } else if (key === 'yield') {
    notes.push({
      key: next.yield > prev.yield ? 'change.yield.up' : 'change.yield.down',
      vars: { from: prev.yield, to: next.yield },
    });
  } else if (key === 'dose') {
    notes.push({
      key: next.dose > prev.dose ? 'change.dose.up' : 'change.dose.down',
      vars: { from: prev.dose, to: next.dose },
    });
  } else if (key === 'time') {
    notes.push({
      key: next.time > prev.time ? 'change.time.up' : 'change.time.down',
      vars: { from: prev.time, to: next.time },
    });
  } else if (key === 'pressure') {
    notes.push({
      key: next.pressure > prev.pressure ? 'change.pressure.up' : 'change.pressure.down',
      vars: { from: prev.pressure, to: next.pressure },
    });
  } else if (key === 'roast') {
    notes.push({ key: 'change.roast', vars: { roast: next.roast } });
  } else if (key === 'preinfusion') {
    notes.push({ key: 'change.preinfusion', vars: { from: prev.preinfusion, to: next.preinfusion } });
  } else if (key === 'puckPrep') {
    notes.push({ key: 'change.puck', vars: { to: next.puckPrep } });
  } else if (key === 'coffeeAgeDays') {
    notes.push({ key: 'change.age', vars: { from: prev.coffeeAgeDays, to: next.coffeeAgeDays } });
  } else if (key === 'basketCapacity') {
    notes.push({ key: 'change.basket', vars: { from: prev.basketCapacity, to: next.basketCapacity } });
  } else if (key === 'basketType') {
    notes.push({ key: 'change.basketType', vars: { to: next.basketType } });
  } else if (key === 'variety') {
    notes.push({ key: 'change.variety', vars: { to: next.variety } });
  } else if (key === 'water') {
    notes.push({ key: 'change.water', vars: { to: next.water } });
  } else if (key === 'rpm') {
    notes.push({ key: 'change.rpm', vars: { from: prev.rpm ?? 0, to: next.rpm ?? 0 } });
  } else if (key === 'burrId' || key === 'customBurr') {
    notes.push({ key: 'change.burr', vars: {} });
  } else if (key === 'grinderId') {
    notes.push({ key: 'change.grinder', vars: {} });
  } else {
    notes.push({ key: 'change.generic', vars: {} });
  }

  const before = simulate(prev);
  const after = simulate(next);
  if (after.index - before.index > 0.4) notes.push({ key: 'change.direction.over', vars: {} });
  else if (before.index - after.index > 0.4) notes.push({ key: 'change.direction.under', vars: {} });
  else notes.push({ key: 'change.direction.same', vars: {} });
  return notes;
}
