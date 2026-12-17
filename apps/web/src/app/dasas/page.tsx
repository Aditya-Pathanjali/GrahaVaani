import type { Metadata } from 'next';

import { DasasView } from '@/components/DasasView';
import { getDict } from '@/lib/i18n/server';
import { DASA } from '@/lib/i18n/ui-dasa';

export async function generateMetadata(): Promise<Metadata> {
  return { title: DASA[(await getDict()).locale].pageTitle };
}

export default async function Page() {
  const d = DASA[(await getDict()).locale];
  return (
    <section>
      <h1>{d.pageTitle}</h1>
      <p className="lead">{d.pageLead}</p>
      <DasasView />
    </section>
  );
}
