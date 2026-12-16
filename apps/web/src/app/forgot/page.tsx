import type { Metadata } from 'next';

import { ForgotForm } from '@/components/AuthForms';
import { getDict } from '@/lib/i18n/server';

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
        <ForgotForm />
      </div>
    </section>
  );
}
