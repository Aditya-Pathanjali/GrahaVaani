'use client';

import Link from 'next/link';
import { useEffect, useId, useState } from 'react';

import { localToday, PlaceSearch, type PlaceHit } from '@/components/BirthFields';
import type { Locale } from '@/lib/i18n';
import { useI18n } from '@/lib/i18n/client';
import { SET } from '@/lib/i18n/ui-settings';
import type { Panchang, PanchangPayload, Span } from '@/lib/panchang-types';
import { PANCH_STYLES, type PanchStyle } from '@/lib/settings';
import { useClock, useSettings, zoneOffset } from '@/lib/settings-client';

/** Bumped when the panchangam response changes shape, so day-long browser caches are not reused (D19, D20). */
export const PANCH_API_VERSION = 'd20';
/** Panchangam style (decision D19): how months and years are named. The astronomy is the same. Kept in Settings (D27). */
export type { PanchStyle };
const STYLES = PANCH_STYLES;
/** Until a style is picked: the style most readers of each language expect. */
export const STYLE_FOR: Record<Locale, PanchStyle> = { en: 'amanta', te: 'amanta', kn: 'amanta', hi: 'purnimanta', ta: 'tamil' };

const STYLE_NOTE: Record<PanchStyle, string> = {
  amanta: 'Amanta months (new moon to new moon), as in Andhra Pradesh, Telangana, Karnataka and Maharashtra; the year turns at Ugadi.',
  purnimanta: 'Purnimanta months (full moon to full moon), as in most of North India: in Krishna paksha the month already has the next name. Vikram Samvat turns at Chaitra Shukla Pratipada.',
  tamil: 'Tamil solar months, named by the Sun\'s sign; day 1 is the day of the sankranti if it falls before sunset, otherwise the next day. The year turns at Chithirai 1. Drik (modern) calculation, not the Vakya tables of Pambu or Arcot panchangams.',
};

