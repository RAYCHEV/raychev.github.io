import { describe, expect, it } from 'vitest';
import { dictionaryKeys, localeTag, translate } from '../src/i18n';
import { bg } from '../src/i18n/bg';
import { en } from '../src/i18n/en';

describe('localisation', () => {
  it('keeps Bulgarian and British English keys aligned', () => {
    expect(dictionaryKeys('bg')).toEqual(dictionaryKeys('en'));
    expect(Object.values(en).every((value) => value.length > 0)).toBe(true);
    expect(Object.values(bg).every((value) => value.length > 0)).toBe(true);
  });

  it('switches interface language and locale tags', () => {
    expect(translate('en', 'nav.simulator')).toBe('Simulator');
    expect(translate('bg', 'nav.simulator')).toBe('Симулатор');
    expect(translate('en', 'common.favourite')).toBe('Favourite');
    expect(translate('bg', 'install.action')).toBe('Инсталирай');
    expect(localeTag('en')).toBe('en-GB');
    expect(localeTag('bg')).toBe('bg-BG');
    expect(translate('en', 'change.grind.finer', { from: 40, to: 38 })).toContain('40');
  });
});
