'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useI18n } from '@/lib/i18n/client';
import { NAV, ROUTES } from '@/lib/routes';

/** Header menu; the page being viewed is marked with aria-current. /birth counts as the chart page. */
export function NavLinks() {
  const { t } = useI18n();
  const path = usePathname();
  return (
    <nav aria-label="Main" className="main-nav">
      {NAV.map((k) => {
        const here = path === ROUTES[k].path || (k === 'chart' && path === ROUTES.birth.path);
        return (
          <Link key={k} href={ROUTES[k].path} aria-current={here ? 'page' : undefined}>
            {t.nav[k]}
          </Link>
        );
      })}
    </nav>
  );
}
