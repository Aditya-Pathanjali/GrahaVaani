'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { localToday, PlaceSearch, type PlaceHit } from '@/components/BirthFields';
import { STORAGE_KEY } from '@/components/BirthForm';
import { addDays, clock, longDate, PLACE_KEY, TimeList, Timeline } from '@/components/PanchangView';
import type { StoredChart } from '@/lib/chart-types';
import { fmtDate, graha, ordinal, rasi } from '@/lib/glossary';
import type { Span } from '@/lib/panchang-types';
import { ROUTES } from '@/lib/routes';
import type { DayWindow, TodayPayload, Verdict } from '@/lib/today-types';

type Birth = { date: string; time: string; placeId: number; fold: 0 | 1 | null; place: PlaceHit };

const VERDICT: Record<Verdict, { title: string; te: string; line: string }> = {
  good: { title: 'A good day', te: 'మంచి రోజు', line: 'Both checks are in your favour. A fine day to begin things.' },
  mixed: { title: 'A mixed day', te: 'మిశ్రమ ఫలితం', line: 'One check helps, one does not. Routine work is fine; choose big starts with care.' },
  careful: { title: 'Go gently today', te: 'జాగ్రత్త', line: 'The day does not support you much. Keep plans light and postpone big decisions if you can.' },
};

function readBirth(): Birth | 'missing' | 'old' {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return 'missing';
    const b = (JSON.parse(raw) as StoredChart).birth;
    if (!b?.placeId) return 'old';
    return {
      date: b.date, time: b.time, placeId: b.placeId, fold: b.fold ?? null,
      place: { id: b.placeId, label: b.place, lat: b.lat, lon: b.lon, tz: b.zone },
    };
  } catch {
    return 'missing';
  }
}

export function TodayView() {
  const [birth, setBirth] = useState<Birth | 'missing' | 'old' | null>(null);
  const [city, setCity] = useState<PlaceHit | null>(null);
  const [day, setDay] = useState('');
  const [data, setData] = useState<TodayPayload | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const b = readBirth();
    setBirth(b);
    let c: PlaceHit | null = typeof b === 'object' ? b.place : null;
    try {
      const saved = localStorage.getItem(PLACE_KEY);
      if (saved) c = JSON.parse(saved) as PlaceHit;
    } catch {
      // use the birth city
    }
    setCity(c);
    setDay(localToday());
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!birth || typeof birth !== 'object' || !city || !day) return;
    const ctl = new AbortController();
    setLoading(true);
    setError('');
    fetch('/api/today', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        birth: { date: birth.date, time: birth.time, placeId: birth.placeId, fold: birth.fold },
        day,
        cityId: city.id,
      }),
      signal: ctl.signal,
    })
      .then(async (res) => {
        const body = (await res.json()) as TodayPayload & { message?: string };
        if (!res.ok) throw new Error(body.message ?? 'The reading could not be computed.');
        setData(body);
      })
      .catch((e: unknown) => {
        if ((e as Error).name === 'AbortError') return;
        setData(null);
        setError((e as Error).message || 'Network problem. Please try again.');
      })
      .finally(() => { if (!ctl.signal.aborted) setLoading(false); });
    return () => ctl.abort();
  }, [birth, city, day]);

  function chooseCity(p: PlaceHit | null) {
    if (!p) return;
    setCity(p);
    try {
      localStorage.setItem(PLACE_KEY, JSON.stringify(p));
    } catch {
      // not remembered; still works
    }
  }

  if (birth === null) return <p className="muted">Loading…</p>;
  if (birth === 'missing' || birth === 'old') {
    return (
      <div className="notice">
        <p>
          {birth === 'old'
            ? 'Please enter your birth details once more so the reading can use your birth city.'
            : 'Enter your birth details first. They stay in this browser tab only and are never stored on our server.'}
        </p>
        <Link className="cta" href={`${ROUTES.birth.path}?next=today`}>Enter birth details</Link>
      </div>
    );
  }

  const shown = data && data.response.panchang.date === day && data.place.id === city?.id ? data : null;
  return (
    <div className="panchang today">
      <div className="panchang-controls">
        {city && <PlaceSearch key={city.id} place={city} onChange={chooseCity} label="Where are you today?" />}
        <div className="field">
          <label htmlFor="t-date">Day</label>
          <input id="t-date" type="date" value={day} min={birth.date} max="2100-12-31"
            onChange={(e) => e.target.value && setDay(e.target.value)} />
        </div>
        <div className="day-nav" role="group" aria-label="Change day">
          <button type="button" onClick={() => setDay(addDays(day, -1))}>← Previous</button>
          <button type="button" onClick={() => setDay(localToday())}>Today</button>
          <button type="button" onClick={() => setDay(addDays(day, 1))}>Next →</button>
        </div>
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {shown && <Reading payload={shown} now={now} dim={loading} birthDate={birth.date} />}
      {loading && !shown && <p className="muted">Reading the day…</p>}
    </div>
  );
}

