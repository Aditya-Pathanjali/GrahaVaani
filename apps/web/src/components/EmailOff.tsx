import Link from 'next/link';

import { getDict } from '@/lib/i18n/server';
import { LOGIN } from '@/lib/i18n/ui-login';

/** Shown on the email-link pages (forgot, reset, confirm) while people sign in with a username (D25). */
export async function EmailOff() {
  const { locale, a } = await getDict();
  return (
    <section className="auth-page">
      <div className="auth-card center">
        <p className="notice">{LOGIN[locale].emailOff}</p>
        <p className="auth-switch"><Link href="/login">{a.login.title}</Link></p>
      </div>
    </section>
  );
}
