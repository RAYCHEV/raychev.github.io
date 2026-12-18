export function stepDecimals(step: number): number {
  const text = String(step);
  const dot = text.indexOf('.');
  return dot === -1 ? 0 : text.length - dot - 1;
}

export function snapToStep(value: number, min: number, max: number, step: number): number {
  if (!Number.isFinite(value)) return min;
  const clamped = Math.min(max, Math.max(min, value));
  const steps = Math.round((clamped - min) / step);
  const snapped = Number((min + steps * step).toFixed(stepDecimals(step)));
  return Math.min(max, Math.max(min, snapped));
}

export function valuesForRange(min: number, max: number, step: number): number[] {
  const count = Math.round((max - min) / step);
  const decimals = stepDecimals(step);
  const values: number[] = [];
  for (let i = 0; i <= count; i += 1) {
    values.push(Number((min + i * step).toFixed(decimals)));
  }
  return values;
}

export function indexFromOffset(offset: number, itemHeight: number, count: number): number {
  if (count <= 0) return 0;
  const index = Math.round(offset / itemHeight);
  return Math.min(count - 1, Math.max(0, index));
}

export function clampIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return Math.min(count - 1, Math.max(0, index));
}
