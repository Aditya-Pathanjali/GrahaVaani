'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

import { LOCALE_COOKIE, LOCALE_LABELS, LOCALES, type Locale } from '@/lib/i18n';
import { useI18n } from '@/lib/i18n/client';

/** Header language menu; the choice is kept for a year in a cookie (no personal data). */
export function LanguagePicker() {
  const { locale, t } = useI18n();
  const router = useRouter();
  const [pending, start] = useTransition();

  function choose(next: Locale) {
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    start(() => router.refresh());
  }

  return (
    <label className="lang-picker">
      <span className="sr-only">{t.language}</span>
      <span aria-hidden="true">🌐</span>
      <select value={locale} disabled={pending} onChange={(e) => choose(e.target.value as Locale)}>
        {LOCALES.map((l) => (
          <option key={l} value={l} lang={l}>{LOCALE_LABELS[l]}</option>
        ))}
      </select>
    </label>
  );
}
