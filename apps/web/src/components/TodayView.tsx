'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import { localToday, PlaceSearch, type PlaceHit } from '@/components/BirthFields';
import { BirthForm, STORAGE_KEY } from '@/components/BirthForm';
import { DayAlerts } from '@/components/DayAlerts';
import { DayLimbs, DayNav, TimeList, Timeline, useDayTitle, useTimeRows } from '@/components/PanchangView';
import { fmtClock, ProfileSwitcher } from '@/components/ProfilesManager';
import { SampleChart } from '@/components/SampleChart';
import { profilePlace, useAccount } from '@/lib/account-client';
import type { StoredChart } from '@/lib/chart-types';
import { fmtDate, ordinal } from '@/lib/glossary';
import { useI18n } from '@/lib/i18n/client';
import { SET } from '@/lib/i18n/ui-settings';
import { ROUTES } from '@/lib/routes';
import { useClock, useSettings, zoneOffset } from '@/lib/settings-client';
import type { DayReading, DayWindow, Quality, TodayPayload } from '@/lib/today-types';

export type Birth = { name?: string; date: string; time: string; placeId: number; fold: 0 | 1 | null; place: PlaceHit };

export function readBirth(): Birth | 'missing' | 'old' {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return 'missing';
    return birthFrom(JSON.parse(raw) as StoredChart);
  } catch {
    return 'missing';
  }
}

export function birthFrom(chart: StoredChart): Birth | 'old' {
  const b = chart?.birth;
  if (!b?.placeId) return 'old';
  return {
    name: b.name, date: b.date, time: b.time, placeId: b.placeId, fold: b.fold ?? null,
    place: { id: b.placeId, label: b.place, lat: b.lat, lon: b.lon, tz: b.zone },
  };
}

