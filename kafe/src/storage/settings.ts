import { STORAGE } from '../config';

export type Language = 'bg' | 'en';
export type Theme = 'light' | 'dark' | 'system';
export type Mode = 'basic' | 'advanced';

export interface Settings {
  language: Language;
  theme: Theme;
  sound: boolean;
  vibration: boolean;
  mode: Mode;
  defaultEquipmentId: string | null;
}

export function defaultSettings(): Settings {
  return {
    language: 'en',
    theme: 'system',
    sound: true,
    vibration: true,
    mode: 'basic',
    defaultEquipmentId: null,
  };
}

export function loadSettings(): Settings {
  const fallback = defaultSettings();
  try {
    const raw = localStorage.getItem(STORAGE.settings);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      language: parsed.language === 'bg' ? 'bg' : 'en',
      theme: parsed.theme === 'light' || parsed.theme === 'dark' || parsed.theme === 'system' ? parsed.theme : 'system',
      sound: parsed.sound !== false,
      vibration: parsed.vibration !== false,
      mode: parsed.mode === 'advanced' ? 'advanced' : 'basic',
      defaultEquipmentId: typeof parsed.defaultEquipmentId === 'string' ? parsed.defaultEquipmentId : null,
    };
  } catch {
    return fallback;
  }
}

export function saveSettings(settings: Settings): void {
  localStorage.setItem(STORAGE.settings, JSON.stringify(settings));
}

export function clearKafeStorage(): void {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (key && key.startsWith('kafe:')) keys.push(key);
  }
  keys.forEach((key) => localStorage.removeItem(key));
}
