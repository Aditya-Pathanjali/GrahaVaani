/**
 * Site languages (decision D17, replacing D3 for the page chrome). The picker in the
 * header stores the choice in a cookie so server and client render the same language.
 * Headings, labels and panchangam names are translated; longer explanations stay English.
 */
import { UI, type Dict } from './ui';

export const LOCALES = ['en', 'hi', 'te', 'kn', 'ta'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_COOKIE = 'gv_lang';

/** Each language named in its own script, for the picker. */
export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'English',
  hi: 'हिन्दी',
  te: 'తెలుగు',
  kn: 'ಕನ್ನಡ',
  ta: 'தமிழ்',
};

/** BCP 47 tags for Intl date formatting. */
export const INTL_TAG: Record<Locale, string> = { en: 'en-IN', hi: 'hi-IN', te: 'te-IN', kn: 'kn-IN', ta: 'ta-IN' };

export function toLocale(v: string | undefined | null): Locale {
  return (LOCALES as readonly string[]).includes(v ?? '') ? (v as Locale) : DEFAULT_LOCALE;
}

export function dict(locale: Locale): Dict {
  return UI[locale];
}

export type { Dict };
