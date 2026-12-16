import type { Metadata } from 'next';

import { MatchForm } from '@/components/MatchForm';
import { getDict } from '@/lib/i18n/server';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDict()).t.pages.compatibility.title };
}

export default async function Page() {
  const { t } = await getDict();
  return (
    <section>
      <h1>{t.pages.compatibility.title}</h1>
      <p className="lead">{t.pages.compatibility.lead}</p>
      <MatchForm />
    </section>
  );
}
