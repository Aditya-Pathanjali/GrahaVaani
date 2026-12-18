import type { Metadata } from 'next';

import { ForgotForm } from '@/components/AuthForms';
import { EmailOff } from '@/components/EmailOff';
import { getDict } from '@/lib/i18n/server';
import { LOGIN } from '@/lib/i18n/ui-login';
import { loginWith } from '@/lib/server/login-mode';
import { accountsOpen, CLOSED_MESSAGE } from '@/lib/server/mail';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDict()).a.forgot.title };
}

export default async function Page() {
  if (loginWith() === 'username') return <EmailOff />;
  const { a, locale } = await getDict();
  return (
    <section className="auth-page">
      <div className="auth-card">
        <h1>{a.forgot.title}</h1>
        <p className="lead">{LOGIN[locale].forgotLead}</p>
        {accountsOpen() ? <ForgotForm /> : <p className="notice" lang="en">{CLOSED_MESSAGE}</p>}
      </div>
    </section>
  );
}
