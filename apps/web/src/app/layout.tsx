import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { AccountMenu } from '@/components/AccountMenu';
import { LanguagePicker } from '@/components/LanguagePicker';
import { AccountProvider } from '@/lib/account-client';
import { dict } from '@/lib/i18n';
import { I18nProvider } from '@/lib/i18n/client';
import { getDict } from '@/lib/i18n/server';
import type { Profile } from '@/lib/profile-types';
import { NAV, ROUTES } from '@/lib/routes';
import { listProfiles } from '@/lib/server/profiles';
import { currentUser } from '@/lib/server/session';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'GrahaVaani', template: '%s · GrahaVaani' },
  description: dict('en').brandTagline,
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { locale, t } = await getDict();
  const user = await currentUser();
  const profiles: Profile[] = user ? listProfiles(user.id) : [];
  return (
    <html lang={locale}>
      <body>
        <I18nProvider locale={locale}>
        <AccountProvider me={user ? { email: user.email } : null} profiles={profiles}>
          <div className="shell">
            <header className="site">
              <div className="site-top">
                <Link href="/" className="brand">
                  GrahaVaani <span lang="te">గ్రహవాణి</span>
                </Link>
                <div className="site-tools">
                  <LanguagePicker />
                  <AccountMenu />
                </div>
              </div>
              <nav aria-label="Main">
                {NAV.map((k) => (
                  <Link key={k} href={ROUTES[k].path}>
                    {t.nav[k]}
                  </Link>
                ))}
              </nav>
            </header>
            <main>{children}</main>
            <footer className="site">
              <p>{t.disclaimer}</p>
              <p>
                <Link href={ROUTES.terms.path}>{t.terms}</Link> · <Link href={ROUTES.privacy.path}>{t.privacy}</Link> ·
                Place data © GeoNames (CC BY 4.0)
              </p>
            </footer>
          </div>
        </AccountProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
