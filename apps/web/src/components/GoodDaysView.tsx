'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import { localToday, PlaceSearch, type PlaceHit } from '@/components/BirthFields';
import { BirthForm } from '@/components/BirthForm';
import { SampleChart } from '@/components/SampleChart';
import { fmtClock, ProfileSwitcher } from '@/components/ProfilesManager';
import { birthFrom, readBirth, type Birth } from '@/components/TodayView';
import { profilePlace, useAccount } from '@/lib/account-client';
import type { StoredChart } from '@/lib/chart-types';
import { fmtDate } from '@/lib/glossary';
import { useI18n } from '@/lib/i18n/client';
import { ASK } from '@/lib/i18n/ui-ask';
import { GOOD, type ActivityKey } from '@/lib/i18n/ui-good';
import { ACTIVITIES, type Activity, type GoodDay, type GoodDaysPayload } from '@/lib/muhurtam-types';
import { ROUTES } from '@/lib/routes';
import { useClock, useSettings } from '@/lib/settings-client';

const RANGES = [30, 60, 90, 180];
/** Occasions offered in the list; gruhapravesam, annaprasana and aksharabhyasam are left out (owner, 2026-12-19). */
const HIDDEN: Activity[] = ['gruhapravesam', 'annaprasana', 'aksharabhyasam'];
const SHOWN = ACTIVITIES.filter((k) => !HIDDEN.includes(k));

/** "Your Good Days" (decision D29, personal mode): the coming days that suit the person, with their good hours. */
export function GoodDaysView() {
  const { locale, a, longDate } = useI18n();
  const g = GOOD[locale];
  const { me, active } = useAccount();
  const { settings, ready } = useSettings();
  const [guest, setGuest] = useState<Birth | 'missing' | 'old' | null>(null);
  const profileBirth = useMemo<Birth | null>(() => active && {
    name: active.name, date: active.date, time: active.time, placeId: active.placeId, fold: active.fold, place: profilePlace(active),
  }, [active]);
  const birth = profileBirth ?? (me ? 'missing' : guest);
  const [activity, setActivity] = useState<ActivityKey>('any');
  const [city, setCity] = useState<PlaceHit | null>(null);
  const [days, setDays] = useState(60);
  const [start, setStart] = useState('');
  const [sort, setSort] = useState<'best' | 'date'>('date');
  const [data, setData] = useState<GoodDaysPayload | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<'new' | 'edit' | null>(null);

  useEffect(() => {
    if (!ready) return;
    const b = readBirth();
    setGuest(b);
    setCity(settings.homePlace ?? (active ? profilePlace(active) : typeof b === 'object' ? b.place : null));
    setStart(localToday());
    // Ask links here with ?activity=…
    const wanted = new URLSearchParams(window.location.search).get('activity');
    if (wanted && (SHOWN as readonly string[]).includes(wanted)) setActivity(wanted as Activity);
    // Runs once, when this browser's settings have been read.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  useEffect(() => {
    if (!birth || typeof birth !== 'object' || !city || !start) return;
    const ctl = new AbortController();
    setLoading(true);
    setError('');
    fetch('/api/good-days', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        birth: { date: birth.date, time: birth.time, placeId: birth.placeId, fold: birth.fold },
        start, days, cityId: city.id,
        ...(activity !== 'any' ? { activity } : {}),
      }),
      signal: ctl.signal,
    })
      .then(async (res) => {
        const body = (await res.json().catch(() => null)) as (GoodDaysPayload & { message?: string }) | null;
        if (!res.ok || !body) throw new Error((res.status < 500 && body?.message) || 'failed');
        setData(body);
      })
      .catch((e: unknown) => {
        if ((e as Error).name === 'AbortError') return;
        setData(null);
        // Never show a parser or server message: a plain "try again" in the page language.
        setError((e as Error).message === 'failed' || (e as TypeError).name === 'TypeError' ? ASK[locale].failed : (e as Error).message);
      })
      .finally(() => { if (!ctl.signal.aborted) setLoading(false); });
    return () => ctl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [birth, city, start, days, activity]);

  if (birth === null) return <p className="muted">{g.working}</p>;
  if (me && !active) {
    return (
      <div className="notice">
        <p>{a.profiles.noProfileYet}</p>
        <Link className="cta" href={ROUTES.profiles.path}>{a.profiles.addFirst}</Link>
      </div>
    );
  }
  function applyDetails(chart: StoredChart) {
    const b = birthFrom(chart);
    if (typeof b === 'object') {
      setGuest(b);
      setEditing(null);
      if (!city) setCity(b.place);
    }
  }
  if (birth === 'missing' || birth === 'old' || editing) {
    const current = typeof birth === 'object' && editing === 'edit' ? birth : null;
    return (
      <div className="form-beside">
        <div className="panel">
          <h2>{editing === 'new' ? a.profiles.anotherPerson : editing === 'edit' ? a.profiles.editDetails : g.enterBirth}</h2>
          <BirthForm key={editing ?? 'first'} onSaved={applyDetails} submitLabel={a.profiles.showReading}
            initial={current ? { name: current.name, date: current.date, time: current.time, place: current.place } : undefined} />
          {editing && <button type="button" className="secondary" onClick={() => setEditing(null)}>{a.profiles.cancel}</button>}
          <p className="hint">{a.profiles.guestNote} <Link href="/signup">{a.nav.signUp}</Link> · <Link href="/login?next=/good-days">{a.nav.signIn}</Link></p>
        </div>
        <SampleChart />
      </div>
    );
  }

  const r = data?.response;
  return (
    <div className="good-days">
      {active ? (
        <ProfileSwitcher label={a.profiles.readingFor} />
      ) : (
        <div className="profile-switcher guest-birth">
          <p><b>{a.profiles.readingFor}:</b> {birth.name ? <><b>{birth.name}</b>, </> : null}{fmtDate(birth.date)} · {fmtClock(birth.time)} · {birth.place.label}</p>
          <div className="guest-actions">
            <button type="button" className="link-button" onClick={() => setEditing('edit')}>{a.profiles.editDetails}</button>
            <button type="button" className="link-button" onClick={() => setEditing('new')}>{a.profiles.anotherPerson}</button>
          </div>
        </div>
      )}

      <div className="good-controls">
        <label>
          <span>{g.forLabel}</span>
          <select value={activity} onChange={(e) => setActivity(e.target.value as ActivityKey)}>
            {(['any', ...SHOWN] as ActivityKey[]).map((k) => <option key={k} value={k}>{g.activities[k]}</option>)}
          </select>
        </label>
        <label>
          <span>{g.rangeLabel}</span>
          <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
            {RANGES.map((n) => <option key={n} value={n}>{g.rangeDays(n)}</option>)}
          </select>
        </label>
        {city && <PlaceSearch key={city.id} place={city} onChange={(p) => p && setCity(p)} label={g.placeLabel} />}
      </div>

      <div className="notice"><p>{g.note}</p></div>

      <section>
        <h2>{g.checkedTitle}</h2>
        <ul className="checks">{g.checks.map((c) => <li key={c} className="good">{c}</li>)}</ul>
      </section>

      {error && <p className="error" role="alert">{error}</p>}
      {loading && !r && <p className="muted">{g.working}</p>}

      {r && (
        <div className={loading ? 'dim' : undefined} aria-busy={loading}>
          <div className="good-summary">
            <h2>{r.suitable.length ? g.found(r.suitable.length, r.days) : g.none}</h2>
            {r.suitable.length > 1 && (
              <div className="good-sort" role="group">
                <button type="button" className={sort === 'date' ? 'pill primary' : 'pill'} onClick={() => setSort('date')}>{g.sortDate}</button>
                <button type="button" className={sort === 'best' ? 'pill primary' : 'pill'} onClick={() => setSort('best')}>{g.sortBest}</button>
              </div>
            )}
          </div>
          <ol className="good-list">
            {(sort === 'best' ? r.suitable : [...r.suitable].sort((x, y) => x.date.localeCompare(y.date))).map((d) => (
              <DayCard key={d.date} day={d} title={longDate(d.date)} />
            ))}
          </ol>

          {r.eclipses.length > 0 && (
            <section>
              <h2>{g.eclipses}</h2>
              <ul>{r.eclipses.map((e) => <li key={e.start}>{g.eclipse(e.body, longDate(e.start.slice(0, 10)))}</li>)}</ul>
            </section>
          )}
          <LeftOut list={r.not_suitable} />
        </div>
      )}
    </div>
  );
}

