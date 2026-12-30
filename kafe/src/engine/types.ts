import type { BurrId, GrinderId } from '../grinders/types';

export type Roast = 'light' | 'medium-light' | 'medium' | 'medium-dark' | 'dark';
export type BasketType = 'single' | 'double' | 'triple' | 'precision';
export type PuckPrep = 'poor' | 'average' | 'good' | 'excellent';
export type Variety = 'arabica' | 'blend' | 'robusta';
export type WaterProfile = 'soft' | 'balanced' | 'hard';
export type Zone = 'severe-under' | 'under' | 'golden' | 'over' | 'severe-over';
export type StrengthId = 'weak' | 'moderate' | 'strong' | 'very-strong';
export type ChannelId = 'low' | 'moderate' | 'high' | 'severe';

export interface EspressoParams {
  grinderId: GrinderId;
  dose: number;
  yield: number;
  grindClicks: number;
  zeroClicks: number;
  rpm: number | null;
  burrId: BurrId | null;
  customBurr: string;
  hardwareRevision: string;
  referenceDial: number | null;
  temperature: number;
  time: number;
  roast: Roast;
  pressure: number;
  preinfusion: number;
  basketCapacity: number;
  basketType: BasketType;
  puckPrep: PuckPrep;
  coffeeAgeDays: number;
  variety: Variety;
  water: WaterProfile;
}

export interface FlavourProfile {
  sourness: number;
  acidity: number;
  sweetness: number;
  bitterness: number;
  saltiness: number;
  astringency: number;
  body: number;
  balance: number;
}

export interface ZoneBands {
  center: number;
  severeUnder: [number, number];
  under: [number, number];
  golden: [number, number];
  over: [number, number];
  severeOver: [number, number];
}

export interface ModelFactors {
  ratio: number;
  grind: number;
  resistance: number;
  time: number;
  correlationDiscount: number;
  temperature: number;
  pressure: number;
  preinfusion: number;
  puck: number;
  fill: number;
  age: number;
  water: number;
  variety: number;
  channelPenalty: number;
}

export interface SimulationResult {
  /** Relative model index, 0–100. Not a measured extraction yield. */
  index: number;
  zone: Zone;
  goldenCenter: number;
  bands: ZoneBands;
  scalePosition: number;
  flavour: FlavourProfile;
  strength: { id: StrengthId; value: number };
  channeling: { id: ChannelId; value: number };
  messages: string[];
  metrics: {
    brewRatio: number;
    flowRate: number;
  };
  factors: ModelFactors;
  effectiveClicks: number;
  engineVersion: string;
  modelVersion: string;
}

export interface Suggestion {
  reasonKey: string;
  patch: Partial<EspressoParams>;
  vars: Record<string, string | number>;
}

export interface ChangeNote {
  key: string;
  vars: Record<string, string | number>;
}
