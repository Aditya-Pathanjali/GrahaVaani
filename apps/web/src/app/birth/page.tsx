import type { Metadata } from 'next';

import { BirthForm } from '@/components/BirthForm';
import { SampleChart } from '@/components/SampleChart';
import { getDict } from '@/lib/i18n/server';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDict()).t.pages.birth.title };
}

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = (await searchParams).next === 'today' ? 'today' : 'chart';
  const { t } = await getDict();
  return (
    <section className="form-beside">
      <div>
        <h1>{t.pages.birth.title}</h1>
        <p className="lead">{t.pages.birth.lead}</p>
        <BirthForm next={next} withPredictions={next === 'chart'} />
      </div>
      <SampleChart />
    </section>
  );
}
