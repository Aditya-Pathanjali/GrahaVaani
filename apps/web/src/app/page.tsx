import Link from 'next/link';

import { messages } from '@/lib/i18n';
import { ROUTES } from '@/lib/routes';

export default function LandingPage() {
  const t = messages();
  return (
    <section className="landing">
      <h1>
        GrahaVaani <span lang="te">గ్రహవాణి</span>
      </h1>
      <p className="lead">{t.tagline}</p>
      <ul className="plain features">
        <li>South Indian chakram: Rasi (D1), Navamsa (D9) and Dasamsa (D10)</li>
        <li>Every graha with rasi, degree, nakshatram, bhavam and dignity</li>
        <li>Vimshottari dasa with the current maha, antar and pratyantara dates</li>
        <li>Today&apos;s Shani, Guruvu, Rahuvu and Ketuvu transits, Elinati Shani status</li>
        <li>Yoga conditions and Kuja dosham check</li>
      </ul>
      <Link className="cta" href={ROUTES.birth.path}>
        {t.start}
      </Link>
      <p>
        See <Link href={ROUTES.today.path}>how today looks for you</Link>, <Link href={ROUTES.panchangam.path}>today&apos;s Panchangam</Link> for your city, or check a{' '}
        <Link href={ROUTES.compatibility.path}>marriage match (porutham)</Link>.
      </p>
      <p className="hint">Lahiri ayanamsa · whole-sign houses · Andhra Parashari method</p>
    </section>
  );
}
