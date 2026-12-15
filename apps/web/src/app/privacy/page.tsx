import type { Metadata } from 'next';

import { PhasePlaceholder } from '@/components/PhasePlaceholder';
import { ROUTES } from '@/lib/routes';

export const metadata: Metadata = { title: ROUTES.privacy.title };

export default function Page() {
  return <PhasePlaceholder route="privacy" />;
}
