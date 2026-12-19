import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE } from '../src/config';
import { loadSettings, saveSettings, type Settings } from '../src/storage/settings';

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
    clear: () => map.clear(),
    key: (index) => [...map.keys()][index] ?? null,
    get length() {
      return map.size;
    },
  };
}

describe('settings', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', { value: memoryStorage(), configurable: true });
  });

  it('opens on the Christmas skin until a choice is saved', () => {
    expect(loadSettings().theme).toBe('christmas');
    expect(loadSettings().language).toBe('en');
    localStorage.setItem(STORAGE.settings, JSON.stringify({ theme: 'system', language: 'bg' }));
    expect(loadSettings().theme).toBe('christmas');
    expect(loadSettings().language).toBe('bg');
  });

  it('keeps a light or dark choice made before the Christmas skin', () => {
    localStorage.setItem(STORAGE.settings, JSON.stringify({ theme: 'dark', language: 'en', sound: false }));
    expect(loadSettings().theme).toBe('dark');
    expect(loadSettings().sound).toBe(false);
    localStorage.setItem(STORAGE.settings, JSON.stringify({ theme: 'light', language: 'bg' }));
    expect(loadSettings().theme).toBe('light');
    expect(loadSettings().language).toBe('bg');
  });

  it('keeps an explicit theme, language and switches', () => {
    const chosen: Settings = {
      language: 'bg',
      theme: 'dark',
      sound: false,
      vibration: false,
      mode: 'advanced',
      defaultEquipmentId: 'kettle',
    };
    saveSettings(chosen);
    expect(loadSettings()).toEqual(chosen);

    saveSettings({ ...chosen, theme: 'system' });
    expect(loadSettings().theme).toBe('system');
  });
});
