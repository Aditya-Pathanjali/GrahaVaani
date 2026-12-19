'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';

import { postJson, useAccount } from '@/lib/account-client';
import { useI18n } from '@/lib/i18n/client';
import { SET } from '@/lib/i18n/ui-settings';

/** Header corner: sign-in links when signed out, otherwise a menu with profiles, account and sign-out. */
export function AccountMenu() {
  const { a, locale } = useI18n();
  const { me, profiles } = useAccount();
  const router = useRouter();
  const pathname = usePathname();
  const ref = useRef<HTMLDetailsElement>(null);

  // close the menu after navigating
  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [pathname]);

  if (!me) {
    const next = pathname && !['/login', '/signup', '/'].includes(pathname) ? `?next=${encodeURIComponent(pathname)}` : '';
    return (
      <div className="account-links">
        <Link href="/settings" aria-label={SET[locale].nav} title={SET[locale].nav} className="gear">
          <svg viewBox="0 0 24 24" className="line-icon" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="2.6" /><circle cx="8" cy="17" r="2.6" /></svg>
        </Link>
        <Link href={`/login${next}`}>{a.nav.signIn}</Link>
        <Link href="/signup" className="pill primary">{a.nav.signUp}</Link>
      </div>
    );
  }

  async function signOut() {
    await postJson('/api/auth/logout', {});
    router.replace('/');
    router.refresh();
  }

  // The account owner (the default profile), not whichever family member is being viewed.
  const owner = profiles.find((p) => p.isDefault)?.name ?? me.login;
  const initial = owner.trim().charAt(0).toUpperCase();
  return (
    <details className="account-menu" ref={ref}>
      <summary aria-label={a.nav.account}>
        <span className="avatar small" aria-hidden="true">{initial}</span>
        <span className="account-name">{owner}</span>
      </summary>
      <div className="menu" role="menu">
        <p className="muted small menu-email">{me.login}</p>
        <Link role="menuitem" href="/profiles">{a.nav.myProfiles}</Link>
        <Link role="menuitem" href="/settings">{SET[locale].nav}</Link>
        <Link role="menuitem" href="/account">{a.nav.account}</Link>
        <button role="menuitem" type="button" onClick={signOut}>{a.nav.signOut}</button>
      </div>
    </details>
  );
}
