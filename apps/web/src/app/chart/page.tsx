import type { Metadata } from 'next';

import { ChartView } from '@/components/ChartView';
import { getDict } from '@/lib/i18n/server';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDict()).t.pages.chart.title };
}

export default function Page() {
  return <ChartView />;
}
