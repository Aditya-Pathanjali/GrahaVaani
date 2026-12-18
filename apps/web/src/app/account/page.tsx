import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { AccountSettings } from '@/components/AccountSettings';
import { getDict } from '@/lib/i18n/server';
import { currentUser } from '@/lib/server/session';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDict()).a.account.title };
}

export default async function Page() {
  const user = await currentUser();
  if (!user) redirect('/login?next=/account');
  const { a } = await getDict();
  return (
    <section>
      <h1>{a.account.title}</h1>
      <p className="lead">{a.account.lead}</p>
      <AccountSettings login={user.login} />
    </section>
  );
}
