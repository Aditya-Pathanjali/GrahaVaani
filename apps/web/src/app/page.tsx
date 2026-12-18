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
      <div className="hero">
        <div className="hero-text">
          <h1>
            GrahaVaani <span lang="te">గ్రహవాణి</span>
          </h1>
          <p className="lead">{t.brandTagline}</p>
          <div className="button-row">
            <Link className="cta" href={ROUTES.chart.path}>
              {t.landing.start}
            </Link>
            <Link className="cta ghost" href="/signup">{a.nav.signUp}</Link>
          </div>
          <p className="hint">{a.signup.lead}</p>
        </div>
        <ul className="plain features hero-card">
          {t.landing.features.map((f) => <li key={f}>{f}</li>)}
        </ul>
      </div>
      <h2>{t.landing.also}</h2>
      <nav className="quick" aria-label="Pages">
        <Link href={ROUTES.today.path}><b>{t.nav.today}</b><span>{t.pages.today.lead}</span></Link>
        <Link href={ROUTES.chart.path}><b>{t.nav.chart}</b><span>{t.chart.lagnam} · {t.chart.vimshottari} · {t.chart.gochara}</span></Link>
        <Link href={ROUTES.panchangam.path}><b>{t.nav.panchangam}</b><span>{t.pages.panchangam.lead}</span></Link>
        <Link href={ROUTES.compatibility.path}><b>{t.nav.compatibility}</b><span>{t.pages.compatibility.lead}</span></Link>
      </nav>
      <p className="hint">Lahiri ayanamsa · whole-sign houses · Andhra Parashari method</p>
    </section>
  );
}
