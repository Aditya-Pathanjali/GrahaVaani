import type { Metadata } from 'next';
import Link from 'next/link';

import { ResetForm } from '@/components/AuthForms';
import { EmailOff } from '@/components/EmailOff';
import { getDict } from '@/lib/i18n/server';
import { loginWith } from '@/lib/server/login-mode';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDict()).a.reset.title, referrer: 'no-referrer' };
}

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  if (loginWith() === 'username') return <EmailOff />;
  const { token } = await searchParams;
  const { a } = await getDict();
  return (
    <section className="auth-page">
      <div className="auth-card">
        <h1>{a.reset.title}</h1>
        {token && token.length >= 20 && token.length <= 100 ? (
          <ResetForm token={token} />
        ) : (
          <>
            <p className="error">{a.verify.missing}</p>
            <Link href="/forgot">{a.forgot.button}</Link>
          </>
        )}
      </div>
    </section>
  );
}
