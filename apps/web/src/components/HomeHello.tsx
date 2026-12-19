'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { DayDial } from '@/components/DayDial';
import { MyDay } from '@/components/MyDay';
import { ReadingCards } from '@/components/ReadingCards';
import { profilePlace, useAccount } from '@/lib/account-client';
import { useI18n } from '@/lib/i18n/client';
import { HOME } from '@/lib/i18n/ui-home';
import { ROUTES } from '@/lib/routes';

/** Home for a signed-in visitor: a greeting, shortcuts and the family's saved profiles. */
export function HomeHello() {
  const { t, a, locale } = useI18n();
  const { me, profiles, setActive } = useAccount();
  const router = useRouter();
  if (!me) return null;
  // Greet the account owner (the default profile), not the family member viewed last.
  const owner = profiles.find((p) => p.isDefault) ?? profiles[0];
  const who = owner?.name ?? me.login.split('@')[0];

  return (
    <section className="home-hello">
      <div className="hello-top">
        <div className="hello-day">
          <h1>{a.home.greeting(who)}</h1>
          {owner ? (
            <>
              <MyDay profile={owner} />
              <div className="button-row">
                <Link className="cta" href={ROUTES.today.path} onClick={() => setActive(owner.id)}>{t.nav.today}</Link>
                <Link className="cta ghost" href={ROUTES.chart.path} onClick={() => setActive(owner.id)}>{t.nav.chart}</Link>
              </div>
            </>
          ) : (
            <>
              <div className="my-day start">
                <p className="my-day-title">{HOME[locale].how.title}</p>
                <p className="my-day-line">{a.profiles.noProfileYet}</p>
                <ol className="steps">
                  {HOME[locale].how.steps.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}
                </ol>
              </div>
              <Link className="cta" href={ROUTES.profiles.path}>{a.profiles.addFirst}</Link>
            </>
          )}
        </div>
        <DayDial place={owner && profilePlace(owner)} />
      </div>

      <ReadingCards locale={locale} t={t} />

      {profiles.length > 0 && (
        <>
          <h2>{a.profiles.title}</h2>
          <ul className="family">
            {profiles.map((p) => (
              <li key={p.id}>
                <button type="button" aria-label={`${a.profiles.dayToday}: ${p.name}`}
                  onClick={() => { setActive(p.id); router.push(ROUTES.today.path); }}>
                  <span className="avatar small" aria-hidden="true">{p.name.trim().charAt(0).toUpperCase()}</span>
                  {p.name}
                </button>
              </li>
            ))}
            <li><Link className="pill" href={ROUTES.profiles.path}>＋ {a.profiles.add}</Link></li>
          </ul>
        </>
      )}
    </section>
  );
}
