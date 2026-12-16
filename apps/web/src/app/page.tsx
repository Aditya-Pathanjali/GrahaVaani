import Link from 'next/link';

import { HomeHello } from '@/components/HomeHello';
import { getDict } from '@/lib/i18n/server';
import { ROUTES } from '@/lib/routes';
import { currentUser } from '@/lib/server/session';

export default async function LandingPage({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const { t, a } = await getDict();
  if (await currentUser()) return <HomeHello />;
  const { deleted } = await searchParams;
  return (
    <section className="landing">
      {deleted === '1' && <p className="success" role="status">Your account and all saved profiles have been deleted.</p>}
      <h1>
        GrahaVaani <span lang="te">గ్రహవాణి</span>
      </h1>
      <p className="lead">{t.brandTagline}</p>
      <ul className="plain features">
        {t.landing.features.map((f) => <li key={f}>{f}</li>)}
      </ul>
      <div className="button-row">
        <Link className="cta" href={ROUTES.chart.path}>
          {t.landing.start}
        </Link>
        <Link className="cta ghost" href="/signup">{a.nav.signUp}</Link>
      </div>
      <p className="hint">{a.signup.lead}</p>
      <h2>{t.landing.also}</h2>
      <ul className="plain">
        <li><Link href={ROUTES.today.path}>{t.landing.seeToday}</Link></li>
        <li><Link href={ROUTES.panchangam.path}>{t.landing.seePanchang}</Link></li>
        <li><Link href={ROUTES.compatibility.path}>{t.landing.seeMatch}</Link></li>
      </ul>
      <p className="hint">Lahiri ayanamsa · whole-sign houses · Andhra Parashari method</p>
    </section>
  );
}
