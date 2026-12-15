import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { DEFAULT_LOCALE, messages } from '@/lib/i18n';
import { ROUTES } from '@/lib/routes';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'GrahaVaani', template: '%s · GrahaVaani' },
  description: messages('en').tagline,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const t = messages();
  return (
    <html lang={DEFAULT_LOCALE}>
      <body>
        <div className="shell">
          <header className="site">
            <Link href="/" className="brand">
              GrahaVaani <span lang="te">గ్రహవాణి</span>
            </Link>
            <nav aria-label="Main">
              {Object.values(ROUTES)
                .filter((r) => r.nav)
                .map((r) => (
                  <Link key={r.path} href={r.path}>
                    {r.title}
                  </Link>
                ))}
            </nav>
          </header>
          <main>{children}</main>
          <footer className="site">
            <p>{t.disclaimer}</p>
            <p>
              <Link href={ROUTES.terms.path}>Terms</Link> · <Link href={ROUTES.privacy.path}>Privacy</Link> ·
              Place data © GeoNames (CC BY 4.0)
            </p>
          </footer>
        </div>
      </body>
    </html>
  );
}
