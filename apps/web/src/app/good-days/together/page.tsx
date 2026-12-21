import type { Metadata } from 'next';

import { GoodDaysTabs, GoodTogetherView } from '@/components/GoodTogetherView';
import { getDict } from '@/lib/i18n/server';
import { TOGETHER } from '@/lib/i18n/ui-together';

export async function generateMetadata(): Promise<Metadata> {
  return { title: TOGETHER[(await getDict()).locale].title };
}

export default async function Page() {
  const x = TOGETHER[(await getDict()).locale];
  return (
    <section>
      <h1>{x.title}</h1>
      <p className="lead">{x.lead}</p>
      <GoodDaysTabs current="many" />
      <GoodTogetherView />
    </section>
  );
}
