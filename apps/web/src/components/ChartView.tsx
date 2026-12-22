'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { localToday } from '@/components/BirthFields';
import { BirthForm, STORAGE_KEY } from '@/components/BirthForm';
import { ProfileEditor } from '@/components/ProfileEditor';
import { ProfileSwitcher } from '@/components/ProfilesManager';
import { SampleChart } from '@/components/SampleChart';
import { SouthIndianChart, type Placement } from '@/components/SouthIndianChart';
import type { ChartData, Period, StoredChart } from '@/lib/chart-types';
import {
  DIGNITY_EN, GRAHAS, GRAHA_INFO, RASI_INFO, fmtDate, fmtTime, ordinal, rasiIndex,
} from '@/lib/glossary';
import { postJson, useAccount } from '@/lib/account-client';
import { useI18n } from '@/lib/i18n/client';
import { PREDICTIONS } from '@/lib/i18n/ui-predictions';
import { ROUTES } from '@/lib/routes';
import { isStale, refreshGuest } from '@/lib/use-chart';
import { DASA } from '@/lib/i18n/ui-dasa';

type Varga = 'D1' | 'D9' | 'D10';

const VARGA_TITLE: Record<Varga, string> = {
  D1: 'Rasi chakram (D1)',
  D9: 'Navamsa (D9)',
  D10: 'Dasamsa (D10)',
};

const SHANI_EN: Record<string, string> = {
  'Elinati Shani - 1st phase': 'Sade Sati, first phase: Shani in the 12th from your Moon sign.',
  'Elinati Shani - 2nd phase (peak)': 'Sade Sati, peak phase: Shani over your Moon sign.',
  'Elinati Shani - 3rd phase': 'Sade Sati, last phase: Shani in the 2nd from your Moon sign.',
  'Ardhashtama Shani': 'Ardhashtama Shani: Shani in the 4th from your Moon sign.',
  'Ashtama Shani': 'Ashtama Shani: Shani in the 8th from your Moon sign.',
  None: 'No Sade Sati, Ardhashtama or Ashtama Shani at present.',
};

function placementsFor(chart: ChartData, varga: Varga): { lagna: number; placements: Record<number, Placement[]> } {
  const placements: Record<number, Placement[]> = {};
  const lagna =
    varga === 'D1' ? rasiIndex(chart.lagna.rasi) : rasiIndex(varga === 'D9' ? chart.d9.lagna : chart.d10.lagna);
  for (const g of GRAHAS) {
    const p = chart.planets[g];
    const sign =
      varga === 'D1' ? p.sign_index : rasiIndex(varga === 'D9' ? chart.d9.grahas[g].rasi : chart.d10.grahas[g].rasi);
    const vakram = p.vakram && g !== 'Rahuvu' && g !== 'Ketuvu';
    (placements[sign] ??= []).push({ graha: g, vakram });
  }
  return { lagna, placements };
}

function PeriodRow({ p, current }: { p: Period; current?: boolean }) {
  const { t, graha } = useI18n();
  return (
    <tr className={current ? 'current' : undefined}>
      <td>
        {graha(p.lord)} {current && <span className="badge">{t.common.now}</span>}
      </td>
      <td>{fmtDate(p.start)}</td>
      <td>{fmtDate(p.end)}</td>
      <td className="num">{p.years.toFixed(2)}</td>
    </tr>
  );
}

