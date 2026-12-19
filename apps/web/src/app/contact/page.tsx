import type { Metadata } from 'next';

import { ContactView } from '@/components/ContactView';
import { ROUTES } from '@/lib/routes';
import { contactOpen } from '@/lib/server/contact';

export const metadata: Metadata = { title: ROUTES.contact.title };
export const dynamic = 'force-dynamic';

export default function Page() {
  return <ContactView open={contactOpen()} />;
}
