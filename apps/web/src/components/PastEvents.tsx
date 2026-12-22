import { useEffect, useMemo, useState } from 'react';

import { NowList, PeriodList, months } from '@/components/PredictionParts';
import { postJson } from '@/lib/account-client';
import type { AreaId, Period, PredictionDetail } from '@/lib/predictions-types';

type Choice = { from: string; to: string };
type Loaded = { key: string; data: PredictionDetail } | { key: string; error: string } | null;

const DAY = 86_400_000;
/** The engine scans the past in blocks of 1461 days counted back from today, so these ranges cost one scan each. */
const BLOCK = 1461;

const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** The day this person reaches an age. Matches the engine: 1 March for people born on 29 February. */
function birthday(birth: string, age: number): string {
  const day = `${Number(birth.slice(0, 4)) + age}${birth.slice(4)}`;
  return iso(Date.parse(day)) === day ? day : `${day.slice(0, 4)}-03-01`;
}

/** Four years at a time, back to birth, or to adult age for career, love and marriage. */
function choices(area: AreaId, birth: { date: string; today: string; gender?: string }): Choice[] {
  const age = area === 'marriage' && birth.gender === 'male' ? 21 : area === 'career' || area === 'love' || area === 'marriage' ? 18 : 0;
  const first = Date.parse(age ? birthday(birth.date, age) : birth.date);
  const out: Choice[] = [];
  for (let end = Date.parse(birth.today); end - first >= 90 * DAY; end -= BLOCK * DAY) {
    out.push({ from: iso(Math.max(first, end - BLOCK * DAY)), to: iso(end - DAY) });
  }
  return out;
}

/** Closed until the reader opens it: what the chart marks in earlier years, to compare with real life (decision D34). */
export function PastEvents({ body, areas }: { body: string; areas: { id: AreaId; title: string }[] }) {
  const birth = useMemo(() => JSON.parse(body) as { date: string; today: string; gender?: string }, [body]);
  const [open, setOpen] = useState(false);
  const [area, setArea] = useState<AreaId>((areas.find((a) => a.id === 'career' && choices('career', birth).length > 0) ?? areas.find((a) => a.id === 'education') ?? areas[0]).id);
  const [index, setIndex] = useState(0);
  const [got, setGot] = useState<Loaded>(null);
  const [retry, setRetry] = useState(0);

  const times = choices(area, birth);
  const when = times[index];
  const key = open && when ? `${area}|${when.from}|${when.to}|${retry}` : '';

  useEffect(() => {
    if (!key) return;
    let live = true;
    const [id, from, to] = key.split('|');
    postJson<PredictionDetail>(`/api/predictions/${id}`, { ...JSON.parse(body), when: { from, to } }).then((res) => {
      if (live) setGot(res.ok ? { key, data: res.data } : { key, error: res.data.message ?? 'The past could not be worked out just now.' });
    });
    return () => { live = false; };
  }, [key, body]);

  const shown = got?.key === key ? got : null;
  return (
    <details className="panel pred-past" lang="en" onToggle={(e) => { if (e.target === e.currentTarget) setOpen(e.currentTarget.open); }}>
      <summary><b>Past events</b><span>Check the chart against what has already happened</span></summary>
      <div className="pred-past-pick">
        {areas.length > 1 && (
          <label>Life area
            <select value={area} onChange={(e) => { setArea(e.target.value as AreaId); setIndex(0); }}>
              {areas.map((a) => <option key={a.id} value={a.id}>{a.id === 'now' ? 'Dasas and planet moves' : a.title}</option>)}
            </select>
          </label>
        )}
        {times.length > 0 && (
          <label>Years
            <select value={index} onChange={(e) => setIndex(Number(e.target.value))}>
              {times.map((c, i) => <option key={c.from} value={i}>{months(c.from, c.to)}</option>)}
            </select>
          </label>
        )}
      </div>
      {!when ? <p>{area === 'career' || area === 'love' || area === 'marriage' ? 'Career, love and marriage dates start at adult age, so there is no past to check yet.' : 'There is no past to check yet.'}</p>
        : !open ? null
          : !shown ? <p className="placeholder" role="status">Looking at those years. This can take a few seconds.</p>
            : 'error' in shown || !shown.data.asked || shown.data.asked.failed ? (
              <><p className="error" role="alert">{'error' in shown ? shown.error : 'The past could not be worked out just now.'}</p>
                <button type="button" className="secondary" onClick={() => setRetry((n) => n + 1)}>Try again</button></>
            ) : <Result d={shown.data} />}
    </details>
  );
}

function Result({ d }: { d: PredictionDetail }) {
  const a = d.asked!;
  const seen = new Set<string>();
  const found: Period[] = a.events.filter((e) => e.mark !== 'none').flatMap((e) => e.periods)
    .filter((x) => x.to <= a.to) // a period that is still running is shown under "Right now"
    .filter((x) => { const k = x.from + x.to + x.label; return seen.has(k) ? false : (seen.add(k), true); })
    .sort((x, y) => y.from.localeCompare(x.from));
  const dasas = a.then.filter((n) => n.level !== 'Transit').sort((x, y) => (y.from ?? '').localeCompare(x.from ?? ''));
  const moves = a.then.filter((n) => n.level === 'Transit').sort((x, y) => (y.from ?? '').localeCompare(x.from ?? ''));

  if (d.area.id === 'now') {
    const phases = (d.area.past_phases ?? []).filter((n) => (n.from ?? '') <= a.to && n.until >= a.from);
    return (
      <>
        <h3>Dasas in those years</h3><NowList items={dasas} />
        {phases.length > 0 && <><h3>Saturn phases</h3><NowList items={phases} /></>}
        {moves.length > 0 && <><h3>Guruvu (Jupiter) and Shani (Saturn)</h3><NowList items={moves} /></>}
      </>
    );
  }
  return (
    <>
      {found.length > 0 ? <PeriodList items={found} /> : <p>Nothing stands out for this area in those years.</p>}
      <p className="hint">These are times the chart marks, not proof that something happened. If a real event is missing, the chart missed it, or the birth time may be a little off.</p>
      {dasas.length > 0 && <details className="pred-why"><summary>Dasas running in those years</summary><NowList items={dasas} /></details>}
    </>
  );
}
