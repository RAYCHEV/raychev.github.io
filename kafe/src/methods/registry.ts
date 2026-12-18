import { defaultParams } from '../engine/defaults';
import { simulate } from '../engine/simulate';
import type { EspressoParams, SimulationResult } from '../engine/types';

/**
 * Brewing-method registry.
 * Only espresso is implemented. Future methods need their own parameters,
 * defaults and simulation rules, and must not appear as empty tabs.
 */
export interface BrewMethod {
  id: 'espresso';
  defaults: () => EspressoParams;
  simulate: (params: EspressoParams) => SimulationResult;
}

export const espressoMethod: BrewMethod = {
  id: 'espresso',
  defaults: defaultParams,
  simulate,
};

export const METHODS: BrewMethod[] = [espressoMethod];

export function getMethod(id: string): BrewMethod | undefined {
  return METHODS.find((method) => method.id === id);
}
