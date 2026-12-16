import type { Metadata } from 'next';

import { PanchangView } from '@/components/PanchangView';
import { getDict } from '@/lib/i18n/server';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDict()).t.pages.panchangam.title };
}

export default async function Page() {
  const { t } = await getDict();
  return (
    <section>
      <h1>{t.pages.panchangam.title}</h1>
      <p className="lead">{t.pages.panchangam.lead}</p>
      <PanchangView />
    </section>
  );
}
