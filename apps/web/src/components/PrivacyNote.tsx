'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { useI18n } from '@/lib/i18n/client';
import { PRIVACY_NOTE } from '@/lib/i18n/ui-privacy';

/** One reassuring line under a birth-details or sign-up form, with a link to the Privacy Policy. */
export function PrivacyLine({ kind = 'form' }: { kind?: 'form' | 'saved' | 'signup' }) {
  const { locale } = useI18n();
  const p = PRIVACY_NOTE[locale];
  return (
    <p className="hint privacy-line">
      <span aria-hidden="true">🔒 </span>{p[kind]} <Link href="/privacy">{p.policy}</Link>
    </p>
  );
}

const SEEN_KEY = 'gv-privacy-notice';

/** Shown once per browser, at the bottom of the screen, until the visitor presses OK. */
export function PrivacyBanner() {
  const { locale } = useI18n();
  const p = PRIVACY_NOTE[locale];
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      setShow(localStorage.getItem(SEEN_KEY) !== '1');
    } catch { /* storage off: show nothing rather than every time */ }
  }, []);

  if (!show) return null;
  function done() {
    setShow(false);
    try { localStorage.setItem(SEEN_KEY, '1'); } catch { /* ignore */ }
  }
  return (
    <div className="privacy-banner" role="region" aria-label={p.policy}>
      <p><span aria-hidden="true">🔒 </span>{p.banner} <Link href="/privacy" onClick={done}>{p.policy}</Link></p>
      <button type="button" className="cta" onClick={done}>{p.ok}</button>
    </div>
  );
}
