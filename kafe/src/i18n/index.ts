import { bg } from './bg';
import { en, type MessageKey } from './en';
import type { Language } from '../storage/settings';

export type { MessageKey };

export function localeTag(language: Language): 'bg-BG' | 'en-GB' {
  return language === 'bg' ? 'bg-BG' : 'en-GB';
}

export function translate(language: Language, key: MessageKey, vars?: Record<string, string | number>): string {
  const table = language === 'bg' ? bg : en;
  let text = table[key] ?? en[key] ?? key;
  if (vars) {
    text = text.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? ''));
  }
  return text;
}

export function dictionaryKeys(language: Language): string[] {
  return Object.keys(language === 'bg' ? bg : en).sort();
}
