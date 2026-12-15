import type { Metadata } from 'next';

import { PhasePlaceholder } from '@/components/PhasePlaceholder';
import { ROUTES } from '@/lib/routes';

export const metadata: Metadata = { title: ROUTES.rectify.title };

export default function Page() {
  return <PhasePlaceholder route="rectify" />;
}
