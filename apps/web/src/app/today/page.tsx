import type { Metadata } from 'next';

import { TodayView } from '@/components/TodayView';
import { ROUTES } from '@/lib/routes';

export const metadata: Metadata = { title: ROUTES.today.title };

export default function Page() {
  return (
    <section>
      <h1>
        Ee Roju Meeku <span lang="te">ఈ రోజు మీకు</span>
      </h1>
      <p className="lead">
        Today for you: how the day&apos;s Moon sits with your birth star and Moon sign (Tarabalam and Chandrabalam),
        your current dasa, and the times to avoid in your city.
      </p>
      <TodayView />
    </section>
  );
}
