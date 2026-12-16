import type { Metadata } from 'next';

import { TodayView } from '@/components/TodayView';
import { getDict } from '@/lib/i18n/server';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDict()).t.pages.today.title };
}

export default async function Page() {
  const { t } = await getDict();
  return (
    <section>
      <h1>{t.pages.today.title}</h1>
      <p className="lead">{t.pages.today.lead}</p>
      <TodayView />
    </section>
  );
}
