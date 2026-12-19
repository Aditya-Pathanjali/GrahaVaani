import Link from 'next/link';
import type { ReactNode } from 'react';

import type { Dict, Locale } from '@/lib/i18n';
import { HOME } from '@/lib/i18n/ui-home';
import { ROUTES } from '@/lib/routes';

const CARDS = ['today', 'chart', 'panchangam', 'goodDays', 'compatibility', 'ask'] as const;

/** Line icons on a 24 grid, drawn for this site. */
const ICONS: Record<(typeof CARDS)[number], ReactNode> = {
  today: <><circle cx="12" cy="12" r="4" /><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" /></>,
  chart: <path d="M4 4h16v16H4zM8 4v16M16 4v16M4 8h16M4 16h16M12 4v4M12 16v4M4 12h4M16 12h4" />,
  panchangam: <><path d="M4 6h16v14H4zM4 10.5h16M8 3.5V7M16 3.5V7" /><path d="M14.5 17.3a2.6 2.6 0 1 1 0-4.1 2.1 2.1 0 1 0 0 4.1z" /></>,
  goodDays: <path d="M4 6h16v14H4zM4 10.5h16M8 3.5V7M16 3.5V7M9 15.3l2.1 2.1 4-4.2" />,
  compatibility: <><circle cx="9" cy="13" r="5.5" /><circle cx="15" cy="13" r="5.5" /><path d="M9 7.5 7.6 5.4 9 3.5l1.4 1.9z" /></>,
  ask: <path d="M4 5h16v11h-8.5L7 20v-4H4zM8 9h8M8 12h5" />,
};

/** The six readings, as cards. Used on both home pages (signed in or not). */
export function ReadingCards({ locale, t }: { locale: Locale; t: Dict }) {
  return (
    <nav className="readings" aria-label={HOME[locale].readings}>
      {CARDS.map((k) => (
        <Link key={k} href={ROUTES[k].path}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[k]}</svg>
          <b>{t.nav[k]}</b>
          <span>{HOME[locale].cards[k]}</span>
        </Link>
      ))}
    </nav>
  );
}
