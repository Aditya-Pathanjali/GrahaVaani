import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { LoginForm } from '@/components/AuthForms';
import { safeNext } from '@/lib/safe-next';
import { loginWith } from '@/lib/server/login-mode';
import { getDict } from '@/lib/i18n/server';
import { currentUser } from '@/lib/server/session';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDict()).a.login.title };
}

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await currentUser()) redirect(safeNext(next));
  const { a } = await getDict();
  return (
    <section className="auth-page">
      <div className="auth-card">
        <h1>{a.login.title}</h1>
        <p className="lead">{a.login.lead}</p>
        <LoginForm next={next} mode={loginWith()} />
        <p className="auth-switch">{a.login.newHere} <Link href="/signup">{a.nav.signUp}</Link></p>
      </div>
    </section>
  );
}
