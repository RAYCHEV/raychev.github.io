import type { AdjustmentMechanism, BurrId } from '../grinders/types';
import type { EspressoParams, FlavourProfile } from '../engine/types';

export interface TastingRecord {
  sourness: number;
  acidity: number;
  sweetness: number;
  bitterness: number;
  saltiness: number;
  astringency: number;
  body: number;
  balance: number;
  notes: string;
}

export interface Recipe {
  id: string;
  schemaVersion: 1;
  method: 'espresso';
  name: string;
  coffeeName: string;
  roast: EspressoParams['roast'];
  grinderId: string;
  grinderModel: string;
  hardwareRevision: string;
  adjustment: AdjustmentMechanism | 'unknown';
  grindClicks: number;
  grinderZeroClicks: number;
  burrId: BurrId | null;
  customBurr: string;
  rpm: number | null;
  referenceDial: number | null;
  grinderUnavailable: boolean;
  dose: number;
  yield: number;
  temperature: number;
  time: number;
  pressure: number;
  preinfusion: number;
  basketCapacity: number;
  basketType: EspressoParams['basketType'];
  puckPrep: EspressoParams['puckPrep'];
  coffeeAgeDays: number;
  variety: EspressoParams['variety'];
  water: EspressoParams['water'];
  machineName: string | null;
  brewRatio: number;
  notes: string;
  rating: number;
  favourite: boolean;
  tasting: TastingRecord | null;
  createdAt: string;
  updatedAt: string;
  engineVersion: string;
}

export interface EquipmentProfile {
  id: string;
  machineName: string;
  grinderId: string;
  hardwareRevision: string;
  burrId: BurrId | null;
  customBurr: string;
  zeroClicks: number;
  referenceDial: number | null;
  rpm: number | null;
  notes: string;
  basketType: EspressoParams['basketType'];
  basketCapacity: number;
  pressure: number;
  temperature: number;
  createdAt: string;
  updatedAt: string;
}

export interface RecipeInput {
  id?: string;
  name: string;
  coffeeName: string;
  notes: string;
  rating: number;
  favourite: boolean;
  machineName: string | null;
  tasting: TastingRecord | null;
  params: EspressoParams;
  createdAt?: string;
}

export interface DraftState {
  params: EspressoParams;
  name: string;
  coffeeName: string;
  notes: string;
  editingId: string | null;
  machineName: string | null;
}

export type { EspressoParams, FlavourProfile };
