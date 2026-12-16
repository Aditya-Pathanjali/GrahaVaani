'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { useAccount } from '@/lib/account-client';
import { useI18n } from '@/lib/i18n/client';
import { ROUTES } from '@/lib/routes';

/** Home for a signed-in visitor: a greeting, shortcuts and the family's saved profiles. */
export function HomeHello() {
  const { t, a } = useI18n();
  const { me, profiles, setActive } = useAccount();
  const router = useRouter();
  if (!me) return null;
  // Greet the account owner (the default profile), not the family member viewed last.
  const owner = profiles.find((p) => p.isDefault) ?? profiles[0];
  const who = owner?.name ?? me.email.split('@')[0];

  return (
    <section className="home-hello">
      <h1>{a.home.greeting(who)} 🙏</h1>
      <p className="lead">{a.home.lead}</p>

      {!owner && (
        <div className="save-nudge">
          <p>{a.profiles.noProfileYet}</p>
          <Link className="pill primary" href={ROUTES.profiles.path}>{a.profiles.addFirst}</Link>
        </div>
      )}

      <nav className="quick" aria-label="Shortcuts">
        <Link href={ROUTES.today.path}><b>{t.nav.today}</b><span>{t.pages.today.lead}</span></Link>
        <Link href={ROUTES.chart.path}><b>{t.nav.chart}</b><span>{t.chart.lagnam} · {t.chart.vimshottari} · {t.chart.gochara}</span></Link>
        <Link href={ROUTES.panchangam.path}><b>{t.nav.panchangam}</b><span>{t.pages.panchangam.lead}</span></Link>
        <Link href={ROUTES.compatibility.path}><b>{t.nav.compatibility}</b><span>{t.pages.compatibility.lead}</span></Link>
      </nav>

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
