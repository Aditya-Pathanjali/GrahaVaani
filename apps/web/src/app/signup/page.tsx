import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { SignupForm } from '@/components/AuthForms';
import { getDict } from '@/lib/i18n/server';
import { loginWith } from '@/lib/server/login-mode';
import { accountsOpen, CLOSED_MESSAGE, devMailEnabled } from '@/lib/server/mail';
import { currentUser } from '@/lib/server/session';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDict()).a.nav.signUp };
}

export default async function Page() {
  if (await currentUser()) redirect('/profiles');
  const { a } = await getDict();
  const mode = loginWith();
  return (
    <section className="auth-page two">
      <div className="auth-card">
        <h1>{a.signup.title}</h1>
        <p className="lead">{a.signup.lead}</p>
        {mode === 'username' || accountsOpen()
          ? <SignupForm devInbox={devMailEnabled()} mode={mode} />
          : <p className="notice" lang="en">{CLOSED_MESSAGE}</p>}
        <p className="auth-switch">{a.signup.haveAccount} <Link href="/login">{a.nav.signIn}</Link></p>
      </div>
      <aside className="auth-benefits" aria-label="Why create an account">
        <ul>
          {a.signup.benefits.map((b) => <li key={b}>{b}</li>)}
        </ul>
      </aside>
    </section>
  );
}
