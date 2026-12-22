import type { Metadata } from 'next';

import { PredictionsView } from '@/components/PredictionsView';
import { getDict } from '@/lib/i18n/server';
import { PREDICTIONS } from '@/lib/i18n/ui-predictions';
import { toArea } from '@/lib/predictions-types';

export async function generateMetadata(): Promise<Metadata> {
  return { title: PREDICTIONS[(await getDict()).locale].title };
}

export default async function Page({ searchParams }: { searchParams: Promise<{ area?: string | string[] }> }) {
  const p = PREDICTIONS[(await getDict()).locale];
  const area = toArea((await searchParams).area);
  return (
    <section>
      <h1>{p.title}</h1>
      <p className="lead">{p.lead}</p>
      <PredictionsView initialArea={area} />
    </section>
  );
}
