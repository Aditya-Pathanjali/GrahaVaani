import type { Metadata } from 'next';

import { LegalPage } from '@/components/LegalPage';
import { ROUTES } from '@/lib/routes';

export const metadata: Metadata = { title: ROUTES.terms.title };

export default function Page() {
  return <LegalPage doc="terms" />;
}
