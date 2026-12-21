import type { Metadata } from 'next';

import { GoodDaysView } from '@/components/GoodDaysView';
import { GoodDaysTabs } from '@/components/GoodTogetherView';
import { getDict } from '@/lib/i18n/server';
import { GOOD } from '@/lib/i18n/ui-good';

export async function generateMetadata(): Promise<Metadata> {
  return { title: GOOD[(await getDict()).locale].title };
}

export default async function Page() {
  const g = GOOD[(await getDict()).locale];
  return (
    <section>
      <h1>{g.title}</h1>
      <p className="lead">{g.subtitle}. {g.lead}</p>
      <GoodDaysTabs current="one" />
      <GoodDaysView />
    </section>
  );
}
