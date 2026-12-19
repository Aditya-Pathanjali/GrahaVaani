import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { AccountMenu } from '@/components/AccountMenu';
import { LanguagePicker } from '@/components/LanguagePicker';
import { NavLinks } from '@/components/NavLinks';
import { AccountProvider } from '@/lib/account-client';
import { dict } from '@/lib/i18n';
import { CONTACT } from '@/lib/i18n/ui-contact';
import { I18nProvider } from '@/lib/i18n/client';
import { getDict } from '@/lib/i18n/server';
import type { Profile } from '@/lib/profile-types';
import { ROUTES } from '@/lib/routes';
import { listProfiles } from '@/lib/server/profiles';
import { getSettings } from '@/lib/server/settings';
import { SettingsProvider } from '@/lib/settings-client';
import { currentUser } from '@/lib/server/session';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'GrahaVaani', template: '%s · GrahaVaani' },
  description: dict('en').brandTagline,
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { locale, t } = await getDict();
  const user = await currentUser();
  const profiles: Profile[] = user ? await listProfiles(user.id) : [];
  // Settings are display-only: if they cannot be read (e.g. migration 003 not run yet), use the defaults.
  const saved = user ? await getSettings(user.id).catch(() => null) : null;
  return (
    <html lang={locale} data-text-size={saved?.textSize ?? 'normal'}>
      <body>
        <I18nProvider locale={locale}>
        <AccountProvider me={user ? { login: user.login } : null} profiles={profiles}>
        <SettingsProvider signedIn={!!user} saved={saved}>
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
              <NavLinks />
            </header>
            <main>{children}</main>
            <footer className="site">
              <p>{t.disclaimer}</p>
              <p>
                <Link href={ROUTES.terms.path}>{t.terms}</Link> · <Link href={ROUTES.privacy.path}>{t.privacy}</Link> ·
                {' '}<Link href={ROUTES.contact.path}>{CONTACT[locale].link}</Link> ·
                Place data © GeoNames (CC BY 4.0)
              </p>
            </footer>
          </div>
        </SettingsProvider>
        </AccountProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
