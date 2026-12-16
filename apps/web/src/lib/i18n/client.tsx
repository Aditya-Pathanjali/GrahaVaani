'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';

import { GRAHA_INFO, RASI_INFO } from '@/lib/glossary';

import { dict, INTL_TAG, type Dict, type Locale } from './index';
import { localName, type NameKind } from './names';
import { ACCT, type AcctDict } from './ui-account';

type I18n = {
  locale: Locale;
  t: Dict;
  /** Sign-in, profile and account text (decision D18). */
  a: AcctDict;
  /** An engine term (tithi, nakshatra, rasi, ...) in the chosen script. */
  name: (kind: NameKind, engineName: string) => string;
  /** Rasi for running text: "Vruschikam (Scorpio)" in English, the local name otherwise. */
  rasi: (engineName: string) => string;
  /** Graha for running text: "Shani (Saturn)" in English, the local name otherwise. */
  graha: (engineName: string) => string;
  /** "Wednesday, 16 December 2026" in the chosen language. */
  longDate: (isoDate: string) => string;
};

const Ctx = createContext<I18n | null>(null);

export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const value = useMemo<I18n>(() => {
    const name = (kind: NameKind, n: string) => localName(locale, kind, n);
    return {
      locale,
      t: dict(locale),
      a: ACCT[locale],
      name,
      rasi: (n) => (locale === 'en' && RASI_INFO[n] ? `${n} (${RASI_INFO[n].en})` : name('rasi', n)),
      graha: (n) => (locale === 'en' && GRAHA_INFO[n] ? `${n} (${GRAHA_INFO[n].en})` : name('graha', n)),
      longDate: (iso) =>
        new Date(`${iso}T00:00:00Z`).toLocaleDateString(INTL_TAG[locale], {
          weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
        }),
    };
  }, [locale]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n(): I18n {
  const v = useContext(Ctx);
  if (!v) throw new Error('useI18n outside I18nProvider');
  return v;
}
