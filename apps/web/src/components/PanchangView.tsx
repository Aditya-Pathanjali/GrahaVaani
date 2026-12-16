'use client';

import { useEffect, useState } from 'react';

import { localToday, PlaceSearch, type PlaceHit } from '@/components/BirthFields';
import { useI18n } from '@/lib/i18n/client';
import type { Panchang, PanchangPayload, Span } from '@/lib/panchang-types';

export const PLACE_KEY = 'grahavaani:panchang-place';
const DEFAULT_PLACE: PlaceHit = {
  id: 1269843, label: 'Hyderabad, Telangana, India', lat: 17.384, lon: 78.4564, tz: 'Asia/Kolkata',
};

/** Wall-clock parts of an ISO time in the place's own zone, rounded to the minute. */
function wall(iso: string): { date: string; minutes: number; label: string } {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/.exec(iso);
  if (!m) return { date: '', minutes: 0, label: iso };
  const t = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6] + 30));
  const h = t.getUTCHours();
  const min = t.getUTCMinutes();
  const label = `${h % 12 || 12}:${String(min).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  return { date: t.toISOString().slice(0, 10), minutes: h * 60 + min, label };
}

function shortDate(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

/** "6:38 AM", or "1:22 AM, 18 Dec" when it falls on another calendar day. */
export function clock(iso: string, day: string): string {
  const w = wall(iso);
  return w.date === day ? w.label : `${w.label}, ${shortDate(w.date)}`;
}

function span(s: Span, day: string): string {
  return `${clock(s.start, day)} – ${clock(s.end, day)}`;
}

export function addDays(isoDate: string, n: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const isNow = (s: Span, now: number) => Date.parse(s.start) <= now && now < Date.parse(s.end);

export type TimeRow = { name: string; spans: Span[]; note?: string };

/** The day heading: "Budhavaaram, Wednesday, 16 December 2026" in English, the local date otherwise. */
export function useDayTitle(): (p: Panchang) => string {
  const { locale, longDate } = useI18n();
  return (p) => (locale === 'en' ? `${p.vara.name}, ${longDate(p.date)}` : longDate(p.date));
}

/** Rahu kalam and the other periods to avoid, and the good times, as labelled rows. */
export function useTimeRows(p: Panchang): { avoidRows: TimeRow[]; goodRows: TimeRow[] } {
  const { t } = useI18n();
  const a = p.avoid_times;
  const g = p.good_times;
  return {
    avoidRows: [
      { name: t.panch.rahu, spans: [a.rahu_kalam] },
      { name: t.panch.yama, spans: [a.yamagandam] },
      { name: t.panch.gulika, spans: [a.gulika_kalam] },
      { name: t.panch.durmuhurtam, spans: a.durmuhurtam },
      { name: t.panch.varjyam, spans: a.varjyam, note: t.panch.noneThisDay },
    ],
    goodRows: [
      { name: t.panch.abhijit, spans: g.abhijit ? [g.abhijit] : [], note: t.panch.notWednesday },
      { name: t.panch.amrita, spans: g.amrita_kalam, note: t.panch.noneThisDay },
    ],
  };
}

/** Date input with previous / today / next buttons. */
export function DayNav({ day, setDay, min }: { day: string; setDay: (d: string) => void; min?: string }) {
  const { t } = useI18n();
  return (
    <>
      <div className="field">
        <label htmlFor="p-date">{min ? t.common.day : t.common.date}</label>
        <input id="p-date" type="date" value={day} min={min ?? '1800-01-01'} max="2100-12-31"
          onChange={(e) => e.target.value && setDay(e.target.value)} />
      </div>
      <div className="day-nav" role="group" aria-label={t.common.changeDay}>
        <button type="button" onClick={() => setDay(addDays(day, -1))}>{t.common.prev}</button>
        <button type="button" onClick={() => setDay(localToday())}>{t.common.today}</button>
        <button type="button" onClick={() => setDay(addDays(day, 1))}>{t.common.next}</button>
      </div>
    </>
  );
}

export function PanchangView() {
  const { t } = useI18n();
  const [day, setDay] = useState('');
  const [place, setPlace] = useState<PlaceHit | null>(null);
  const [data, setData] = useState<PanchangPayload | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(0);

  useEffect(() => {
    let saved = DEFAULT_PLACE;
    try {
      const raw = localStorage.getItem(PLACE_KEY);
      if (raw) saved = JSON.parse(raw) as PlaceHit;
    } catch {
      // storage blocked or corrupt: use the default city
    }
    setPlace(saved);
    setDay(localToday());
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!place || !day) return;
    const ctl = new AbortController();
    setLoading(true);
    setError('');
    fetch(`/api/panchang?date=${day}&place=${place.id}`, { signal: ctl.signal })
      .then(async (res) => {
        const body = (await res.json()) as PanchangPayload & { message?: string };
        if (!res.ok) throw new Error(body.message ?? 'The panchangam could not be computed.');
        setData(body);
      })
      .catch((e: unknown) => {
        if ((e as Error).name === 'AbortError') return;
        setData(null);
        setError((e as Error).message || 'Network problem. Please try again.');
      })
      .finally(() => { if (!ctl.signal.aborted) setLoading(false); });
    return () => ctl.abort();
  }, [place, day]);

  function choosePlace(p: PlaceHit | null) {
    if (!p) return; // keep showing the last city while the user types
    setPlace(p);
    try {
      localStorage.setItem(PLACE_KEY, JSON.stringify(p));
    } catch {
      // not remembered; still works
    }
  }

  if (!place || !day) return <p className="muted">{t.common.loading}</p>;

  return (
    <div className="panchang">
      <div className="panchang-controls">
        <PlaceSearch key={place.id} place={place} onChange={choosePlace} label={t.common.city} />
        <DayNav day={day} setDay={setDay} />
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {data && data.response.panchang.date === day && data.place.id === place.id && (
        <Day p={data.response.panchang} placeLabel={data.place.label} now={now} dim={loading} />
      )}
      {loading && !data && <p className="muted">{t.common.computing}</p>}
    </div>
  );
}

function Day({ p, placeLabel, now, dim }: { p: Panchang; placeLabel: string; now: number; dim: boolean }) {
  const { t, locale, name } = useI18n();
  const title = useDayTitle();
  const { avoidRows, goodRows } = useTimeRows(p);
  const d = p.date;
  const y = p.year;
  const paksha = p.tithi[0].paksha === 'Shukla' ? t.panch.shukla : t.panch.krishna;
  const pakshaWord = (k: 'Shukla' | 'Krishna') => (k === 'Shukla' ? t.panch.shukla : t.panch.krishna).split(' ')[0];
  const isToday = Date.parse(p.sun.sunrise) <= now && now < Date.parse(p.sun.next_sunrise);
  const current = isToday
    ? [...avoidRows.flatMap((r) => r.spans.filter((s) => isNow(s, now)).map(() => ({ kind: 'avoid', name: r.name }))),
       ...goodRows.flatMap((r) => r.spans.filter((s) => isNow(s, now)).map(() => ({ kind: 'good', name: r.name })))]
    : [];

  return (
    <article className={dim ? 'panchang-day dim' : 'panchang-day'} aria-busy={dim}>
      <header className="panchang-head">
        <h2>{title(p)}</h2>
        <p className="muted">{placeLabel} · {t.panch.localTimes(p.place.zone)}</p>
        <p className="calendar-line">
          {t.panch.samvatsaram(name('samvatsara', y.samvatsara))} · {name('ayana', y.ayana)} ·{' '}
          {t.panch.ruthu(name('ruthu', y.ruthu))} · {t.panch.masam(name('masa', y.masa), y.adhika)} · {paksha}
        </p>
      </header>

      {isToday && (
        <p className={current.some((c) => c.kind === 'avoid') ? 'now-bar avoid' : current.length ? 'now-bar good' : 'now-bar'}>
          <b>{t.panch.rightNow}</b>{' '}
          {current.length ? current.map((c) => c.name).join(t.common.and) : t.panch.nothingRunning}
        </p>
      )}

      <section className="cards">
        <div className="card"><h3>{t.panch.sunrise}</h3><p className="big">{clock(p.sun.sunrise, d)}</p></div>
        <div className="card"><h3>{t.panch.sunset}</h3><p className="big">{clock(p.sun.sunset, d)}</p></div>
        <div className="card"><h3>{t.panch.moonrise}</h3><p className="big">{p.moon.moonrise ? clock(p.moon.moonrise, d) : '—'}</p></div>
        <div className="card"><h3>{t.panch.moonset}</h3><p className="big">{p.moon.moonset ? clock(p.moon.moonset, d) : '—'}</p></div>
      </section>

      <Timeline p={p} now={isToday ? now : null} />

      <section>
        <h2>{t.panch.limbs}</h2>
        <div className="table-wrap">
          <table className="limbs">
            <tbody>
              <Limb label={t.panch.tithi} day={d}
                items={p.tithi.map((x) => ({ ...x, name: `${pakshaWord(x.paksha)} ${name('tithi', x.name)}` }))} />
              <tr>
                <th scope="row">{t.panch.vaaram}</th>
                <td>{locale === 'en' ? `${p.vara.name} (${p.vara.weekday})` : name('vara', p.vara.name)}</td>
              </tr>
              <Limb label={t.panch.nakshatram} day={d} items={p.nakshatra.map((x) => ({ ...x, name: name('nakshatra', x.name) }))} />
              <Limb label={t.panch.yogam} day={d} items={p.yoga.map((x) => ({ ...x, name: name('yoga', x.name) }))} />
              <Limb label={t.panch.karanam} day={d}
                items={p.karana.map((k) => ({ ...k, name: `${name('karana', k.name)}${k.is_vishti ? ` (${t.panch.bhadra})` : ''}` }))} />
              <Limb label={t.panch.moonSign} day={d} items={p.moon_rasi.map((x) => ({ ...x, name: name('rasi', x.name) }))} />
              <Limb label={t.panch.sunSign} day={d} items={p.sun_rasi.map((x) => ({ ...x, name: name('rasi', x.name) }))} />
            </tbody>
          </table>
        </div>
      </section>

      <section className="two-col">
        <div>
          <h2>{t.panch.timesToAvoid}</h2>
          <TimeList rows={avoidRows} day={d} now={isToday ? now : null} kind="bad" />
        </div>
        <div>
          <h2>{t.panch.goodTimes}</h2>
          <TimeList rows={goodRows} day={d} now={isToday ? now : null} kind="good" />
        </div>
      </section>

      <section className="method">
        <h2>{t.common.howComputed}</h2>
        <p lang="en">
          The panchangam day runs from sunrise to the next sunrise. Sunrise is when the top edge of the Sun appears, with
          normal atmospheric refraction. Lahiri ayanamsa ({p.ayanamsa_degrees.toFixed(4)}°), amanta months as in Andhra
          and Telangana, and the usual Telugu tables for Rahu kalam, Durmuhurtam, Varjyam and Amrita kalam. Printed
          panchangams may differ by a minute or two; moonrise can differ by a few minutes.
        </p>
      </section>
    </article>
  );
}

function Limb({ label, items, day }: { label: string; items: { name: string; end: string }[]; day: string }) {
  const { t, locale } = useI18n();
  const until = (c: string) => (locale === 'en' ? `until ${c}` : t.today.untilT(c));
  return (
    <tr>
      <th scope="row">{label}</th>
      <td>
        {items.map((it, i) => (
          <span key={`${it.name}-${it.end}`} className="limb-item">
            {i > 0 && <span className="muted"> → </span>}
            <b>{it.name}</b> <span className="muted">{until(clock(it.end, day))}</span>
          </span>
        ))}
      </td>
    </tr>
  );
}

export function TimeList({ rows, day, now, kind }: {
  rows: TimeRow[];
  day: string;
  now: number | null;
  kind: 'good' | 'bad';
}) {
  const { t } = useI18n();
  return (
    <ul className="checks">
      {rows.map((r) => (
        <li key={r.name} className={r.spans.length ? kind : 'neutral'}>
          <b>{r.name}</b>
          <div>
            {r.spans.length
              ? r.spans.map((s) => (
                <span key={s.start} className="time-chip">
                  {span(s, day)}
                  {now !== null && isNow(s, now) && <span className="badge">{t.common.now}</span>}
                </span>
              ))
              : <span className="muted">{r.note}</span>}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Sunrise-to-next-sunrise bar with the day's marked periods. */
export function Timeline({ p, now }: { p: Panchang; now: number | null }) {
  const { t } = useI18n();
  const t0 = Date.parse(p.sun.sunrise);
  const t1 = Date.parse(p.sun.next_sunrise);
  const pct = (iso: string) => Math.min(100, Math.max(0, ((Date.parse(iso) - t0) / (t1 - t0)) * 100));
  const a = p.avoid_times;
  const bad: Span[] = [a.rahu_kalam, a.yamagandam, a.gulika_kalam, ...a.durmuhurtam, ...a.varjyam];
  const good: Span[] = [...(p.good_times.abhijit ? [p.good_times.abhijit] : []), ...p.good_times.amrita_kalam];
  const sunset = pct(p.sun.sunset);
  const nowPct = now !== null ? ((now - t0) / (t1 - t0)) * 100 : null;
  return (
    <figure className="timeline" aria-label={t.panch.timeline}>
      <div className="track">
        <div className="night" style={{ left: `${sunset}%` }} />
        {bad.map((s, i) => <div key={`b${i}-${s.start}`} className="seg bad" style={{ left: `${pct(s.start)}%`, width: `${pct(s.end) - pct(s.start)}%` }} />)}
        {good.map((s, i) => <div key={`g${i}-${s.start}`} className="seg good" style={{ left: `${pct(s.start)}%`, width: `${pct(s.end) - pct(s.start)}%` }} />)}
        {nowPct !== null && nowPct >= 0 && nowPct <= 100 && <div className="now" style={{ left: `${nowPct}%` }} title={t.common.now} />}
      </div>
      <figcaption className="ticks small muted">
        <span style={{ left: 0 }}>{t.panch.sunrise} {wall(p.sun.sunrise).label}</span>
        <span style={{ left: `${sunset}%`, transform: 'translateX(-50%)' }}>{t.panch.sunset} {wall(p.sun.sunset).label}</span>
        <span style={{ right: 0 }}>{t.panch.nextSunrise} {wall(p.sun.next_sunrise).label}</span>
      </figcaption>
      <p className="legend small muted"><span className="key bad" /> {t.common.avoid} <span className="key good" /> {t.common.good}</p>
    </figure>
  );
}
