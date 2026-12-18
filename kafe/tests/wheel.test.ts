import { describe, expect, it } from 'vitest';
import { indexFromOffset, snapToStep, valuesForRange } from '../src/ui/wheel-math';
import { RANGES } from '../src/engine/ranges';

describe('wheel snapping', () => {
  it('snaps to the nearest valid increment and clamps to the range', () => {
    expect(snapToStep(18.2, 12, 25, 0.5)).toBe(18);
    expect(snapToStep(18.3, 12, 25, 0.5)).toBe(18.5);
    expect(snapToStep(40.4, 0, 90, 1)).toBe(40);
    expect(snapToStep(-4, 0, 90, 1)).toBe(0);
    expect(snapToStep(120, 0, 90, 1)).toBe(90);
  });

  it('builds inclusive ranges without floating-point drift', () => {
    const doses = valuesForRange(RANGES.dose.min, RANGES.dose.max, RANGES.dose.step);
    expect(doses[0]).toBe(12);
    expect(doses.at(-1)).toBe(25);
    expect(doses).toContain(18);
    expect(doses).toContain(18.5);
    expect(doses.every((value) => Number.isFinite(value))).toBe(true);
    const clicks = valuesForRange(0, 90, 1);
    expect(clicks).toHaveLength(91);
    expect(clicks[40]).toBe(40);
  });

  it('maps a scroll offset to the nearest detent', () => {
    expect(indexFromOffset(0, 44, 10)).toBe(0);
    expect(indexFromOffset(40, 44, 10)).toBe(1);
    expect(indexFromOffset(44 * 9 + 10, 44, 10)).toBe(9);
    expect(indexFromOffset(9999, 44, 10)).toBe(9);
  });
});
