import type { Metadata } from 'next';

import { PhasePlaceholder } from '@/components/PhasePlaceholder';
import { ROUTES } from '@/lib/routes';

export const metadata: Metadata = { title: ROUTES.chart.title };

export default function Page() {
  return <PhasePlaceholder route="chart" />;
}
