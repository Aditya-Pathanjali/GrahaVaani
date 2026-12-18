import type { Metadata } from 'next';

import { VerifyButton } from '@/components/AuthForms';
import { EmailOff } from '@/components/EmailOff';
import { getDict } from '@/lib/i18n/server';
import { loginWith } from '@/lib/server/login-mode';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDict()).a.verify.title, referrer: 'no-referrer' };
}

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  if (loginWith() === 'username') return <EmailOff />;
  const { token } = await searchParams;
  const { a } = await getDict();
  const valid = token && token.length >= 20 && token.length <= 100;
  return (
    <section className="auth-page">
      <div className="auth-card center">
        <p className="auth-icon" aria-hidden="true">✉️</p>
        <h1>{a.verify.title}</h1>
        {valid ? (
          <>
            <p className="lead">{a.verify.lead}</p>
            <VerifyButton token={token} />
          </>
        ) : (
          <p className="error">{a.verify.missing}</p>
        )}
      </div>
    </section>
  );
}
