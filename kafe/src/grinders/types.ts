export type GrinderId = 'kingrinder-k6' | 'df64-gen-2' | 'df64v-gen-3';
export type AdjustmentMechanism = 'stepped' | 'stepless';
export type BurrId =
  | 'stainless'
  | 'red-titanium'
  | 'dlc'
  | 'ssp-hu'
  | 'ssp-mp'
  | 'ssp-cast'
  | 'custom';

export interface NumericLimit {
  min: number;
  max: number;
  step: number;
}

export interface GrinderProfile {
  id: GrinderId;
  manufacturer: string;
  family: string;
  model: string;
  generation: string;
  name: string;
  adjustment: AdjustmentMechanism;
  burrSizeMm: number | null;
  burrGeometry: 'flat' | 'conical' | null;
  grind: NumericLimit;
  zero: NumericLimit;
  grindUnit: 'clicks' | 'dial';
  motor:
    | { kind: 'fixed'; rpm: number }
    | { kind: 'variable'; rpm: NumericLimit; defaultRpm: number };
  burrs: BurrId[];
  hardwareRevisions: string[];
  defaults: {
    grind: number;
    zero: number;
    rpm: number | null;
    burr: BurrId | null;
    referenceDial: number | null;
  };
  documentation: string[];
  finerWhen: 'lower';
  clicksPerRotation?: number;
  micronsPerClick?: number;
}
