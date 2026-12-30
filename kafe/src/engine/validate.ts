import { onGrinderStep } from '../grinders/fineness';
import { burrAllowed, getGrinder, isKnownGrinder } from '../grinders/registry';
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

function checkLimit(issues: string[], key: string, value: unknown, min: number, max: number, step: number): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    issues.push(`${key} must be a finite number`);
    return;
  }
  if (value < min || value > max) {
    issues.push(`${key} must be between ${min} and ${max}`);
    return;
  }
  if (!onGrinderStep(value, min, step)) {
    issues.push(`${key} must use a step of ${step}`);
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

  const grinder = typeof value.grinderId === 'string' ? getGrinder(value.grinderId) : undefined;
  if (grinder) {
    checkLimit(issues, 'grindClicks', value.grindClicks, grinder.grind.min, grinder.grind.max, grinder.grind.step);
    checkLimit(issues, 'zeroClicks', value.zeroClicks, grinder.zero.min, grinder.zero.max, grinder.zero.step);
    if (grinder.motor.kind === 'variable') {
      checkLimit(issues, 'rpm', value.rpm, grinder.motor.rpm.min, grinder.motor.rpm.max, grinder.motor.rpm.step);
    } else if (value.rpm != null) {
      issues.push('rpm is not adjustable on this grinder');
    }
    if (grinder.burrs.length === 0) {
      if (value.burrId != null) issues.push('burrId is not used by this grinder');
    } else if (typeof value.burrId !== 'string' || !burrAllowed(grinder.id, value.burrId)) {
      issues.push('burrId is not compatible with this grinder');
    }
    if (typeof value.customBurr !== 'string' || value.customBurr.length > 80) {
      issues.push('customBurr is invalid');
    }
    if (typeof value.hardwareRevision !== 'string' || value.hardwareRevision.length > 40) {
      issues.push('hardwareRevision is invalid');
    }
    if (grinder.adjustment === 'stepless') {
      if (value.referenceDial != null) {
        checkLimit(issues, 'referenceDial', value.referenceDial, grinder.grind.min, grinder.grind.max, grinder.grind.step);
      }
    } else if (value.referenceDial != null) {
      issues.push('referenceDial is not used by this grinder');
    }
  }

  if (issues.length > 0) return { ok: false, issues };
  return { ok: true, params: value as unknown as EspressoParams };
}

export function assertValid(params: EspressoParams): void {
  const result = validateParams(params);
  if (!result.ok) throw new InvalidParamsError(result.issues);
}
