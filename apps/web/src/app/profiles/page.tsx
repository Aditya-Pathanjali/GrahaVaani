import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { ProfilesManager } from '@/components/ProfilesManager';
import { getDict } from '@/lib/i18n/server';
import { currentUser } from '@/lib/server/session';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDict()).a.profiles.title };
}

export default async function Page({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  if (!(await currentUser())) redirect('/login?next=/profiles');
  const { a } = await getDict();
  const { welcome } = await searchParams;
  return (
    <section>
      <h1>{a.profiles.title}</h1>
      <p className="lead">{a.profiles.lead}</p>
      <ProfilesManager welcome={welcome === '1'} />
    </section>
  );
}