function Reading({ payload, now, dim, birthDate }: { payload: TodayPayload; now: number; dim: boolean; birthDate: string }) {
  const { reading: r, panchang: p } = payload.response;
  const d = p.date;
  const v = VERDICT[r.headline.verdict];
  const isToday = Date.parse(p.sun.sunrise) <= now && now < Date.parse(p.sun.next_sunrise);
  const a = p.avoid_times;
  const nowWindow = isToday ? r.windows.find((w) => Date.parse(w.start) <= now && now < Date.parse(w.end)) : undefined;

  const avoidRows: { name: string; te: string; spans: Span[]; note?: string }[] = [
    { name: 'Rahu kalam', te: 'రాహు కాలం', spans: [a.rahu_kalam] },
    { name: 'Yamagandam', te: 'యమగండం', spans: [a.yamagandam] },
    { name: 'Gulika kalam', te: 'గుళిక కాలం', spans: [a.gulika_kalam] },
    { name: 'Durmuhurtam', te: 'దుర్ముహూర్తం', spans: a.durmuhurtam },
    { name: 'Varjyam', te: 'వర్జ్యం', spans: a.varjyam, note: a.varjyam.length ? undefined : 'None today' },
  ];
  const goodRows: { name: string; te: string; spans: Span[]; note?: string }[] = [
    { name: 'Abhijit muhurtam', te: 'అభిజిత్', spans: p.good_times.abhijit ? [p.good_times.abhijit] : [],
      note: p.good_times.abhijit ? undefined : 'Not observed on Wednesdays' },
    { name: 'Amrita kalam', te: 'అమృత కాలం', spans: p.good_times.amrita_kalam,
      note: p.good_times.amrita_kalam.length ? undefined : 'None today' },
  ];

  return (
    <article className={dim ? 'panchang-day dim' : 'panchang-day'} aria-busy={dim}>
      <header className="panchang-head">
        <h2>{p.vara.name}, {longDate(d)}</h2>
        <p className="muted">
          For birth star {r.janma.nakshatra} pada {r.janma.pada}, Moon sign {rasi(r.janma.rasi)} · times for {payload.place.label}
        </p>
      </header>

      <section className={`verdict-card ${r.headline.verdict}`}>
        <p className="verdict-title">{v.title} <span lang="te">{v.te}</span></p>
        <p>{v.line}</p>
        {r.windows.length > 1 && (
          <p className="small muted">
            Based on {clock(r.headline.window_start, d)} – {clock(r.headline.window_end, d)}, which covers most of the
            daylight. The Moon changes during the day; see below.
          </p>
        )}
      </section>

      {r.chandrashtamam_today && (
        <p className="notice"><b>Chandrashtamam</b> <span lang="te">చంద్రాష్టమం</span> today: the Moon passes the 8th sign
          from your Moon sign. Families usually avoid new beginnings, travel starts and important talks in this period.</p>
      )}

      <section>
        <h2>Why</h2>
        <div className="windows">
          {r.windows.map((w, i) => (
            <WindowCard key={w.start} w={w} day={d} first={i === 0} last={i === r.windows.length - 1}
              current={nowWindow?.start === w.start} />
          ))}
        </div>
      </section>

      <Timeline p={p} now={isToday ? now : null} />
      <section className="two-col">
        <div>
          <h2>Times to avoid</h2>
          <TimeList rows={avoidRows} day={d} now={isToday ? now : null} kind="bad" />
        </div>
        <div>
          <h2>Good times</h2>
          <TimeList rows={goodRows} day={d} now={isToday ? now : null} kind="good" />
        </div>
      </section>

      {r.dasa && (
        <section>
          <h2>Your dasa now <span lang="te">దశ</span></h2>
          <ul className="checks">
            <li className="neutral"><b>Maha dasa:</b> {graha(r.dasa.maha.lord)} · until {fmtDate(r.dasa.maha.end)}</li>
            <li className="neutral"><b>Antar dasa:</b> {graha(r.dasa.antar.lord)} · until {fmtDate(r.dasa.antar.end)}
              {r.next_antar && <span className="muted"> · then {graha(r.next_antar.lord)}</span>}</li>
            {r.dasa.pratyantara && (
              <li className="neutral"><b>Pratyantara:</b> {graha(r.dasa.pratyantara.lord)} · until {fmtDate(r.dasa.pratyantara.end)}</li>
            )}
          </ul>
        </section>
      )}

      <section>
        <h2>Slow planets from your Moon sign</h2>
        {r.gochara.shani_status && r.gochara.shani_status !== 'None' && (
          <p className="notice"><b>{r.gochara.shani_status}</b> is running: Shani is {ordinal(r.gochara.Shani.house_from_janma_rasi)} from your Moon sign. Expect slower results and more effort; steady routine helps.</p>
        )}
        <ul className="plain">
          {(['Shani', 'Guruvu', 'Rahuvu', 'Ketuvu'] as const).map((g) => (
            <li key={g}>
              {graha(g)} in {rasi(r.gochara[g].rasi)}{r.gochara[g].vakram ? ' (vakri)' : ''}:{' '}
              {ordinal(r.gochara[g].house_from_janma_rasi)} from your Moon sign
            </li>
          ))}
        </ul>
        <p className="hint">
          These move slowly and colour months, not single days. See the <Link href={ROUTES.chart.path}>full chart</Link> for details.
        </p>
      </section>

      <section className="method">
        <h2>How this was worked out</h2>
        <p>
          Tarabalam counts from your birth star to the day&apos;s star: Sampat, Kshema, Sadhana, Mitra and Parama Mitra
          are good; Vipat, Pratyak and Naidhana are not; your own star (Janma) is mixed. Chandrabalam counts from your
          Moon sign to the day&apos;s Moon sign: 1st, 3rd, 6th, 7th, 10th and 11th are good; 8th is Chandrashtamam.
          The day runs from sunrise to the next sunrise in your city. Born {fmtDate(birthDate)}; your details stay in
          this browser tab only.
        </p>
      </section>
    </article>
  );
}

const sentence = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

function WindowCard({ w, day, first, last, current }: { w: DayWindow; day: string; first: boolean; last: boolean; current: boolean }) {
  const when = first && last ? 'All day' : first ? `Until ${clock(w.end, day)}` : last ? `From ${clock(w.start, day)}` : `${clock(w.start, day)} – ${clock(w.end, day)}`;
  return (
    <div className={`window ${w.verdict}`}>
      <p className="window-head">
        <b>{when}</b>{current && <span className="badge">now</span>}
        <span className={`chip ${w.verdict}`}>{VERDICT[w.verdict].title}</span>
      </p>
      <p className="small muted">Moon in {w.moon_nakshatra}, {rasi(w.moon_rasi)}</p>
      <ul className="plain small">
        <li><b>Tarabalam:</b> {w.tara.name}, the {ordinal(w.tara.count)} star from yours. {sentence(w.tara.note.replace(/^[^:]+tara: /, ''))}</li>
        <li><b>Chandrabalam:</b> {w.chandra.note}</li>
      </ul>
    </div>
  );
}
