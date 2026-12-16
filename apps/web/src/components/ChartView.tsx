'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { STORAGE_KEY } from '@/components/BirthForm';
import { SouthIndianChart, type Placement } from '@/components/SouthIndianChart';
import type { ChartData, Period, StoredChart } from '@/lib/chart-types';
import {
  DIGNITY_EN, GRAHAS, GRAHA_INFO, RASI_INFO, fmtDate, fmtTime, graha, ordinal, rasi, rasiIndex,
} from '@/lib/glossary';
import { ROUTES } from '@/lib/routes';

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
  return (
    <tr className={current ? 'current' : undefined}>
      <td>
        {graha(p.lord)} {current && <span className="badge">now</span>}
      </td>
      <td>{fmtDate(p.start)}</td>
      <td>{fmtDate(p.end)}</td>
      <td className="num">{p.years.toFixed(2)}</td>
    </tr>
  );
}

function PeriodTable({ caption, rows, current }: { caption: string; rows: Period[]; current?: Period | null }) {
  return (
    <div className="table-wrap">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr><th>Lord</th><th>From</th><th>To</th><th className="num">Years</th></tr>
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
  const [stored, setStored] = useState<StoredChart | null | undefined>(undefined);
  const [varga, setVarga] = useState<Varga>('D1');

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      setStored(raw ? (JSON.parse(raw) as StoredChart) : null);
    } catch {
      setStored(null);
    }
  }, []);

  if (stored === undefined) return <p className="placeholder">Loading…</p>;
  if (!stored) {
    return (
      <section className="placeholder">
        <h1>Jatakam</h1>
        <p>No chart yet. Enter your birth details first.</p>
        <Link className="cta" href={ROUTES.birth.path}>Enter birth details</Link>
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
        <h1>Mee Jatakam <span lang="te">మీ జాతకం</span></h1>
        <p>
          Born {fmtDate(birth.date)} at {fmtTime(birth.time)} in {birth.place}
          <br />
          <span className="muted">
            {birth.lat.toFixed(4)}°, {birth.lon.toFixed(4)}° · {birth.zone}, UTC{response.tz_offset_applied} applied ·
            today taken as {fmtDate(response.computed_for_date)}
          </span>
        </p>
        <Link href={ROUTES.birth.path}>Change birth details</Link>
      </header>

      <section className="cards" aria-label="Key facts">
        <div className="card">
          <h2>Lagnam</h2>
          <p className="big">{c.lagna.rasi} <span lang="te">{RASI_INFO[c.lagna.rasi]?.te}</span></p>
          <p>{RASI_INFO[c.lagna.rasi]?.en} ascendant at {c.lagna.deg} · lord {graha(c.lagna.lord)}</p>
        </div>
        <div className="card">
          <h2>Janma Rasi</h2>
          <p className="big">{c.janma.rasi} <span lang="te">{RASI_INFO[c.janma.rasi]?.te}</span></p>
          <p>Moon sign ({RASI_INFO[c.janma.rasi]?.en}), Chandrudu at {moon.deg}</p>
        </div>
        <div className="card">
          <h2>Janma Nakshatram</h2>
          <p className="big">{c.janma.nakshatra}, pada {c.janma.pada}</p>
          <p>Nakshatra lord {graha(moon.nakshatra_lord)}</p>
        </div>
        <div className="card">
          <h2>Current dasa</h2>
          {cur ? (
            <>
              <p className="big">{cur.maha.lord} / {cur.antar.lord}{cur.pratyantara ? ` / ${cur.pratyantara.lord}` : ''}</p>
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
          <h2>Shani today</h2>
          <p className="big">{shani === 'None' ? 'No Elinati / Ashtama' : shani}</p>
          <p>{SHANI_EN[shani] ?? ''}</p>
        </div>
      </section>

      {c.flags.length > 0 && (
        <section className="notice" aria-label="Birth-time notes">
          <h2>Birth-time notes</h2>
          <ul>{c.flags.map((f) => <li key={f}>{f}</li>)}</ul>
        </section>
      )}

      <section>
        <h2>Chakram</h2>
        <div className="tabs" role="tablist" aria-label="Divisional chart">
          {(['D1', 'D9', 'D10'] as Varga[]).map((k) => (
            <button key={k} role="tab" aria-selected={varga === k} className={varga === k ? 'on' : ''} onClick={() => setVarga(k)}>
              {VARGA_TITLE[k]}
            </button>
          ))}
        </div>
        <SouthIndianChart title={VARGA_TITLE[varga]} lagna={lagna} placements={placements} />
        <p className="hint">
          La Lagnam · {GRAHAS.map((g) => `${GRAHA_INFO[g].abbr} ${g}`).join(' · ')} · <sup>V</sup> vakram (retrograde).
          Signs are fixed; Meenam is top-left.
        </p>
      </section>

      <section>
        <h2>Grahalu (planets)</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Graha</th><th>Rasi</th><th>Degree</th><th>Nakshatram</th><th className="num">Bhavam</th>
                <th>Dignity</th><th>D9</th><th>D10</th><th>Notes</th>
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
                    <td><b>{g}</b> <span lang="te">{GRAHA_INFO[g].te}</span> <span className="muted">{GRAHA_INFO[g].en}</span></td>
                    <td>{rasi(p.rasi)}</td>
                    <td>{p.deg}</td>
                    <td>{p.nakshatra} {p.pada} <span className="muted">({p.nakshatra_lord})</span></td>
                    <td className="num">{p.house}</td>
                    <td>{p.dignity.startsWith('n/a') ? '—' : <>{p.dignity} <span className="muted">{DIGNITY_EN[p.dignity] ?? ''}</span></>}</td>
                    <td>{p.d9}</td>
                    <td>{p.d10}</td>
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
        <h2>Vimshottari dasa</h2>
        <p>
          Balance at birth: {graha(v.balance_at_birth.lord)} dasa, {v.balance_at_birth.years} years{' '}
          {v.balance_at_birth.months} months {v.balance_at_birth.days_approx} days (approx.).
        </p>
        <PeriodTable caption="Maha dasas" rows={v.maha_dasas} current={cur?.maha} />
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

      <section>
        <h2>Gochara (transits) today</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Graha</th><th>Rasi</th><th>Degree</th><th className="num">From Janma Rasi</th><th className="num">From Lagnam</th></tr>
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
            <h3>Coming sign changes (next 3 years)</h3>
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
        <h2>Yogas</h2>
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

        <h3>Kuja dosham check</h3>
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
        <h2>Bhava adhipatulu (house lords)</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th className="num">Bhavam</th><th>Rasi</th><th>Lord</th><th className="num">Lord sits in</th><th>Grahas in it</th></tr>
            </thead>
            <tbody>
              {Object.entries(c.house_lords).map(([h, l]) => (
                <tr key={h}>
                  <td className="num">{h}</td>
                  <td>{rasi(l.rasi)}</td>
                  <td>{graha(l.lord)}</td>
                  <td className="num">{ordinal(l.lord_in_house)}</td>
                  <td>{l.occupants.join(', ') || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="method">
        <h2>How this was computed</h2>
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
