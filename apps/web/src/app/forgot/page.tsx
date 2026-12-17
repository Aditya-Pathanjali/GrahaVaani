import type { Metadata } from 'next';

import { ForgotForm } from '@/components/AuthForms';
import { getDict } from '@/lib/i18n/server';
import { accountsOpen, CLOSED_MESSAGE } from '@/lib/server/mail';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDict()).a.forgot.title };
}

export default async function Page() {
  const { a } = await getDict();
  return (
    <section className="auth-page">
      <div className="auth-card">
        <h1>{a.forgot.title}</h1>
        <p className="lead">{a.forgot.lead}</p>
        {accountsOpen() ? <ForgotForm /> : <p className="notice" lang="en">{CLOSED_MESSAGE}</p>}
      </div>
    </section>
  );
}
