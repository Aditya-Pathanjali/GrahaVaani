import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { AccountMenu } from '@/components/AccountMenu';
import { LanguagePicker } from '@/components/LanguagePicker';
import { Logo } from '@/components/Logo';
import { NavLinks } from '@/components/NavLinks';
import { SiteFooter } from '@/components/SiteFooter';
import { AccountProvider } from '@/lib/account-client';
import { dict } from '@/lib/i18n';
import { I18nProvider } from '@/lib/i18n/client';
import { getDict } from '@/lib/i18n/server';
import type { Profile } from '@/lib/profile-types';
import { listProfiles } from '@/lib/server/profiles';
import { getSettings } from '@/lib/server/settings';
import { SettingsProvider } from '@/lib/settings-client';
import { currentUser } from '@/lib/server/session';
import { fontVars } from './fonts';
import { PrivacyBanner } from '@/components/PrivacyNote';
import './globals.css';
import './home.css';

export const metadata: Metadata = {
  title: { default: 'Astromihira', template: '%s · Astromihira' },
  description: dict('en').brandTagline,
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { locale } = await getDict();
  const user = await currentUser();
  const profiles: Profile[] = user ? await listProfiles(user.id) : [];
  // Settings are display-only: if they cannot be read (e.g. migration 003 not run yet), use the defaults.
  const saved = user ? await getSettings(user.id).catch(() => null) : null;
  return (
    <html lang={locale} className={fontVars} data-text-size={saved?.textSize ?? 'normal'}>
      <body>
        <I18nProvider locale={locale}>
        <AccountProvider me={user ? { login: user.login } : null} profiles={profiles}>
        <SettingsProvider signedIn={!!user} saved={saved}>
          <div className="shell">
            <header className="site">
              <div className="wrap">
                <div className="site-top">
                  <Link href="/" className="brand"><Logo locale={locale} /></Link>
                  <div className="site-tools">
                    <LanguagePicker />
                    <AccountMenu />
                  </div>
                </div>
                <NavLinks />
              </div>
            </header>
            <main>{children}</main>
            <SiteFooter signedIn={!!user} />
            <PrivacyBanner />
          </div>
        </SettingsProvider>
        </AccountProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