function PeriodTable({ caption, rows, current }: { caption: string; rows: Period[]; current?: Period | null }) {
  const { t } = useI18n();
  return (
    <div className="table-wrap">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr><th>{t.chart.col.lord}</th><th>{t.chart.col.from}</th><th>{t.chart.col.to}</th><th className="num">{t.chart.col.years}</th></tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <PeriodRow key={`${p.lord}-${p.start}`} p={p} current={!!current && current.start === p.start && current.lord === p.lord} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ChartView() {
  const { t, a, locale, name, rasi, graha } = useI18n();
  const { me, active, setActive } = useAccount();
  const [guest, setGuest] = useState<StoredChart | null | undefined>(undefined);
  const [saved, setSaved] = useState<{ key: string; chart: StoredChart } | { key: string; error: string } | null>(null);
  const [varga, setVarga] = useState<Varga>('D1');

  // Signed in: compute the chart of the chosen saved profile (again whenever its details change).
  const activeKey = active ? [active.id, active.date, active.time, active.placeId, active.fold].join('|') : '';
  useEffect(() => {
    if (!active) return;
    let live = true;
    postJson<StoredChart>('/api/chart', {
      date: active.date, time: active.time, placeId: active.placeId, today: localToday(), fold: active.fold ?? undefined,
    }).then((res) => {
      if (!live) return;
      setSaved(res.ok ? { key: activeKey, chart: res.data } : { key: activeKey, error: res.data.message ?? 'The chart could not be computed.' });
    });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey]);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      const g = raw ? (JSON.parse(raw) as StoredChart) : null;
      setGuest(g);
      // Recompute a chart saved on another day or before the dasa results (D23).
      if (g && isStale(g)) refreshGuest(g).then((f) => { if (f) setGuest(f); });
    } catch {
      setGuest(null);
    }
  }, []);

  if (me && !active) {
    return (
      <section>
        <h1>{t.pages.chart.title}</h1>
        <p className="lead">{a.profiles.empty}</p>
        <div className="panel">
          <h2>{a.profiles.addFirst}</h2>
          <div className="form-beside">
            <ProfileEditor firstProfile onDone={(p) => setActive(p.id)} />
            <SampleChart />
          </div>
        </div>
      </section>
    );
  }
  if (active && saved?.key === activeKey && 'error' in saved) {
    return (
      <section>
        <h1>{t.pages.chart.title}</h1>
        <ProfileSwitcher label={a.profiles.chartOf} />
        <p className="error" role="alert">{saved.error}</p>
      </section>
    );
  }
  const stored = active ? (saved?.key === activeKey && 'chart' in saved ? saved.chart : undefined) : guest;
  if (stored === undefined) return <p className="placeholder">{t.common.loading}</p>;
  if (!stored) {
    return (
      <section className="form-beside">
        <div>
          <h1>{t.pages.chart.title}</h1>
          <p className="lead">{t.pages.birth.lead}</p>
          <BirthForm withPredictions onSaved={(chart) => { setGuest(chart); window.scrollTo(0, 0); }} />
          <p className="hint">{a.profiles.saveNudge} <Link href="/signup">{a.nav.signUp}</Link> · <Link href="/login?next=/chart">{a.nav.signIn}</Link></p>
        </div>
        <SampleChart />
      </section>
    );
  }

  const { birth, response } = stored;
  const c = response.chart;
  const v = c.vimshottari;
  const cur = v.current;
  const moon = c.planets.Chandrudu;
  const { lagna, placements } = placementsFor(c, varga);
  const shani = c.gochara_today.shani_status;

  return (
    <article className="chart-page">
      <header className="chart-head">
        <h1>{t.pages.chart.title}</h1>
        <p>
          {birth.name ? <><b>{birth.name}</b> · </> : null}Born {fmtDate(birth.date)} at {fmtTime(birth.time)} in {birth.place}
          <br />
          <span className="muted">
            {birth.lat.toFixed(4)}°, {birth.lon.toFixed(4)}° · {birth.zone}, UTC{response.tz_offset_applied} applied ·
            today taken as {fmtDate(response.computed_for_date)}
          </span>
        </p>
        {active ? <ProfileSwitcher label={a.profiles.chartOf} /> : <Link href={ROUTES.birth.path}>{t.chart.changeBirth}</Link>}
      </header>
      <div className="save-nudge pred-cta">
        <p>{PREDICTIONS[locale].cardText}</p>
        <Link className="pill primary" href={ROUTES.predictions.path}>{PREDICTIONS[locale].generate}</Link>
      </div>
      {!me && (
        <div className="save-nudge">
          <p>{a.profiles.saveNudge}</p>
          <Link className="pill primary" href="/signup">{a.nav.signUp}</Link>
        </div>
      )}

      <section className="cards" aria-label="Key facts">
        <div className="card">
          <h2>{t.chart.lagnam}</h2>
          <p className="big">{name('rasi', c.lagna.rasi)}</p>
          <p>{RASI_INFO[c.lagna.rasi]?.en} ascendant at {c.lagna.deg} · lord {graha(c.lagna.lord)}</p>
        </div>
        <div className="card">
          <h2>{t.chart.janmaRasi}</h2>
          <p className="big">{name('rasi', c.janma.rasi)}</p>
          <p>Moon sign ({RASI_INFO[c.janma.rasi]?.en}), Chandrudu at {moon.deg}</p>
        </div>
        <div className="card">
          <h2>{t.chart.janmaNak}</h2>
          <p className="big">{name('nakshatra', c.janma.nakshatra)}, {c.janma.pada}</p>
          <p>Nakshatra lord {graha(moon.nakshatra_lord)}</p>
        </div>
        <div className="card">
          <h2>{t.chart.currentDasa}</h2>
          {cur ? (
            <>
              <p className="big">{name('graha', cur.maha.lord)} / {name('graha', cur.antar.lord)}{cur.pratyantara ? ` / ${name('graha', cur.pratyantara.lord)}` : ''}</p>
              <p>
                Maha dasa to {fmtDate(cur.maha.end)}; antar to {fmtDate(cur.antar.end)}
                {cur.pratyantara ? `; pratyantara to ${fmtDate(cur.pratyantara.end)}` : ''}
              </p>
            </>
          ) : (
            <p>Outside the computed dasa range.</p>
          )}
        </div>
        <div className="card">
          <h2>{t.chart.shaniToday}</h2>
          <p className="big">{shani === 'None' ? 'No Elinati / Ashtama' : shani}</p>
          <p>{SHANI_EN[shani] ?? ''}</p>
        </div>
      </section>

      {c.flags.length > 0 && (
        <section className="notice" aria-label="Birth-time notes">
          <h2>{t.chart.birthNotes}</h2>
          <ul>{c.flags.map((f) => <li key={f}>{f}</li>)}</ul>
        </section>
      )}

      <section>
        <h2>{t.chart.chakram}</h2>
        <div className="tabs" role="tablist" aria-label="Divisional chart">
          {(['D1', 'D9', 'D10'] as Varga[]).map((k) => (
            <button key={k} role="tab" aria-selected={varga === k} className={varga === k ? 'on' : ''} onClick={() => setVarga(k)}>
              {VARGA_TITLE[k]}
            </button>
          ))}
        </div>
        <SouthIndianChart title={VARGA_TITLE[varga]} lagna={lagna} placements={placements}
          signName={locale === 'en' ? undefined : (n) => name('rasi', n)} lagnaLabel={t.chart.lagnam} />
        <p className="hint">
          La Lagnam · {GRAHAS.map((g) => `${GRAHA_INFO[g].abbr} ${g}`).join(' · ')} · <sup>V</sup> vakram (retrograde).
          Signs are fixed; Meenam is top-left.
        </p>
      </section>

      <section>
        <h2>{t.chart.grahalu}</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t.chart.col.graha}</th><th>{t.chart.col.rasi}</th><th>{t.chart.col.degree}</th><th>{t.chart.col.nakshatram}</th><th className="num">{t.chart.col.bhavam}</th>
                <th>{t.chart.col.dignity}</th><th>D9</th><th>D10</th><th>{t.chart.col.notes}</th>
              </tr>
            </thead>
            <tbody>
              {GRAHAS.map((g) => {
                const p = c.planets[g];
                const notes = [
                  p.vakram && g !== 'Rahuvu' && g !== 'Ketuvu' ? 'vakram' : null,
                  p.astangatvam ? 'astangatvam (combust)' : null,
                  p.vargottamam ? 'vargottamam' : null,
                ].filter(Boolean);
                return (
                  <tr key={g}>
                    <td><b>{name('graha', g)}</b>{locale === 'en' && <> <span className="muted">{GRAHA_INFO[g].en}</span></>}</td>
                    <td>{rasi(p.rasi)}</td>
                    <td>{p.deg}</td>
                    <td>{name('nakshatra', p.nakshatra)} {p.pada} <span className="muted">({name('graha', p.nakshatra_lord)})</span></td>
                    <td className="num">{p.house}</td>
                    <td>{p.dignity.startsWith('n/a') ? '—' : <>{p.dignity} <span className="muted">{DIGNITY_EN[p.dignity] ?? ''}</span></>}</td>
                    <td>{name('rasi', p.d9)}</td>
                    <td>{name('rasi', p.d10)}</td>
                    <td>{notes.join(', ') || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="hint">Bhavam counts whole signs from the Lagnam. Lagnam: {c.lagna.nakshatra} {c.lagna.pada}; D9 {c.lagna.d9}; D10 {c.lagna.d10}.</p>
      </section>

      <section>
        <h2>{t.chart.vimshottari}</h2>
        <p>
          Balance at birth: {graha(v.balance_at_birth.lord)} dasa, {v.balance_at_birth.years} years{' '}
          {v.balance_at_birth.months} months {v.balance_at_birth.days_approx} days (approx.).
        </p>
        <PeriodTable caption={t.chart.mahaDasas} rows={v.maha_dasas} current={cur?.maha} />
        {v.antar_dasas_of_current_maha && cur && (
          <PeriodTable caption={`Antar dasas in ${cur.maha.lord} maha dasa`} rows={v.antar_dasas_of_current_maha} current={cur.antar} />
        )}
        {v.pratyantaras_of_current_antar && cur && (
          <PeriodTable caption={`Pratyantaras in ${cur.maha.lord}–${cur.antar.lord}`} rows={v.pratyantaras_of_current_antar} current={cur.pratyantara} />
        )}
        {v.antar_dasas_of_next_maha && v.antar_dasas_of_next_maha.length > 0 && (
          <details>
            <summary>Antar dasas of the next maha dasa</summary>
            <PeriodTable caption="Next maha dasa" rows={v.antar_dasas_of_next_maha} />
          </details>
        )}
        <p className="hint">Dasa years of {c.method.dasa_year_days} days. The first maha dasa starts before birth (its balance is shown above).</p>
      </section>

      <p className="dasa-link">
        <Link className="pill primary" href={ROUTES.dasas.path}>{DASA[locale].chartLink}</Link>
      </p>

      <section>
        <h2>{t.chart.gochara}</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>{t.chart.col.graha}</th><th>{t.chart.col.rasi}</th><th>{t.chart.col.degree}</th><th className="num">{t.chart.col.fromJanma}</th><th className="num">{t.chart.col.fromLagnam}</th></tr>
            </thead>
            <tbody>
              {(['Shani', 'Guruvu', 'Rahuvu', 'Ketuvu'] as const).map((g) => {
                const t = c.gochara_today[g];
                return (
                  <tr key={g}>
                    <td>{graha(g)}{t.vakram && g !== 'Rahuvu' && g !== 'Ketuvu' ? ' · vakram' : ''}</td>
                    <td>{rasi(t.rasi)}</td>
                    <td>{t.deg}</td>
                    <td className="num">{ordinal(t.house_from_janma_rasi)}</td>
                    <td className="num">{ordinal(t.house_from_lagna)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {c.ingresses_next.length > 0 && (
          <>
            <h3>{t.chart.comingChanges}</h3>
            <ul className="plain">
              {c.ingresses_next.map((e) => (
                <li key={`${e.graha}-${e.date}`}>
                  {fmtDate(e.date)}: {graha(e.graha)} enters {rasi(e.enters)}
                  {e.vakram && e.graha !== 'Rahuvu' ? ' (vakram)' : ''}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section>
        <h2>{t.chart.yogas}</h2>
        <p className="hint">
          These are the raw chart conditions the engine detected. Their strength and any cancellations have not been
          judged yet, so treat them as indications, not results.
        </p>
        {c.yogas_raw.length ? (
          <ul className="yogas">
            {c.yogas_raw.map((y, i) => (
              <li key={`${y.yoga}-${i}`}>
                <b>{y.yoga}</b>
                {y.grahas ? `: ${y.grahas.join(' + ')} (${y.connection})` : y.basis ? `: ${y.basis}` : ''}
                {y.note ? <span className="muted"> · {y.note}</span> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p>No yoga conditions found.</p>
        )}

        <h3>{t.chart.kuja}</h3>
        <ul className="plain">
          {(['Lagnam', 'Chandrudu', 'Shukrudu'] as const).map((ref) => {
            const k = c.kuja_dosham_raw[ref];
            return (
              <li key={ref}>
                From {graha(ref)}: Kujudu in the {ordinal(k.kuja_house)} house —{' '}
                {k.dosha_house ? 'a dosha house (2, 4, 7, 8 or 12)' : 'not a dosha house'}
              </li>
            );
          })}
        </ul>
        <p className="hint">Raw check only. The South Indian exceptions (cancellations) are not applied here.</p>
      </section>

      <section>
        <h2>{t.chart.houseLords}</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th className="num">{t.chart.col.bhavam}</th><th>{t.chart.col.rasi}</th><th>{t.chart.col.lord}</th><th className="num">{t.chart.col.lordSitsIn}</th><th>{t.chart.col.grahasInIt}</th></tr>
            </thead>
            <tbody>
              {Object.entries(c.house_lords).map(([h, l]) => (
                <tr key={h}>
                  <td className="num">{h}</td>
                  <td>{rasi(l.rasi)}</td>
                  <td>{graha(l.lord)}</td>
                  <td className="num">{ordinal(l.lord_in_house)}</td>
                  <td>{l.occupants.map((o) => name('graha', o)).join(', ') || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="method">
        <h2>{t.common.howComputed}</h2>
        <p>
          {c.method.ayanamsa} ayanamsa, {c.method.houses} houses, {c.method.node} node, {c.method.ephemeris}. Engine{' '}
          {response.engine_version}. Lagnam changes sign if the birth time is off by about{' '}
          {Math.min(c.sensitivity_minutes_approx.d1_lagna.if_birth_earlier_by_min, c.sensitivity_minutes_approx.d1_lagna.if_birth_later_by_min)}{' '}
          minutes.
        </p>
      </section>
    </article>
  );
}
