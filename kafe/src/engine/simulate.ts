import { ENGINE_VERSION, MODEL_VERSION } from '../config';
import { effectiveClicks } from '../grinders/k6';
import {
  BASKET_CHANNEL,
  COEFFICIENTS,
  PUCK_EFFECT,
  ROAST_TARGETS,
  VARIETY_EFFECT,
  WATER_EFFECT,
} from './coefficients';
import { assertValid } from './validate';
import type {
  ChannelId,
  EspressoParams,
  FlavourProfile,
  SimulationResult,
  StrengthId,
  Zone,
  ZoneBands,
} from './types';

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function brewRatio(dose: number, yieldGrams: number): number {
  return yieldGrams / dose;
}

/**
 * Average flow rate in g/s.
 * Convention: beverage yield divided by the entered extraction time.
 * Pre-infusion is not added to the denominator.
 */
export function flowRate(yieldGrams: number, timeSeconds: number): number {
  return yieldGrams / timeSeconds;
}

export function bandsFor(center: number): ZoneBands {
  const goldenStart = center - COEFFICIENTS.goldenHalf;
  const goldenEnd = center + COEFFICIENTS.goldenHalf;
  const underStart = goldenStart - COEFFICIENTS.underGap;
  const severeStart = goldenEnd + COEFFICIENTS.underGap;
  return {
    center,
    severeUnder: [0, underStart],
    under: [underStart, goldenStart],
    golden: [goldenStart, goldenEnd],
    over: [goldenEnd, severeStart],
    severeOver: [severeStart, 100],
  };
}

export function classify(index: number, bands: ZoneBands): Zone {
  if (index < bands.under[0]) return 'severe-under';
  if (index < bands.golden[0]) return 'under';
  if (index <= bands.golden[1]) return 'golden';
  if (index <= bands.over[1]) return 'over';
  return 'severe-over';
}

/** Map the relative index onto five equal visual bands so the Golden Spot stays centred. */
export function indexToScalePosition(index: number, bands: ZoneBands): number {
  const points: Array<[number, number]> = [
    [0, 0],
    [bands.under[0], 0.2],
    [bands.golden[0], 0.4],
    [bands.golden[1], 0.6],
    [bands.over[1], 0.8],
    [100, 1],
  ];
  const x = clamp(index, 0, 100);
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    if (x <= x1 || i === points.length - 1) {
      const t = x1 === x0 ? 0 : (x - x0) / (x1 - x0);
      return clamp(y0 + t * (y1 - y0), 0, 1);
    }
  }
  return 1;
}

function channelId(value: number): ChannelId {
  if (value < 18) return 'low';
  if (value < 32) return 'moderate';
  if (value < 50) return 'high';
  return 'severe';
}

function strengthId(value: number): StrengthId {
  if (value < 30) return 'weak';
  if (value < 48) return 'moderate';
  if (value < 70) return 'strong';
  return 'very-strong';
}

