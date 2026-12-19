import Link from 'next/link';

import { DayDial } from '@/components/DayDial';
import { HomeHello } from '@/components/HomeHello';
import { ReadingCards } from '@/components/ReadingCards';
import { Reveal } from '@/components/Reveal';
import { SampleChart } from '@/components/SampleChart';
import { getDict } from '@/lib/i18n/server';
import { HOME } from '@/lib/i18n/ui-home';
import { ROUTES } from '@/lib/routes';
import { currentUser } from '@/lib/server/session';

export default async function LandingPage({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const { t, a, locale } = await getDict();
  if (await currentUser()) return <HomeHello />;
  const h = HOME[locale];
  const { deleted } = await searchParams;
  const start = (
    <div className="button-row">
      <Link className="cta" href={ROUTES.chart.path}>{t.landing.start}</Link>
      <Link className="cta ghost" href="/signup">{a.nav.signUp}</Link>
    </div>
  );
  return (
    <div className="landing bleed">
      <section className="hero">
        <div className="wrap">
          <div className="hero-text">
            {deleted === '1' && <p className="success" role="status">Your account and all saved profiles have been deleted.</p>}
            <h1>
              {h.headline.split(' ').map((w, i) => (
                <span key={i}><span className="word" style={{ animationDelay: `${i * 70}ms` }}>{w}</span> </span>
              ))}
            </h1>
            <p className="lead">{h.lead}</p>
            {start}
          </div>
          <DayDial />
        </div>
      </section>

      <section>
        <div className="wrap" data-reveal="">
          <h2>{h.readings}</h2>
          <ReadingCards locale={locale} t={t} />
        </div>
      </section>

      <section className="band-tint">
        <div className="wrap chart-band" data-reveal="">
          <SampleChart />
          <div>
            <h2>{h.chart.title}</h2>
            <p className="lead">{h.chart.lead}</p>
            <ul className="shows">
              {t.landing.features.map((f) => <li key={f}>{f}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap" data-reveal="">
          <h2>{h.how.title}</h2>
          <ol className="steps">
            {h.how.steps.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}
          </ol>
        </div>
      </section>

      <section className="band-tint">
        <div className="wrap method-band" data-reveal="">
          <div>
            <h2>{h.method.title}</h2>
            <p className="lead">{h.method.lead}</p>
          </div>
          <dl>
            {h.method.items.map((m) => <div key={m.title}><dt>{m.title}</dt><dd>{m.text}</dd></div>)}
          </dl>
        </div>
      </section>

      <section>
        <div className="wrap privacy-band" data-reveal="">
          <h2>{h.privacy.title}</h2>
          <ul>{h.privacy.points.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
      </section>

      <section className="band-dark">
        <div className="wrap" data-reveal="">
          <div>
            <h2>{h.close.title}</h2>
            <p>{h.close.text}</p>
          </div>
          {start}
        </div>
      </section>
      <Reveal />
    </div>
  );
}
