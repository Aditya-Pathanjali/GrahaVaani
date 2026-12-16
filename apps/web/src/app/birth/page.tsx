import type { Metadata } from 'next';

import { BirthForm } from '@/components/BirthForm';
import { ROUTES } from '@/lib/routes';

export const metadata: Metadata = { title: ROUTES.birth.title };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = (await searchParams).next === 'today' ? 'today' : 'chart';
  return (
    <section>
      <h1>
        Janma Vivaralu <span lang="te">జన్మ వివరాలు</span>
      </h1>
      <p className="lead">Enter the birth date, exact time and place to see the full Andhra Parashari chart.</p>
      <BirthForm next={next} />
    </section>
  );
}
