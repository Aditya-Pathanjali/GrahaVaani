import type { Metadata } from 'next';

import { MatchForm } from '@/components/MatchForm';
import { ROUTES } from '@/lib/routes';

export const metadata: Metadata = { title: ROUTES.compatibility.title };

export default function Page() {
  return (
    <section>
      <h1>
        Porutham <span lang="te">పొరుత్తం</span>
      </h1>
      <p className="lead">
        Marriage matching for two people: all 8 kootas (36 gunas) with Andhra tables and parihara, the South Indian
        poruthams (Rajju, Vedha, Mahendra, Stree Deergha) and Kuja dosham samyam.
      </p>
      <MatchForm />
    </section>
  );
}
