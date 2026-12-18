import { describe, expect, it } from 'vitest';
import { effectiveClicks, KINGRINDER_K6 } from '../src/grinders/k6';
import { GRINDERS, getGrinder } from '../src/grinders/registry';
import { defaultParams } from '../src/engine/defaults';
import { simulate } from '../src/engine/simulate';

describe('KINGrinder K6 profile', () => {
  it('uses the manufacturer click and micron figures', () => {
    expect(KINGRINDER_K6.clicksPerRotation).toBe(60);
    expect(KINGRINDER_K6.micronsPerClick).toBe(16);
    expect(KINGRINDER_K6.step).toBe(1);
    expect(GRINDERS).toHaveLength(1);
    expect(getGrinder('kingrinder-k6')?.name).toBe('KINGrinder K6');
    expect(getGrinder('other')).toBeUndefined();
  });

  it('treats lower dial clicks as finer and applies the recorded zero point', () => {
    expect(effectiveClicks(40, 0)).toBe(40);
    expect(effectiveClicks(39, 0)).toBeLessThan(effectiveClicks(40, 0));
    expect(effectiveClicks(40, 5)).toBe(35);
    const factory = simulate(defaultParams());
    const calibrated = simulate({ ...defaultParams(), zeroClicks: 5 });
    expect(calibrated.effectiveClicks).toBe(35);
    expect(calibrated.index).not.toBe(factory.index);
  });
});
