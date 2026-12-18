import type { Metadata } from 'next';

import { SettingsForm } from '@/components/SettingsForm';
import { getLocale } from '@/lib/i18n/server';
import { SET } from '@/lib/i18n/ui-settings';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return { title: SET[await getLocale()].title };
}

/** Settings (decision D27): open to everyone; saved to the account when signed in. */
export default async function Page() {
  const s = SET[await getLocale()];
  return (
    <section>
      <h1>{s.title}</h1>
      <p className="lead">{s.lead}</p>
      <SettingsForm />
    </section>
  );
}
