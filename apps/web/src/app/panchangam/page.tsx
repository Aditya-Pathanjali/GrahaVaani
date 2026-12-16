import type { Metadata } from 'next';

import { PanchangView } from '@/components/PanchangView';
import { ROUTES } from '@/lib/routes';

export const metadata: Metadata = { title: ROUTES.panchangam.title };

export default function Page() {
  return (
    <section>
      <h1>
        Panchangam <span lang="te">పంచాంగం</span>
      </h1>
      <p className="lead">
        Tithi, vaaram, nakshatram, yogam and karanam for any day and city, with Rahu kalam, Yamagandam,
        Durmuhurtam, Varjyam and the good times of the day.
      </p>
      <PanchangView />
    </section>
  );
}