function flavourFor(
  params: EspressoParams,
  index: number,
  center: number,
  channeling: number,
  deltaFine: number,
): FlavourProfile {
  const light = params.roast === 'light' || params.roast === 'medium-light';
  const dark = params.roast === 'dark' || params.roast === 'medium-dark';
  const distance = index - center;
  const underAmt = Math.max(0, -distance) / 30;
  const overAmt = Math.max(0, distance) / 30;
  const closeness = clamp(1 - Math.abs(distance) / 18, 0, 1);
  const target = ROAST_TARGETS[params.roast];

  const sourness = clamp(
    underAmt * 80 + (params.temperature < target.temp ? 8 : 0) + (light ? 6 : 0) - overAmt * 25,
    0,
    100,
  );
  const acidity = clamp(
    (light ? 55 : dark ? 28 : 42) +
      underAmt * 18 -
      overAmt * 28 +
      (params.variety === 'arabica' ? 6 : 0) +
      (params.water === 'soft' ? 6 : 0) -
      (params.water === 'hard' ? 6 : 0) +
      closeness * 8,
    0,
    100,
  );
  const sweetness = clamp(
    closeness * 88 - channeling * 0.22 - (params.coffeeAgeDays > 40 ? 12 : 0) - underAmt * 20,
    0,
    100,
  );
  const bitterness = clamp(
    overAmt * 78 +
      (dark ? 16 : 0) +
      Math.max(0, params.temperature - target.temp) * 2.2 +
      (params.variety === 'robusta' ? 12 : 0) +
      (params.water === 'hard' ? 5 : 0),
    0,
    100,
  );
  const saltiness = clamp(underAmt > 0.5 ? (underAmt - 0.5) * 120 : 0, 0, 100);
  const astringency = clamp(overAmt * 50 + channeling * 0.4 + Math.max(0, deltaFine - 8) * 1.1, 0, 100);
  const body = clamp(
    28 +
      (params.dose / params.yield) * 50 +
      (dark ? 10 : 0) +
      (params.variety === 'robusta' ? 8 : 0) +
      closeness * 6 -
      (params.yield / params.dose > 2.8 ? 12 : 0),
    0,
    100,
  );
  const balance = clamp(closeness * 100 - channeling * 0.3, 0, 100);

  return {
    sourness: Math.round(sourness),
    acidity: Math.round(acidity),
    sweetness: Math.round(sweetness),
    bitterness: Math.round(bitterness),
    saltiness: Math.round(saltiness),
    astringency: Math.round(astringency),
    body: Math.round(body),
    balance: Math.round(balance),
  };
}

