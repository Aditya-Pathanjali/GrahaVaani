import type { Metadata } from 'next';

import { ChartView } from '@/components/ChartView';
import { ROUTES } from '@/lib/routes';

export const metadata: Metadata = { title: ROUTES.chart.title };

export default function Page() {
  return <ChartView />;
}
