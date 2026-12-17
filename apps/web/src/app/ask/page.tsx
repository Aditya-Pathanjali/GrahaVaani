import type { Metadata } from 'next';

import { AskView } from '@/components/AskView';
import { getDict } from '@/lib/i18n/server';
import { ASK } from '@/lib/i18n/ui-ask';

export async function generateMetadata(): Promise<Metadata> {
  return { title: ASK[(await getDict()).locale].title };
}

export default async function Page() {
  const q = ASK[(await getDict()).locale];
  return (
    <section>
      <h1>{q.title}</h1>
      <p className="lead">{q.lead}</p>
      <AskView />
    </section>
  );
}
