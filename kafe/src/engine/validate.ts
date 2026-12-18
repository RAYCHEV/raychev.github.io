import { isKnownGrinder } from '../grinders/registry';
import {
  BASKET_TYPES,
  PUCK_LEVELS,
  RANGES,
  ROASTS,
  VARIETIES,
  WATER_PROFILES,
  type NumericRangeKey,
} from './ranges';
import type { EspressoParams } from './types';

export class InvalidParamsError extends Error {
  readonly issues: string[];

  constructor(issues: string[]) {
    super(issues.join('; '));
    this.name = 'InvalidParamsError';
    this.issues = issues;
  }
}

function onStep(value: number, min: number, step: number): boolean {
  const steps = (value - min) / step;
  return Math.abs(steps - Math.round(steps)) < 1e-6;
}

function checkNumber(issues: string[], key: NumericRangeKey, value: unknown): void {
  const range = RANGES[key];
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    issues.push(`${key} must be a finite number`);
    return;
  }
  if (value < range.min || value > range.max) {
    issues.push(`${key} must be between ${range.min} and ${range.max}`);
    return;
  }
  if (!onStep(value, range.min, range.step)) {
    issues.push(`${key} must use a step of ${range.step}`);
  }
}

export function validateParams(input: unknown): { ok: true; params: EspressoParams } | { ok: false; issues: string[] } {
  const issues: string[] = [];
  if (!input || typeof input !== 'object') {
    return { ok: false, issues: ['parameters must be an object'] };
  }
  const value = input as Record<string, unknown>;
  if (typeof value.grinderId !== 'string' || !isKnownGrinder(value.grinderId)) {
    issues.push('grinderId is not a supported grinder');
  }
  checkNumber(issues, 'dose', value.dose);
  checkNumber(issues, 'yield', value.yield);
  checkNumber(issues, 'grindClicks', value.grindClicks);
  checkNumber(issues, 'zeroClicks', value.zeroClicks);
  checkNumber(issues, 'temperature', value.temperature);
  checkNumber(issues, 'time', value.time);
  checkNumber(issues, 'pressure', value.pressure);
  checkNumber(issues, 'preinfusion', value.preinfusion);
  checkNumber(issues, 'basketCapacity', value.basketCapacity);
  checkNumber(issues, 'coffeeAgeDays', value.coffeeAgeDays);
  if (!ROASTS.includes(value.roast as never)) issues.push('roast is not supported');
  if (!BASKET_TYPES.includes(value.basketType as never)) issues.push('basketType is not supported');
  if (!PUCK_LEVELS.includes(value.puckPrep as never)) issues.push('puckPrep is not supported');
  if (!VARIETIES.includes(value.variety as never)) issues.push('variety is not supported');
  if (!WATER_PROFILES.includes(value.water as never)) issues.push('water is not supported');
  if (issues.length > 0) return { ok: false, issues };
  return { ok: true, params: value as unknown as EspressoParams };
}

export function assertValid(params: EspressoParams): void {
  const result = validateParams(params);
  if (!result.ok) throw new InvalidParamsError(result.issues);
}
