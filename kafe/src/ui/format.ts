import { translate } from '../i18n';
import type { Language } from '../storage/settings';

export function localeOf(language: Language): string {
  return language === 'bg' ? 'bg-BG' : 'en-GB';
}

export function formatNumber(value: number, language: Language, digits = 1): string {
  return new Intl.NumberFormat(localeOf(language), {
    maximumFractionDigits: digits,
    minimumFractionDigits: Number.isInteger(value) ? 0 : Math.min(digits, 1),
  }).format(value);
}

export function formatDial(value: number, language: Language): string {
  return new Intl.NumberFormat(localeOf(language), {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatRatio(dose: number, yieldGrams: number, language: Language): string {
  const ratio = yieldGrams / dose;
  const text = new Intl.NumberFormat(localeOf(language), {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format(ratio);
  return `1:${text}`;
}

export function formatFlow(flow: number, language: Language): string {
  const text = new Intl.NumberFormat(localeOf(language), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(flow);
  return `${text} ${translate(language, 'unit.g')}/${translate(language, 'unit.s')}`;
}

export function formatDate(iso: string, language: Language): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(localeOf(language), { dateStyle: 'medium' }).format(date);
}