export function TodayView() {
  const { t, a } = useI18n();
  const { me, active } = useAccount();
  const { settings, ready, update: updateSettings } = useSettings();
  const [guest, setGuest] = useState<Birth | 'missing' | 'old' | null>(null);
  // A saved profile (signed in) wins over details typed in this tab.
  const profileBirth = useMemo<Birth | null>(() => active && {
    date: active.date, time: active.time, placeId: active.placeId, fold: active.fold, place: profilePlace(active),
  }, [active]);
  const birth = profileBirth ?? (me ? 'missing' : guest);
  const [city, setCity] = useState<PlaceHit | null>(null);
  const [day, setDay] = useState('');
  const [data, setData] = useState<TodayPayload | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(0);
  /** Guest only: the birth form is open, empty ('new') or filled with the current details ('edit'). */
  const [editing, setEditing] = useState<'new' | 'edit' | null>(null);

  useEffect(() => {
    if (!ready) return;
    const b = readBirth();
    setGuest(b);
    // The home city from Settings (D27), else the birth city.
    setCity(settings.homePlace ?? (active ? profilePlace(active) : typeof b === 'object' ? b.place : null));
    setDay(localToday());
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
    // Runs once, when this browser's settings have been read.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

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
    void updateSettings({ homePlace: p });
  }

  if (birth === null) return <p className="muted">{t.common.loading}</p>;
  if (me && !active) {
    return (
      <div className="notice">
        <p>{a.profiles.noProfileYet}</p>
        <Link className="cta" href={ROUTES.profiles.path}>{a.profiles.addFirst}</Link>
      </div>
    );
  }
  // Guest: details typed here replace the ones kept in this browser tab.
  function applyDetails(chart: StoredChart) {
    const b = birthFrom(chart);
    if (typeof b === 'object') {
      setGuest(b);
      setEditing(null);
      // A first-time visitor has no city yet: use the birth city until they pick another.
      if (!city) setCity(b.place);
      window.scrollTo(0, 0);
    }
  }
  if (birth === 'missing' || birth === 'old' || editing) {
    const current = typeof birth === 'object' && editing === 'edit' ? birth : null;
    return (
      <div className="form-beside">
        <div className="panel">
          <h2>{editing === 'new' ? a.profiles.anotherPerson : editing === 'edit' ? a.profiles.editDetails : t.today.enterBirth}</h2>
          {!editing && <p className="muted">{birth === 'old' ? t.today.enterAgain : t.today.enterFirst}</p>}
          <BirthForm key={editing ?? 'first'} onSaved={applyDetails} submitLabel={a.profiles.showReading}
            initial={current ? { name: current.name, date: current.date, time: current.time, place: current.place } : undefined} />
          {editing && <button type="button" className="secondary" onClick={() => setEditing(null)}>{a.profiles.cancel}</button>}
          <p className="hint">{a.profiles.guestNote} <Link href="/signup">{a.nav.signUp}</Link> · <Link href="/login?next=/today">{a.nav.signIn}</Link></p>
        </div>
        <SampleChart />
      </div>
    );
  }

  const shown = data && data.response.panchang.date === day && data.place.id === city?.id ? data : null;
  return (
    <div className="panchang today">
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
      <div className="panchang-controls">
        {city && <PlaceSearch key={city.id} place={city} onChange={chooseCity} label={t.today.whereToday} />}
        <DayNav day={day} setDay={setDay} min={birth.date} />
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {shown && <Reading payload={shown} now={now} dim={loading} birthDate={birth.date} />}
      {loading && !shown && <p className="muted">{t.today.readingDay}</p>}
      {!me && shown && (
        <div className="save-nudge">
          <p>{a.profiles.saveNudge}</p>
          <Link className="pill primary" href="/signup">{a.nav.signUp}</Link>
        </div>
      )}
    </div>
  );
}

function Reading({ payload, now, dim, birthDate }: { payload: TodayPayload; now: number; dim: boolean; birthDate: string }) {
  const { clock, zone } = useClock();
  const { t, locale, name, rasi, graha } = useI18n();
  const title = useDayTitle();
  const { reading: r, panchang: p } = payload.response;
  const { avoidRows, goodRows } = useTimeRows(p);
  const d = p.date;
  const v = t.today.verdict[r.headline.verdict];
  const isToday = Date.parse(p.sun.sunrise) <= now && now < Date.parse(p.sun.next_sunrise);
  const nowWindow = isToday ? r.windows.find((w) => Date.parse(w.start) <= now && now < Date.parse(w.end)) : undefined;
  const until = (iso: string) => t.today.untilT(fmtDate(iso));

  return (
    <article className={dim ? 'panchang-day dim' : 'panchang-day'} aria-busy={dim}>
      <header className="panchang-head">
        <h2>{title(p)}</h2>
        <p className="muted">
          {t.today.birthLine(name('nakshatra', r.janma.nakshatra), r.janma.pada, rasi(r.janma.rasi), payload.place.label)}
          {zone && zone !== p.place.zone && <> · {SET[locale].shownIn(zone, zoneOffset(zone, Date.parse(p.sun.sunrise)))} <Link href="/settings">{SET[locale].change}</Link></>}
        </p>
      </header>

      <section className={`verdict-card ${r.headline.verdict}`}>
        <p className="verdict-title">{v.title}</p>
        <p>{v.line}</p>
        {r.windows.length > 1 && (
          <p className="small muted">
            {t.today.basedOn(`${clock(r.headline.window_start, d)} – ${clock(r.headline.window_end, d)}`)}
          </p>
        )}
      </section>

      {r.chandrashtamam_today && (
        <div className="notice">
          <p><b>{t.today.chandrashtamam}</b></p>
          <p lang="en" className="small">The Moon passes the 8th sign from your Moon sign. Families usually avoid new
            beginnings, travel starts and important talks in this period.</p>
        </div>
      )}

      {isToday && <DayAlerts payload={payload} />}

      <section>
        <h2>{t.panch.limbs}</h2>
        <div className="table-wrap"><DayLimbs p={p} /></div>
        <p className="small"><Link href={ROUTES.panchangam.path}>{t.nav.panchangam} →</Link></p>
      </section>

      <TaraSection r={r} day={d} />

      <section>
        <h2>{t.today.why}</h2>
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
          <h2>{t.panch.timesToAvoid}</h2>
          <TimeList rows={avoidRows} day={d} now={isToday ? now : null} kind="bad" />
        </div>
        <div>
          <h2>{t.panch.goodTimes}</h2>
          <TimeList rows={goodRows} day={d} now={isToday ? now : null} kind="good" />
        </div>
      </section>

      {r.dasa && (
        <section>
          <h2>{t.today.dasaNow}</h2>
          <ul className="checks">
            <li className="neutral"><b>{t.today.maha}:</b> {graha(r.dasa.maha.lord)} · {until(r.dasa.maha.end)}</li>
            <li className="neutral"><b>{t.today.antar}:</b> {graha(r.dasa.antar.lord)} · {until(r.dasa.antar.end)}
              {r.next_antar && <span className="muted"> · {t.today.then} {graha(r.next_antar.lord)}</span>}</li>
            {r.dasa.pratyantara && (
              <li className="neutral"><b>{t.today.pratyantara}:</b> {graha(r.dasa.pratyantara.lord)} · {until(r.dasa.pratyantara.end)}</li>
            )}
          </ul>
        </section>
      )}

      <section>
        <h2>{t.today.slowPlanets}</h2>
        {r.gochara.shani_status && r.gochara.shani_status !== 'None' && (
          <p className="notice" lang="en"><b>{r.gochara.shani_status}</b> is running: Shani is {ordinal(r.gochara.Shani.house_from_janma_rasi)} from
            your Moon sign. Expect slower results and more effort; steady routine helps.</p>
        )}
        <ul className="plain">
          {(['Shani', 'Guruvu', 'Rahuvu', 'Ketuvu'] as const).map((g) => (
            <li key={g}>
              <b>{graha(g)}</b> · {rasi(r.gochara[g].rasi)}{r.gochara[g].vakram ? ` (${t.today.vakri})` : ''} ·{' '}
              {t.today.fromMoonSign(r.gochara[g].house_from_janma_rasi)}
            </li>
          ))}
        </ul>
        <p className="hint">
          <Link href={ROUTES.chart.path}>{t.nav.chart} →</Link>
        </p>
      </section>

      <section className="method">
        <h2>{t.today.howWorked}</h2>
        <p lang="en">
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

/** Chip colour for a tara or chandra quality; neutral and weak use the default (mixed) colour. */
const CHIP: Record<Quality, string> = { good: 'good', bad: 'careful', neutral: '', weak: '' };

/** Today's tara in plain words, how it was counted, and a guide to all nine. */
function TaraSection({ r, day }: { r: DayReading; day: string }) {
  const { clock } = useClock();
  const { t, locale, name } = useI18n();
  const main = r.windows.find((w) => w.start === r.headline.window_start) ?? r.windows[0];
  const guide = r.tara_guide ?? [];
  const g = guide[main.tara.number - 1];
  const taraName = (n: string) => name('tara', n);
  const later: DayWindow[] = [];
  let last = main.tara.number;
  for (const w of r.windows.slice(r.windows.indexOf(main) + 1)) {
    if (w.tara.number !== last) later.push(w);
    last = w.tara.number;
  }
  return (
    <section>
      <h2>{t.today.taraToday}</h2>
      <div className={`tara-card ${CHIP[main.tara.quality]}`}>
        <p className="window-head">
          <b className="tara-name">{taraName(main.tara.name)}</b>
          {locale === 'en' && g && <span className="muted">“{g.meaning}”</span>}
          <span className="muted small">· {t.today.taraNumber(main.tara.number)}</span>
          <span className={`chip ${CHIP[main.tara.quality]}`}>{t.today.quality[main.tara.quality]}</span>
        </p>
        <p className="small muted">
          {t.today.howCounted(name('nakshatra', r.janma.nakshatra), name('nakshatra', main.moon_nakshatra),
            main.tara.count, main.tara.number, taraName(main.tara.name))}
        </p>
        {g && (
          <>
            <p lang="en">{g.about}</p>
            <ul className="plain small">
              <li><b>{t.today.goodFor}:</b> <span lang="en">{g.good_for}</span></li>
              {g.go_easy_on && <li><b>{t.today.goEasy}:</b> <span lang="en">{g.go_easy_on}</span></li>}
            </ul>
          </>
        )}
        {later.length > 0 && (
          <p className="small muted">
            {t.today.laterToday}: {later.map((w) => t.today.fromTime(clock(w.start, day), taraName(w.tara.name))).join(' · ')}
          </p>
        )}
      </div>

      {guide.length > 0 && (
        <details className="tara-guide" open>
          <summary>{t.today.guideTitle}</summary>
          <p className="hint">{t.today.guideIntro}</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th className="num">#</th><th>{t.today.guideCol.tara}</th><th>{t.today.guideCol.counts}</th>
                  <th>{t.today.guideCol.nature}</th><th>{t.today.guideCol.simple}</th>
                </tr>
              </thead>
              <tbody>
                {guide.map((x, i) => (
                  <tr key={x.name} className={i + 1 === main.tara.number ? 'current' : undefined}>
                    <td className="num">{i + 1}</td>
                    <td>
                      <b>{taraName(x.name)}</b>
                      {i + 1 === main.tara.number && <span className="badge">{t.common.today}</span>}
                      <div className="muted small" lang="en">{x.meaning}</div>
                    </td>
                    <td className="small">{[i + 1, i + 10, i + 19].join(', ')}</td>
                    <td><span className={`chip ${CHIP[x.quality]}`}>{t.today.quality[x.quality]}</span></td>
                    <td className="small" lang="en">{x.about}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </section>
  );
}

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function WindowCard({ w, day, first, last, current }: { w: DayWindow; day: string; first: boolean; last: boolean; current: boolean }) {
  const { clock } = useClock();
  const { t, locale, name, rasi } = useI18n();
  const when = first && last
    ? t.today.allDay
    : first ? t.today.untilT(clock(w.end, day))
    : last ? t.today.fromT(clock(w.start, day))
    : `${clock(w.start, day)} – ${clock(w.end, day)}`;
  return (
    <div className={`window ${w.verdict}`}>
      <p className="window-head">
        <b>{when}</b>{current && <span className="badge">{t.common.now}</span>}
        <span className={`chip ${w.verdict}`}>{t.today.verdict[w.verdict].title}</span>
      </p>
      <p className="small muted">{t.today.moonIn}: {name('nakshatra', w.moon_nakshatra)}, {rasi(w.moon_rasi)}</p>
      <ul className="plain small">
        {locale === 'en' ? (
          <>
            <li><b>{t.today.tarabalam}:</b> {w.tara.name}, the {ordinal(w.tara.count)} star from yours. {sentence(w.tara.note.replace(/^[^:]+tara: /, ''))}</li>
            <li><b>{t.today.chandrabalam}:</b> {w.chandra.note}</li>
          </>
        ) : (
          <>
            <li><b>{t.today.tarabalam}:</b> {name('tara', w.tara.name)} ({w.tara.count}) · {t.today.quality[w.tara.quality]}</li>
            <li><b>{t.today.chandrabalam}:</b> {t.today.fromMoonSign(w.chandra.house)} · {t.today.quality[w.chandra.quality]}</li>
          </>
        )}
      </ul>
    </div>
  );
}
