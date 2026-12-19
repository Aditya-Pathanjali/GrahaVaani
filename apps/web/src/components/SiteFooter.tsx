import Link from 'next/link';

import { Logo } from '@/components/Logo';
import { getDict } from '@/lib/i18n/server';
import { CONTACT } from '@/lib/i18n/ui-contact';
import { HOME } from '@/lib/i18n/ui-home';
import { SET } from '@/lib/i18n/ui-settings';
import { NAV, ROUTES } from '@/lib/routes';

/** Site footer. */
export async function SiteFooter({ signedIn }: { signedIn: boolean }) {
  const { locale, t, a } = await getDict();
  const f = HOME[locale].footer;
  return (
    <footer className="site">
      <div className="wrap">
        <div className="foot-brand">
          <p className="foot-name"><Logo locale={locale} /></p>
          <p>{t.disclaimer}</p>
        </div>
        <nav aria-labelledby="foot-readings" className="foot-readings">
          <h2 id="foot-readings">{f.readings}</h2>
          <ul>{NAV.map((k) => <li key={k}><Link href={ROUTES[k].path}>{t.nav[k]}</Link></li>)}</ul>
        </nav>
        <nav aria-labelledby="foot-account">
          <h2 id="foot-account">{f.account}</h2>
          <ul>
            {signedIn ? (
              <>
                <li><Link href={ROUTES.profiles.path}>{a.nav.myProfiles}</Link></li>
                <li><Link href={ROUTES.account.path}>{a.nav.account}</Link></li>
              </>
            ) : (
              <>
                <li><Link href="/signup">{a.nav.signUp}</Link></li>
                <li><Link href="/login">{a.nav.signIn}</Link></li>
              </>
            )}
            <li><Link href={ROUTES.settings.path}>{SET[locale].nav}</Link></li>
          </ul>
        </nav>
        <nav aria-labelledby="foot-legal">
          <h2 id="foot-legal">{f.legal}</h2>
          <ul>
            <li><Link href={ROUTES.terms.path}>{t.terms}</Link></li>
            <li><Link href={ROUTES.privacy.path}>{t.privacy}</Link></li>
          </ul>
        </nav>
        <nav aria-labelledby="foot-contact">
          <h2 id="foot-contact">{f.contact}</h2>
          <ul><li><Link href={ROUTES.contact.path}>{CONTACT[locale].title}</Link></li></ul>
        </nav>
        <p className="foot-credit">Place data © GeoNames (CC BY 4.0)</p>
      </div>
    </footer>
  );
}