function DayCard({ day, title }: { day: GoodDay; title: string }) {
  const { locale, name, rasi } = useI18n();
  const { clock } = useClock();
  const g = GOOD[locale];
  return (
    <li className="good-day">
      <h3>{title}</h3>
      <p className="small muted">{g.goodHours}</p>
      <ul>
        {day.windows.map((w) => (
          <li key={w.start}>
            <b>{clock(w.start, day.date)} – {clock(w.end, day.date)}</b>
            {w.good_time_overlap && <span className="badge good">{g.bonus}</span>}
            <span className="small muted"> · {g.atMiddle}: {[
              w.tithi && name('tithi', w.tithi), w.nakshatra && name('nakshatra', w.nakshatra), w.lagna && rasi(w.lagna),
            ].filter(Boolean).join(' · ')}</span>
          </li>
        ))}
      </ul>
    </li>
  );
}

function LeftOut({ list }: { list: { date: string; failed: string[] }[] }) {
  const { locale } = useI18n();
  const g = GOOD[locale];
  if (!list.length) return null;
  const count = new Map<string, number>();
  for (const d of list) {
    for (const f of new Set(d.failed.map((x) => (x in g.reasons ? x : 'other')))) count.set(f, (count.get(f) ?? 0) + 1);
  }
  return (
    <section>
      <h2>{g.leftOut}</h2>
      <ul className="checks">
        {[...count.entries()].sort((x, y) => y[1] - x[1]).map(([code, n]) => (
          <li key={code} className="neutral">{g.reasons[code]}: {n}</li>
        ))}
      </ul>
    </section>
  );
}
