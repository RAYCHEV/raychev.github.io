import { describe, expect, it } from 'vitest';
import { defaultParams } from '../src/engine/defaults';
import { decodeShare, encodeShare, payloadFromRecipe, recipeShareUrl } from '../src/recipes/share';

describe('shared recipe links', () => {
  it('round-trips a recipe and keeps notes out unless requested', () => {
    const payload = payloadFromRecipe(
      {
        name: 'Сутрешно еспресо',
        coffeeName: 'Етиопия',
        notes: 'Тайна бележка',
        machineName: 'Linea',
        params: defaultParams(),
      },
      false,
    );
    expect(payload.notes).toBeUndefined();
    const encoded = encodeShare(payload);
    const decoded = decodeShare(encoded);
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;
    expect(decoded.value.name).toBe('Сутрешно еспресо');
    expect(decoded.value.coffeeName).toBe('Етиопия');
    expect(decoded.value.notes).toBe('');
    expect(decoded.value.params.grindClicks).toBe(40);
    const withNotes = decodeShare(
      encodeShare(
        payloadFromRecipe(
          { name: 'A', coffeeName: '', notes: 'Keep me', machineName: null, params: defaultParams() },
          true,
        ),
      ),
    );
    expect(withNotes.ok && withNotes.value.notes).toBe('Keep me');
  });

  it('builds a production URL under /kafe/', () => {
    const url = recipeShareUrl('https://thexcoder.com', 'abc');
    expect(url).toBe('https://thexcoder.com/kafe/?r=abc');
  });

  it('rejects malformed payloads', () => {
    expect(decodeShare('').ok).toBe(false);
    expect(decodeShare('%%%').ok).toBe(false);
    expect(decodeShare(encodeShare({ v: 9 } as never)).ok).toBe(false);
    const bad = payloadFromRecipe(
      { name: 'Bad', coffeeName: '', notes: '', machineName: null, params: defaultParams() },
      false,
    );
    bad.d = 2;
    expect(decodeShare(encodeShare(bad)).ok).toBe(false);
    bad.d = 18;
    bad.g = 'unknown' as never;
    const unknown = decodeShare(encodeShare(bad));
    expect(unknown.ok).toBe(true);
    if (unknown.ok) expect(unknown.value.grinderUnavailable).toBe(true);
  });
});
