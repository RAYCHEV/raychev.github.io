import { describe, expect, it } from 'vitest';
import { defaultParams } from '../src/engine/defaults';
import { explainChange } from '../src/engine/explain';
import { brewRatio, flowRate, simulate } from '../src/engine/simulate';
import { suggest } from '../src/engine/suggest';
import { validateParams } from '../src/engine/validate';
import { InvalidParamsError } from '../src/engine/validate';

describe('simulation engine', () => {
  it('places the medium default recipe in the Golden Spot', () => {
    const result = simulate(defaultParams());
    expect(result.zone).toBe('golden');
    expect(result.index).toBeGreaterThan(40);
    expect(result.index).toBeLessThan(60);
    expect(result.metrics.brewRatio).toBe(2);
    expect(result.metrics.flowRate).toBeCloseTo(36 / 28, 5);
  });

  it('calculates brew ratio and flow rate from dose, yield and time', () => {
    expect(brewRatio(18, 36)).toBe(2);
    expect(brewRatio(20, 30)).toBe(1.5);
    expect(flowRate(36, 28)).toBeCloseTo(1.2857, 3);
  });

  it('raises the relative index when the grind becomes finer, until the grind is extreme', () => {
    const base = defaultParams();
    const finer = simulate({ ...base, grindClicks: 34 });
    const baseline = simulate(base);
    const extreme = simulate({ ...base, grindClicks: 8 });
    expect(finer.index).toBeGreaterThan(baseline.index);
    expect(extreme.channeling.value).toBeGreaterThan(finer.channeling.value);
    expect(extreme.index).toBeLessThan(finer.index);
  });

  it('does not treat higher pressure as an automatic extraction improvement', () => {
    const base = simulate(defaultParams());
    const high = simulate({ ...defaultParams(), pressure: 12 });
    expect(high.channeling.value).toBeGreaterThan(base.channeling.value);
    expect(high.index).toBeLessThanOrEqual(base.index + 0.5);
  });

  it('moves a light roast and a dark roast away from the same medium settings', () => {
    const light = simulate({ ...defaultParams(), roast: 'light' });
    const dark = simulate({ ...defaultParams(), roast: 'dark' });
    expect(light.zone === 'under' || light.zone === 'severe-under').toBe(true);
    expect(dark.zone === 'over' || dark.zone === 'severe-over').toBe(true);
    expect(light.goldenCenter).toBeGreaterThan(dark.goldenCenter);
  });

  it('does not fully double-count a finer grind and a longer time', () => {
    const base = simulate(defaultParams());
    const finer = simulate({ ...defaultParams(), grindClicks: 34 });
    const longer = simulate({ ...defaultParams(), time: 36 });
    const both = simulate({ ...defaultParams(), grindClicks: 34, time: 36 });
    const naive = base.index + (finer.index - base.index) + (longer.index - base.index);
    expect(both.index).toBeGreaterThan(finer.index);
    expect(both.index).toBeLessThan(naive - 0.2);
  });

  it('rejects invalid and off-step parameters', () => {
    expect(validateParams({ ...defaultParams(), dose: 0 }).ok).toBe(false);
    expect(validateParams({ ...defaultParams(), dose: 18.3 }).ok).toBe(false);
    expect(validateParams({ ...defaultParams(), grindClicks: 40.5 }).ok).toBe(false);
    expect(() => simulate({ ...defaultParams(), yield: 10 })).toThrow(InvalidParamsError);
  });

  it('accepts extreme but in-range combinations and still returns finite estimates', () => {
    const result = simulate({ ...defaultParams(), dose: 25, yield: 15, grindClicks: 0, time: 15, temperature: 85 });
    expect(Number.isFinite(result.index)).toBe(true);
    expect(result.metrics.brewRatio).toBeCloseTo(15 / 25, 5);
    expect(result.strength.id).toBe('very-strong');
  });

  it('explains a single grind change and suggests one variable when outside the Golden Spot', () => {
    const prev = defaultParams();
    const next = { ...prev, grindClicks: 60 };
    const notes = explainChange(prev, next);
    expect(notes.some((note) => note.key === 'change.grind.coarser')).toBe(true);
    const suggestion = suggest(next);
    expect(suggestion).not.toBeNull();
    expect(Object.keys(suggestion?.patch ?? {})).toHaveLength(1);
  });

  it('returns no suggestion for the balanced default', () => {
    expect(suggest(defaultParams())).toBeNull();
  });
});