/** Official panchangams to compare with. Linked only; nothing is copied from them. */
const OFFICIAL = [
  { name: 'Rashtriya Panchang', by: 'Positional Astronomy Centre, India Meteorological Department (Govt. of India). Free PDFs in English, Hindi, Telugu, Kannada, Tamil and more.',
    href: 'https://packolkata.imd.gov.in/rashtriya-panchang-english.php' },
  { name: 'TTD Panchangam', by: 'Tirumala Tirupati Devasthanams e-books (Telugu).', href: 'https://ebooks.tirumala.org/' },
  { name: 'Sringeri Sharada Peetham Panchangam', by: 'Free PDFs in Telugu, Kannada and Tamil.', href: 'https://www.sringeri.net/gallery/downloadables/panchangam' },
];
export const DEFAULT_PLACE: PlaceHit = {
  id: 1269843, label: 'Hyderabad, Telangana, India', lat: 17.384, lon: 78.4564, tz: 'Asia/Kolkata',
};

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
  const { t, locale } = useI18n();
  const styleId = useId();
  const { settings, ready, update } = useSettings();
  // City and style come from Settings (D27); changing them here changes the settings too.
  const style = settings.panchStyle ?? STYLE_FOR[locale];
  const place = ready ? settings.homePlace ?? DEFAULT_PLACE : null;
  const [day, setDay] = useState('');
  const [data, setData] = useState<PanchangPayload | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(0);

  useEffect(() => {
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
    fetch(`/api/panchang?date=${day}&place=${place.id}&v=${PANCH_API_VERSION}`, { signal: ctl.signal })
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
    // place is rebuilt from settings on each render: only its id matters here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place?.id, day]);

  const chooseStyle = (s: PanchStyle) => void update({ panchStyle: s });
  const choosePlace = (p: PlaceHit | null) => {
    if (p) void update({ homePlace: p }); // keep showing the last city while the user types
  };

  if (!place || !day) return <p className="muted">{t.common.loading}</p>;

  return (
    <div className="panchang">
      <div className="panchang-controls">
        <PlaceSearch key={place.id} place={place} onChange={choosePlace} label={t.common.city} />
        <DayNav day={day} setDay={setDay} />
        <div className="field style-pick">
          <label htmlFor={styleId}>{t.panch.style}</label>
          <select id={styleId} value={style} onChange={(e) => chooseStyle(e.target.value as PanchStyle)}>
            {STYLES.map((s) => <option key={s} value={s}>{t.panch.styles[s]}</option>)}
          </select>
        </div>
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {data && data.response.panchang.date === day && data.place.id === place.id && (
        <Day p={data.response.panchang} placeLabel={data.place.label} now={now} dim={loading} style={style} />
      )}
      {loading && !data && <p className="muted">{t.common.computing}</p>}
    </div>
  );
}

function CalendarLine({ p, style }: { p: Panchang; style: PanchStyle }) {
  const { t, name } = useI18n();
  const y = p.year;
  const cal = p.calendars;
  // An engine older than D19 sends no calendars: the amanta line is shown rather than failing.
  const paksha = p.tithi[0].paksha === 'Shukla' ? t.panch.shukla : t.panch.krishna;
  const parts =
    cal && style === 'purnimanta'
      ? [t.panch.vikram(cal.purnimanta.vikram_samvat), t.panch.shakaYear(cal.purnimanta.shaka), name('ayana', y.ayana),
         `${t.panch.masam(name('masa', cal.purnimanta.masa), cal.purnimanta.adhika)} ${t.panch.purnimantaNote}`, paksha]
      : cal && style === 'tamil'
        ? [t.panch.tamilYear(name('samvatsara', cal.tamil.samvatsara)),
           t.panch.tamilDate(name('tamilMasa', cal.tamil.masa), cal.tamil.day), name('ayana', y.ayana), paksha]
        : [t.panch.samvatsaram(name('samvatsara', y.samvatsara)), name('ayana', y.ayana), t.panch.ruthu(name('ruthu', y.ruthu)),
           t.panch.masam(name('masa', y.masa), y.adhika), paksha];
  return <p className="calendar-line">{parts.join(' · ')}</p>;
}

function Day({ p, placeLabel, now, dim, style }: { p: Panchang; placeLabel: string; now: number; dim: boolean; style: PanchStyle }) {
  const { t, locale, name, rasi } = useI18n();
  const { clock, zone } = useClock();
  const title = useDayTitle();
  const { avoidRows, goodRows } = useTimeRows(p);
  const d = p.date;
  const isToday = Date.parse(p.sun.sunrise) <= now && now < Date.parse(p.sun.next_sunrise);
  const lagnaNow = isToday ? p.lagna?.find((l) => Date.parse(l.start) <= now && now < Date.parse(l.end)) : undefined;
  const current = isToday
    ? [...avoidRows.flatMap((r) => r.spans.filter((s) => isNow(s, now)).map(() => ({ kind: 'avoid', name: r.name }))),
       ...goodRows.flatMap((r) => r.spans.filter((s) => isNow(s, now)).map(() => ({ kind: 'good', name: r.name })))]
    : [];

  return (
    <article className={dim ? 'panchang-day dim' : 'panchang-day'} aria-busy={dim}>
      <header className="panchang-head">
        <h2>{title(p)}</h2>
        <p className="muted">
          {placeLabel} · {zone && zone !== p.place.zone
            ? <>{SET[locale].shownIn(zone, zoneOffset(zone, Date.parse(p.sun.sunrise)))} <Link href="/settings">{SET[locale].change}</Link></>
            : t.panch.localTimes(p.place.zone)}
        </p>
        <CalendarLine p={p} style={style} />
        <p className="source-line">
          <b>{t.panch.source}:</b>{' '}
          <span lang="en">
            calculated by Astromihira for {placeLabel} with the Swiss Ephemeris and Lahiri ayanamsa (the Government of
            India standard, also used by the Rashtriya Panchang). {t.panch.styles[style]}.
          </span>
        </p>
      </header>

      {isToday && (
        <p className={current.some((c) => c.kind === 'avoid') ? 'now-bar avoid' : current.length ? 'now-bar good' : 'now-bar'}>
          <b>{t.panch.rightNow}</b>{' '}
          {current.length ? current.map((c) => c.name).join(t.common.and) : t.panch.nothingRunning}
        </p>
      )}
      {isToday && lagnaNow && (
        <p className="lagna-now">{t.panch.lagnaNow(name('rasi', lagnaNow.name), clock(lagnaNow.end, d))}</p>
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
          <DayLimbs p={p} full />
        </div>
      </section>

      {p.lagna && (
        <section className="lagna-table">
          <h2>{t.panch.lagnaTitle}</h2>
          <p className="muted small">{t.panch.lagnaLead}</p>
          {p.lagna.length === 0 ? (
            <p className="muted">{t.panch.lagnaFar}</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th scope="col">{t.panch.lagnaCol.lagna}</th><th scope="col">{t.panch.lagnaCol.from}</th><th scope="col">{t.panch.lagnaCol.until}</th></tr>
                </thead>
                <tbody>
                  {p.lagna.map((l) => (
                    <tr key={l.start} className={lagnaNow?.start === l.start ? 'current' : undefined}>
                      <td>{locale === 'en' ? rasi(l.name) : name('rasi', l.name)}{lagnaNow?.start === l.start && <> <span className="badge">{t.common.now}</span></>}</td>
                      <td>{clock(l.start, d)}</td>
                      <td>{clock(l.end, d)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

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
          normal atmospheric refraction. Lahiri ayanamsa ({p.ayanamsa_degrees.toFixed(4)}°). {STYLE_NOTE[style]} Tithi,
          nakshatram, yogam, karanam and all the times are the same in every style; only the month and year names
          change. Rahu kalam, Durmuhurtam, Varjyam and Amrita kalam use the usual South Indian tables. Printed
          panchangams may differ by a minute or two; moonrise can differ by a few minutes.
        </p>
      </section>

      <details className="official">
        <summary>{t.panch.compare}</summary>
        <p lang="en" className="small muted">
          Astromihira does not copy from these; they are linked so you can check our numbers. A printed panchangam is
          made for one place, so its times can differ from your city by several minutes.
        </p>
        <ul lang="en">
          {OFFICIAL.map((o) => (
            <li key={o.href}>
              <a href={o.href} target="_blank" rel="noopener noreferrer">{o.name} ↗</a> <span className="muted small">{o.by}</span>
            </li>
          ))}
        </ul>
      </details>
    </article>
  );
}

/**
 * The day's panchangam limbs, each with its end time. `full` (the Daily Panchangam page) adds the
 * weekday and the Moon and Sun signs; without it (Your Day Today) it is tithi, nakshatram, yogam, karanam.
 */
export function DayLimbs({ p, full = false }: { p: Panchang; full?: boolean }) {
  const { t, locale, name } = useI18n();
  const d = p.date;
  const pakshaWord = (k: 'Shukla' | 'Krishna') => (k === 'Shukla' ? t.panch.shukla : t.panch.krishna).split(' ')[0];
  return (
    <table className="limbs">
      <tbody>
        <Limb label={t.panch.tithi} day={d}
          items={p.tithi.map((x) => ({ ...x, name: `${pakshaWord(x.paksha)} ${name('tithi', x.name)}` }))} />
        {full && (
          <tr>
            <th scope="row">{t.panch.vaaram}</th>
            <td>{locale === 'en' ? `${p.vara.name} (${p.vara.weekday})` : name('vara', p.vara.name)}</td>
          </tr>
        )}
        <Limb label={t.panch.nakshatram} day={d} items={p.nakshatra.map((x) => ({ ...x, name: name('nakshatra', x.name) }))} />
        <Limb label={t.panch.yogam} day={d} items={p.yoga.map((x) => ({ ...x, name: name('yoga', x.name) }))} />
        <Limb label={t.panch.karanam} day={d}
          items={p.karana.map((k) => ({ ...k, name: `${name('karana', k.name)}${k.is_vishti ? ` (${t.panch.bhadra})` : ''}` }))} />
        {full && <Limb label={t.panch.moonSign} day={d} items={p.moon_rasi.map((x) => ({ ...x, name: name('rasi', x.name) }))} />}
        {full && <Limb label={t.panch.sunSign} day={d} items={p.sun_rasi.map((x) => ({ ...x, name: name('rasi', x.name) }))} />}
      </tbody>
    </table>
  );
}

function Limb({ label, items, day }: { label: string; items: { name: string; end: string }[]; day: string }) {
  const { t, locale } = useI18n();
  const { clock } = useClock();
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
  const { clock } = useClock();
  const span = (s: Span, d: string) => `${clock(s.start, d)} – ${clock(s.end, d)}`;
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
  const { time } = useClock();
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
        <span style={{ left: 0 }}>{t.panch.sunrise} {time(p.sun.sunrise)}</span>
        <span style={{ left: `${sunset}%`, transform: 'translateX(-50%)' }}>{t.panch.sunset} {time(p.sun.sunset)}</span>
        <span style={{ right: 0 }}>{t.panch.nextSunrise} {time(p.sun.next_sunrise)}</span>
      </figcaption>
      <p className="legend small muted"><span className="key bad" /> {t.common.avoid} <span className="key good" /> {t.common.good}</p>
    </figure>
  );
}
