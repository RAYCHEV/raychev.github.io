import { STORAGE } from '../config';

export type Language = 'bg' | 'en';
export type Theme = 'christmas' | 'light' | 'dark' | 'system';
export type Mode = 'basic' | 'advanced';

/** Marks that the visitor has saved settings during the Christmas default. */
const SKIN = 'christmas-2025';

export interface Settings {
  language: Language;
  theme: Theme;
  sound: boolean;
  vibration: boolean;
  mode: Mode;
  defaultEquipmentId: string | null;
}

const THEMES: Theme[] = ['christmas', 'light', 'dark', 'system'];

export function defaultSettings(): Settings {
  return {
    language: 'en',
    theme: 'christmas',
    sound: true,
    vibration: true,
    mode: 'basic',
    defaultEquipmentId: null,
  };
}

export function isTheme(value: unknown): value is Theme {
  return typeof value === 'string' && THEMES.includes(value as Theme);
}

export function appearance(theme: Theme, prefersDark: boolean): { mode: 'light' | 'dark'; color: string } {
  const dark = theme === 'dark' || (theme === 'system' && prefersDark);
  const color = theme === 'christmas' ? '#1c4d38' : dark ? '#14110e' : '#f4efe6';
  return { mode: dark ? 'dark' : 'light', color };
}

export function loadSettings(): Settings {
  const fallback = defaultSettings();
  try {
    const raw = localStorage.getItem(STORAGE.settings);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Settings> & { skin?: string };
    const savedTheme = isTheme(parsed.theme) ? parsed.theme : fallback.theme;
    const inheritedSystem = parsed.skin !== SKIN && (parsed.theme == null || parsed.theme === 'system');
    const settings: Settings = {
      language: parsed.language === 'bg' ? 'bg' : parsed.language === 'en' ? 'en' : fallback.language,
      theme: inheritedSystem ? 'christmas' : savedTheme,
      sound: parsed.sound !== false,
      vibration: parsed.vibration !== false,
      mode: parsed.mode === 'advanced' ? 'advanced' : 'basic',
      defaultEquipmentId: typeof parsed.defaultEquipmentId === 'string' ? parsed.defaultEquipmentId : null,
    };
    if (inheritedSystem) saveSettings(settings);
    return settings;
  } catch {
    return fallback;
  }
}

export function saveSettings(settings: Settings): void {
  localStorage.setItem(STORAGE.settings, JSON.stringify({ ...settings, skin: SKIN }));
}

export function clearKafeStorage(): void {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (key && key.startsWith('kafe:')) keys.push(key);
  }
  keys.forEach((key) => localStorage.removeItem(key));
}
