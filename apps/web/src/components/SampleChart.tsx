'use client';

import { SouthIndianChart, type Placement } from '@/components/SouthIndianChart';
import { useI18n } from '@/lib/i18n/client';
import { HOME } from '@/lib/i18n/ui-home';

/** A made-up birth (23 July 1999, 11:08 AM, Vijayawada) run through the engine once: rasi index to grahas. */
const LAGNA = 5;
const PLACED: Record<number, Placement[]> = {
  0: [{ graha: 'Guruvu' }, { graha: 'Shani' }],
  3: [{ graha: 'Ravi' }, { graha: 'Budhudu', vakram: true }, { graha: 'Rahuvu' }],
  4: [{ graha: 'Shukrudu' }],
  6: [{ graha: 'Kujudu' }],
  7: [{ graha: 'Chandrudu' }],
  9: [{ graha: 'Ketuvu' }],
};

export function SampleChart() {
  const { t, locale, name } = useI18n();
  return (
    <figure className="sample-chart">
      <SouthIndianChart title="D1" lagna={LAGNA} placements={PLACED}
        signName={locale === 'en' ? undefined : (n) => name('rasi', n)} lagnaLabel={t.chart.lagnam} />
      <figcaption>{HOME[locale].chart.sample}</figcaption>
    </figure>
  );
}
