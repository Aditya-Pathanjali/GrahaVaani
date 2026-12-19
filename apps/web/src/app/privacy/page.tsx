import type { Metadata } from 'next';

import { LegalPage } from '@/components/LegalPage';
import { ROUTES } from '@/lib/routes';

export const metadata: Metadata = { title: ROUTES.privacy.title };

export default function Page() {
  return <LegalPage doc="privacy" />;
}
