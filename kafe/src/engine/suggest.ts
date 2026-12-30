import { relativeFineness } from '../grinders/fineness';
import { getGrinder } from '../grinders/registry';
import { ROAST_TARGETS } from './coefficients';
import { RANGES } from './ranges';
import { simulate } from './simulate';
import type { EspressoParams, PuckPrep, Suggestion } from './types';

interface Candidate {
  reasonKey: string;
  patch: Partial<EspressoParams>;
  vars: Record<string, string | number>;
}

function clampStep(value: number, key: keyof typeof RANGES): number {
  const range = RANGES[key];
  const clamped = Math.min(range.max, Math.max(range.min, value));
  const steps = Math.round((clamped - range.min) / range.step);
  return Number((range.min + steps * range.step).toFixed(range.step < 1 ? 1 : 0));
}

function clampGrind(params: EspressoParams, value: number): number {
  const grinder = getGrinder(params.grinderId);
  const range = grinder?.grind ?? RANGES.grindClicks;
  const clamped = Math.min(range.max, Math.max(range.min, value));
  const steps = Math.round((clamped - range.min) / range.step);
  const decimals = range.step < 1 ? 1 : 0;
  return Number((range.min + steps * range.step).toFixed(decimals));
}

function grindMove(params: EspressoParams, clicks: number): number {
  const grinder = getGrinder(params.grinderId);
  if (!grinder || grinder.adjustment === 'stepped') return clicks;
  return clicks;
}

function better(beforeIndex: number, beforeCenter: number, beforeChannel: number, after: ReturnType<typeof simulate>): boolean {
  const beforeDist = Math.abs(beforeIndex - beforeCenter);
  const afterDist = Math.abs(after.index - after.goldenCenter);
  if (afterDist < beforeDist - 0.4) return true;
  if (beforeChannel >= 35 && after.channeling.value < beforeChannel - 2 && afterDist <= beforeDist + 1.5) return true;
  return false;
}

const PUCK_ORDER: PuckPrep[] = ['poor', 'average', 'good', 'excellent'];

export function suggest(params: EspressoParams): Suggestion | null {
  const current = simulate(params);
  const inGolden = current.zone === 'golden';
  if (inGolden && current.channeling.value < 40) return null;

  const target = ROAST_TARGETS[params.roast];
  const deltaFine = target.grind - relativeFineness(params);
  const candidates: Candidate[] = [];

  if (current.channeling.value >= 35 && (params.puckPrep === 'poor' || params.puckPrep === 'average')) {
    const nextPuck = PUCK_ORDER[Math.min(PUCK_ORDER.length - 1, PUCK_ORDER.indexOf(params.puckPrep) + 1)];
    candidates.push({
      reasonKey: 'suggest.puck',
      patch: { puckPrep: nextPuck },
      vars: { from: params.puckPrep, to: nextPuck },
    });
  }
  if (current.channeling.value >= 35 && deltaFine > 8) {
    const to = clampGrind(params, params.grindClicks + grindMove(params, 2));
    candidates.push({
      reasonKey: getGrinder(params.grinderId)?.grindUnit === 'dial' ? 'suggest.grind.coarser.dial' : 'suggest.grind.coarser',
      patch: { grindClicks: to },
      vars: { from: params.grindClicks, to },
    });
  }

  if (current.zone === 'under' || current.zone === 'severe-under') {
    if (deltaFine < 0) {
      const to = clampGrind(params, params.grindClicks - grindMove(params, 2));
      candidates.push({
        reasonKey: getGrinder(params.grinderId)?.grindUnit === 'dial' ? 'suggest.grind.finer.dial' : 'suggest.grind.finer',
        patch: { grindClicks: to },
        vars: { from: params.grindClicks, to },
      });
    }
    if (params.temperature < target.temp) {
      const to = clampStep(params.temperature + 1, 'temperature');
      candidates.push({ reasonKey: 'suggest.temp.up', patch: { temperature: to }, vars: { from: params.temperature, to } });
    }
    if (params.yield / params.dose < target.ratio) {
      const to = clampStep(params.yield + 2, 'yield');
      candidates.push({ reasonKey: 'suggest.yield.up', patch: { yield: to }, vars: { from: params.yield, to } });
    }
    if (params.time < 30) {
      const to = clampStep(params.time + 2, 'time');
      candidates.push({ reasonKey: 'suggest.time.up', patch: { time: to }, vars: { from: params.time, to } });
    }
    const finer = clampGrind(params, params.grindClicks - grindMove(params, 1));
    candidates.push({
      reasonKey: getGrinder(params.grinderId)?.grindUnit === 'dial' ? 'suggest.grind.finer.dial' : 'suggest.grind.finer',
      patch: { grindClicks: finer },
      vars: { from: params.grindClicks, to: finer },
    });
  }

  if (current.zone === 'over' || current.zone === 'severe-over') {
    if (deltaFine > 0) {
      const to = clampGrind(params, params.grindClicks + grindMove(params, 2));
      candidates.push({
        reasonKey: getGrinder(params.grinderId)?.grindUnit === 'dial' ? 'suggest.grind.coarser.dial' : 'suggest.grind.coarser',
        patch: { grindClicks: to },
        vars: { from: params.grindClicks, to },
      });
    }
    if (params.temperature > target.temp) {
      const to = clampStep(params.temperature - 1, 'temperature');
      candidates.push({ reasonKey: 'suggest.temp.down', patch: { temperature: to }, vars: { from: params.temperature, to } });
    }
    if (params.yield / params.dose > target.ratio) {
      const to = clampStep(params.yield - 2, 'yield');
      candidates.push({ reasonKey: 'suggest.yield.down', patch: { yield: to }, vars: { from: params.yield, to } });
    }
    if (params.time > 26) {
      const to = clampStep(params.time - 2, 'time');
      candidates.push({ reasonKey: 'suggest.time.down', patch: { time: to }, vars: { from: params.time, to } });
    }
    if (params.pressure > 9.5) {
      const to = clampStep(params.pressure - 0.5, 'pressure');
      candidates.push({ reasonKey: 'suggest.pressure.down', patch: { pressure: to }, vars: { from: params.pressure, to } });
    }
    const coarser = clampGrind(params, params.grindClicks + grindMove(params, 1));
    candidates.push({
      reasonKey: getGrinder(params.grinderId)?.grindUnit === 'dial' ? 'suggest.grind.coarser.dial' : 'suggest.grind.coarser',
      patch: { grindClicks: coarser },
      vars: { from: params.grindClicks, to: coarser },
    });
  }

  for (const candidate of candidates) {
    const keys = Object.keys(candidate.patch);
    if (keys.length !== 1) continue;
    const key = keys[0] as keyof EspressoParams;
    if (candidate.patch[key] === params[key]) continue;
    const next = { ...params, ...candidate.patch };
    const after = simulate(next);
    if (better(current.index, current.goldenCenter, current.channeling.value, after)) {
      return candidate;
    }
  }
  return null;
}
