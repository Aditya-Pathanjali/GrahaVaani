'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { localToday, type PlaceHit } from '@/components/BirthFields';
import { DEFAULT_PLACE, PANCH_API_VERSION, useDayTitle, useTimeRows } from '@/components/PanchangView';
import { useI18n } from '@/lib/i18n/client';
import { HOME } from '@/lib/i18n/ui-home';
import type { Panchang, PanchangPayload, Span } from '@/lib/panchang-types';
import { ROUTES } from '@/lib/routes';
import { useClock, useSettings } from '@/lib/settings-client';

const CX = 200;
const CY = 196;
const R = 164;

/** A point on the sun's path: 0 is sunrise (left), 1 is sunset (right). */
function at(f: number): [number, number] {
  const a = Math.PI * (1 - f);
  return [CX + R * Math.cos(a), CY - R * Math.sin(a)];
}

function arc(from: number, to: number): string {
  const [x0, y0] = at(from);
  const [x1, y1] = at(to);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${R} ${R} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

/** Home page: today's panchangam for the home city from Settings (else `place`, else Hyderabad), with the sun on its path from sunrise to sunset. */
export function DayDial({ place = DEFAULT_PLACE }: { place?: PlaceHit }) {
  const { locale } = useI18n();
  const h = HOME[locale].dial;
  const { settings, ready } = useSettings();
  const placeId = ready ? (settings.homePlace ?? place).id : null;
  const [data, setData] = useState<PanchangPayload | null>(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(0);

  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!placeId) return;
    const ctl = new AbortController();
    setFailed(false);
    fetch(`/api/panchang?date=${localToday()}&place=${placeId}&v=${PANCH_API_VERSION}`, { signal: ctl.signal })
      .then((res) => (res.ok ? (res.json() as Promise<PanchangPayload>) : Promise.reject(new Error('panchang'))))
      .then(setData)
      .catch(() => { if (!ctl.signal.aborted) setFailed(true); });
    return () => ctl.abort();
  }, [placeId]);

  return (
    <section className="dial-card" aria-label={h.heading} aria-busy={!data && !failed}>
      {data ? <Reading p={data.response.panchang} city={data.place.label.split(',')[0]} now={now} /> : (
        <>
          <p className="dial-place"><b>{h.heading}</b></p>
          <svg className={failed ? 'dial' : 'dial waiting'} viewBox="0 0 400 216" aria-hidden="true">
            <path className="dial-track" d={arc(0, 1)} />
            <path className="dial-ground" d="M8 196H392" />
          </svg>
          <p className="dial-wait" role="status">{failed ? h.failed : h.waking}</p>
        </>
      )}
      <Link className="dial-more" href={ROUTES.panchangam.path}>{h.full}</Link>
    </section>
  );
}

function Reading({ p, city, now }: { p: Panchang; city: string; now: number }) {
  const { t, locale, name } = useI18n();
  const h = HOME[locale].dial;
  const { clock } = useClock();
  const title = useDayTitle();
  const { avoidRows, goodRows } = useTimeRows(p);
  const rise = Date.parse(p.sun.sunrise);
  const set = Date.parse(p.sun.sunset);
  const frac = (ms: number) => Math.min(1, Math.max(0, (ms - rise) / (set - rise)));
  const up = now >= rise && now <= set;
  const running = (s: Span) => Date.parse(s.start) <= now && now < Date.parse(s.end);
  const bad = avoidRows.filter((r) => r.spans.some(running)).map((r) => r.name);
  const good = goodRows.filter((r) => r.spans.some(running)).map((r) => r.name);
  const current = <T extends { end: string }>(xs: T[]): T => xs.find((x) => now < Date.parse(x.end)) ?? xs[xs.length - 1];
  const tithi = current(p.tithi);
  const star = current(p.nakshatra);
  const paksha = (tithi.paksha === 'Shukla' ? t.panch.shukla : t.panch.krishna).split(' ')[0];
  const span = (s: Span) => `${clock(s.start, p.date)} – ${clock(s.end, p.date)}`;
  const [sx, sy] = at(frac(now));
  const marks = (rows: typeof avoidRows, cls: string) => rows.flatMap((r) => r.spans.map((s) => {
    const a = frac(Date.parse(s.start));
    const b = frac(Date.parse(s.end));
    return b - a > 0.002
      ? <path key={r.name + s.start} className={`dial-mark ${cls}`} pathLength={1} d={arc(a, b)}><title>{`${r.name}: ${span(s)}`}</title></path>
      : null; // after sunset: shown on the full panchangam page
  }));

  return (
    <>
      <p className="dial-place"><b>{city}</b> <span>{title(p)}</span></p>
      <div className="dial-box">
        <svg className="dial" viewBox="0 0 400 216" role="img" aria-label={h.label}>
          <path className="dial-track" d={arc(0, 1)} />
          {marks(avoidRows, 'bad')}
          {marks(goodRows, 'good')}
          <path className="dial-ground" d="M8 196H392" />
          <g transform={`translate(${sx.toFixed(1)} ${sy.toFixed(1)})`}>
            <g className={up ? 'dial-sun' : 'dial-sun down'}>
              <circle r="13" />
              <path d="M0-21v4M0 17v4M-21 0h4M17 0h4M-14.8-14.8l2.8 2.8M12 12l2.8 2.8M-14.8 14.8l2.8-2.8M12-12l2.8-2.8" />
            </g>
          </g>
        </svg>
        <div className="dial-centre">
          <p className="dial-tithi">{paksha} {name('tithi', tithi.name)}</p>
          <p>{name('nakshatra', star.name)}</p>
        </div>
      </div>
      <p className="dial-ends">
        <span>{t.panch.sunrise} <b>{clock(p.sun.sunrise, p.date)}</b></span>
        <span>{t.panch.sunset} <b>{clock(p.sun.sunset, p.date)}</b></span>
      </p>
      <p className={`dial-now${bad.length ? ' bad' : good.length ? ' good' : ''}`}>
        {bad.length || good.length
          ? <><b>{t.panch.rightNow}</b> {[...bad, ...good].join(t.common.and)}</>
          : up ? <><b>{t.panch.rightNow}</b> {t.panch.nothingRunning}</> : now > set ? h.dayOver : h.beforeSunrise}
      </p>
      <dl className="dial-times">
        <div className="bad"><dt>{t.panch.rahu}</dt><dd>{span(p.avoid_times.rahu_kalam)}</dd></div>
        {p.good_times.abhijit
          ? <div className="good"><dt>{t.panch.abhijit}</dt><dd>{span(p.good_times.abhijit)}</dd></div>
          : p.good_times.amrita_kalam[0] && <div className="good"><dt>{t.panch.amrita}</dt><dd>{span(p.good_times.amrita_kalam[0])}</dd></div>}
      </dl>
    </>
  );
}