export function simulate(params: EspressoParams): SimulationResult {
  assertValid(params);
  const target = ROAST_TARGETS[params.roast];
  const clicks = effectiveClicks(params.grindClicks, params.zeroClicks);
  const ratio = brewRatio(params.dose, params.yield);
  const deltaFine = target.grind - clicks;

  const ratioTerm = clamp((ratio - target.ratio) * COEFFICIENTS.ratioGain, -COEFFICIENTS.ratioClamp, COEFFICIENTS.ratioClamp);
  const grindBenefit = COEFFICIENTS.grindGain * Math.tanh(deltaFine / COEFFICIENTS.grindSpread);
  const overFine = Math.max(0, deltaFine - COEFFICIENTS.resistanceStart);
  const resistance = COEFFICIENTS.resistanceGain * overFine ** COEFFICIENTS.resistancePower;
  const grindTerm = grindBenefit - resistance;

  const timeRaw = clamp(
    (params.time - COEFFICIENTS.timeReference) * COEFFICIENTS.timeGain,
    -COEFFICIENTS.timeClamp,
    COEFFICIENTS.timeClamp,
  );
  const correlated = (grindTerm > 0 && timeRaw > 0) || (grindTerm < 0 && timeRaw < 0);
  const discount = correlated
    ? Math.min(Math.abs(grindTerm), Math.abs(timeRaw)) * COEFFICIENTS.correlationDiscount * Math.sign(grindTerm)
    : 0;
  const timeTerm = timeRaw - discount;

  const tempTerm = clamp((params.temperature - target.temp) * COEFFICIENTS.tempGain, -COEFFICIENTS.tempClamp, COEFFICIENTS.tempClamp);

  let pressureTerm = 0;
  if (params.pressure < COEFFICIENTS.pressureReference) {
    pressureTerm = (params.pressure - COEFFICIENTS.pressureReference) * COEFFICIENTS.pressureLowGain;
  } else {
    pressureTerm = Math.min(
      COEFFICIENTS.pressureHighCap,
      (params.pressure - COEFFICIENTS.pressureReference) * COEFFICIENTS.pressureHighGain,
    );
  }

  const light = params.roast === 'light' || params.roast === 'medium-light';
  const preTerm =
    (1 - Math.exp(-params.preinfusion / COEFFICIENTS.preinfusionTau)) *
    (light ? COEFFICIENTS.preinfusionLight : COEFFICIENTS.preinfusionOther);

  const puck = PUCK_EFFECT[params.puckPrep];
  const fill = params.dose / params.basketCapacity;
  let fillTerm = 0;
  if (fill < COEFFICIENTS.fillLow) fillTerm = (fill - COEFFICIENTS.fillLow) * COEFFICIENTS.fillLowGain;
  if (fill > COEFFICIENTS.fillHigh) fillTerm = (COEFFICIENTS.fillHigh - fill) * COEFFICIENTS.fillHighGain;

  let ageTerm = 0;
  if (params.coffeeAgeDays < COEFFICIENTS.freshDays) {
    ageTerm = (params.coffeeAgeDays - COEFFICIENTS.freshDays) * COEFFICIENTS.freshGain;
  } else if (params.coffeeAgeDays > COEFFICIENTS.staleStart) {
    ageTerm = -Math.min(COEFFICIENTS.staleCap, (params.coffeeAgeDays - COEFFICIENTS.staleStart) * COEFFICIENTS.staleGain);
  }

  let channel =
    COEFFICIENTS.channelBase +
    puck.channel +
    overFine * COEFFICIENTS.channelOverFine +
    Math.max(0, params.pressure - COEFFICIENTS.pressureChannelStart) * COEFFICIENTS.pressureChannelGain +
    BASKET_CHANNEL[params.basketType];
  if (fill < COEFFICIENTS.fillChannelLow) channel += (COEFFICIENTS.fillChannelLow - fill) * COEFFICIENTS.fillChannelGain;
  if (fill > COEFFICIENTS.fillChannelHigh) channel += (fill - COEFFICIENTS.fillChannelHigh) * COEFFICIENTS.fillChannelGain;
  if (params.coffeeAgeDays < COEFFICIENTS.channelFreshStart) {
    channel += (COEFFICIENTS.channelFreshStart - params.coffeeAgeDays) * COEFFICIENTS.channelFreshGain;
  }
  if (params.preinfusion > 0) {
    channel -= (1 - Math.exp(-params.preinfusion / 5)) * 8;
  }
  channel = clamp(channel, 0, 100);

  const channelPenalty = Math.max(0, channel - COEFFICIENTS.channelPenaltyStart) * COEFFICIENTS.channelPenaltyGain;
  const raw =
    COEFFICIENTS.indexOrigin +
    ratioTerm +
    grindTerm +
    timeTerm +
    tempTerm +
    pressureTerm +
    preTerm +
    puck.extraction +
    fillTerm +
    ageTerm +
    WATER_EFFECT[params.water] +
    VARIETY_EFFECT[params.variety] -
    channelPenalty;
  const index = clamp(raw, 0, 100);
  const bands = bandsFor(target.golden);
  const zone = classify(index, bands);

  const messages = [`zone.${zone}`];
  if (channel >= 40) messages.push('channel.high');
  if (deltaFine >= 12) messages.push('grind.veryFine');
  if (deltaFine <= -12) messages.push('grind.veryCoarse');
  if (params.puckPrep === 'poor') messages.push('puck.poor');

  const concentration = params.dose / params.yield;
  const strengthValue = clamp(62 * (concentration / 0.5) * (0.9 + (index - 50) / 400), 0, 100);

  return {
    index,
    zone,
    goldenCenter: target.golden,
    bands,
    scalePosition: indexToScalePosition(index, bands),
    flavour: flavourFor(params, index, target.golden, channel, deltaFine),
    strength: { id: strengthId(strengthValue), value: strengthValue },
    channeling: { id: channelId(channel), value: channel },
    messages,
    metrics: {
      brewRatio: ratio,
      flowRate: flowRate(params.yield, params.time),
    },
    factors: {
      ratio: ratioTerm,
      grind: grindBenefit,
      resistance,
      time: timeRaw,
      correlationDiscount: discount,
      temperature: tempTerm,
      pressure: pressureTerm,
      preinfusion: preTerm,
      puck: puck.extraction,
      fill: fillTerm,
      age: ageTerm,
      water: WATER_EFFECT[params.water],
      variety: VARIETY_EFFECT[params.variety],
      channelPenalty,
    },
    effectiveClicks: clicks,
    engineVersion: ENGINE_VERSION,
    modelVersion: MODEL_VERSION,
  };
}
