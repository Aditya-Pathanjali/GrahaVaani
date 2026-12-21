'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useState, type FormEvent } from 'react';

import { EMPTY_TIME, localToday, PlaceSearch, TimeFields, timeTo24h, type PlaceHit, type TimeValue } from '@/components/BirthFields';
import { from24h, postJson, profilePlace, useAccount } from '@/lib/account-client';
import { useI18n } from '@/lib/i18n/client';
import { ASK } from '@/lib/i18n/ui-ask';
import { GOOD } from '@/lib/i18n/ui-good';
import { TOGETHER } from '@/lib/i18n/ui-together';
import type { TogetherDay, TogetherPayload } from '@/lib/muhurtam-types';
import { RELATIONS, type Profile, type Relation } from '@/lib/profile-types';
import { useClock, useSettings } from '@/lib/settings-client';
import { PrivacyLine } from '@/components/PrivacyNote';

const RANGES = [30, 60, 90, 180];
const MAX_PEOPLE = 4;
/** Kept in this browser only, like the match form. */
const STORAGE_KEY = 'grahavaani:together';

type Person = { key: number; name: string; date: string; time: TimeValue; place: PlaceHit | null; fold?: 0 | 1 };

let nextKey = 1;
const blank = (): Person => ({ key: nextKey++, name: '', date: '', time: EMPTY_TIME, place: null });

/** Tabs shared by the one-person and the together pages. */
export function GoodDaysTabs({ current }: { current: 'one' | 'many' }) {
  const { locale } = useI18n();
  const x = TOGETHER[locale];
  return (
    <nav className="good-tabs" aria-label={GOOD[locale].title}>
      <Link href="/good-days" className={current === 'one' ? 'pill primary' : 'pill'} aria-current={current === 'one' ? 'page' : undefined}>{x.tabOne}</Link>
      <Link href="/good-days/together" className={current === 'many' ? 'pill primary' : 'pill'} aria-current={current === 'many' ? 'page' : undefined}>{x.tabMany}</Link>
    </nav>
  );
}

/** "Good Days Together": days good for every person at the same hours (strict rule). */
export function GoodTogetherView() {
  const { locale, longDate } = useI18n();
  const g = GOOD[locale];
  const x = TOGETHER[locale];
  const { settings, ready } = useSettings();
  const [people, setPeople] = useState<Person[]>(() => [blank(), blank()]);
  const [city, setCity] = useState<PlaceHit | null>(null);
  const [days, setDays] = useState(60);
  const [sort, setSort] = useState<'best' | 'date'>('date');
  const [data, setData] = useState<TogetherPayload | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!ready) return;
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as { people?: Omit<Person, 'key'>[]; cityId?: never } | null;
      if (saved?.people && saved.people.length >= 2) setPeople(saved.people.slice(0, MAX_PEOPLE).map((p) => ({ ...p, key: nextKey++ })));
    } catch { /* ignore a broken entry */ }
    if (settings.homePlace) setCity(settings.homePlace);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const label = (i: number) => people[i]?.name.trim() || x.person(i + 1);

  function update(i: number, p: Person) {
    setPeople((all) => all.map((q, j) => (j === i ? p : q)));
  }

  async function find(e: FormEvent) {
    e.preventDefault();
    setError('');
    const births = [];
    for (const [i, p] of people.entries()) {
      const t = timeTo24h(p.time);
      if (!p.date || !p.place || !t.ok) { setError(x.incomplete(label(i))); return; }
      births.push({ date: p.date, time: t.value, placeId: p.place.id, ...(p.fold != null ? { fold: p.fold } : {}) });
    }
    const where = city ?? people[0].place!;
    if (!city) setCity(where);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ people: people.map(({ key: _k, ...rest }) => rest) }));
    } catch { /* storage full or off */ }
    setLoading(true);
    try {
      const res = await fetch('/api/good-days/together', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ births, start: localToday(), days, cityId: where.id }),
      });
      const body = (await res.json().catch(() => null)) as (TogetherPayload & { message?: string }) | null;
      if (!res.ok || !body) throw new Error((res.status < 500 && body?.message) || 'failed');
      setData(body);
    } catch (err) {
      setData(null);
      setError((err as Error).message === 'failed' || (err as TypeError).name === 'TypeError' ? ASK[locale].failed : (err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const r = data?.response;
  return (
    <div className="good-days">
      <div className="notice"><p>{x.rule}</p></div>

      <form className="together-form" onSubmit={find}>
        <div className="together-people">
          {people.map((p, i) => (
            <PersonFields key={p.key} title={x.person(i + 1)} value={p} onChange={(v) => update(i, v)}
              onRemove={people.length > 2 ? () => setPeople((all) => all.filter((_, j) => j !== i)) : undefined} />
          ))}
        </div>
        {people.length < MAX_PEOPLE && (
          <button type="button" className="secondary" onClick={() => setPeople((all) => [...all, blank()])}>+ {x.add}</button>
        )}

        <div className="good-controls">
          <label>
            <span>{g.rangeLabel}</span>
            <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
              {RANGES.map((n) => <option key={n} value={n}>{g.rangeDays(n)}</option>)}
            </select>
          </label>
          <PlaceSearch key={city?.id ?? 'none'} place={city} onChange={(pl) => pl && setCity(pl)} label={g.placeLabel} />
        </div>
        <button type="submit" className="cta" disabled={loading}>{loading ? g.working : x.find}</button>
        <PrivacyLine />
      </form>

      {error && <p className="error" role="alert">{error}</p>}

      {r && (
        <div className={loading ? 'dim' : undefined} aria-busy={loading}>
          <div className="notice"><p>{x.note}</p></div>
          <p className="small muted">
            {r.people.map((pp, i) => <span key={i} className="together-star">{x.starOf(label(i), pp.birth_star, pp.birth_rasi)}</span>)}
          </p>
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
            {(sort === 'best' ? r.suitable : [...r.suitable].sort((a, b) => a.date.localeCompare(b.date))).map((d) => (
              <DayCard key={d.date} day={d} title={longDate(d.date)} label={label} />
            ))}
          </ol>
          {r.eclipses.length > 0 && (
            <section>
              <h2>{g.eclipses}</h2>
              <ul>{r.eclipses.map((e) => <li key={e.start}>{g.eclipse(e.body, longDate(e.start.slice(0, 10)))}</li>)}</ul>
            </section>
          )}
          <LeftOut list={r.not_suitable} label={label} />
        </div>
      )}
    </div>
  );
}

function PersonFields({ title, value, onChange, onRemove }: {
  title: string; value: Person; onChange: (p: Person) => void; onRemove?: () => void;
}) {
  const ids = useId();
  const { locale, a } = useI18n();
  const x = TOGETHER[locale];
  const { me, profiles } = useAccount();
  const [picked, setPicked] = useState('');
  const [fills, setFills] = useState(0);
  const set = (patch: Partial<Person>) => { setPicked(''); onChange({ ...value, ...patch, fold: undefined }); };
  function fill(id: string) {
    setPicked(id);
    const p = profiles.find((q) => q.id === id);
    if (!p) return;
    setFills((n) => n + 1);
    onChange({ ...value, name: p.name, date: p.date, time: from24h(p.time), place: profilePlace(p), fold: p.fold ?? undefined });
  }
  return (
    <fieldset className="person">
      <legend>{title}</legend>
      {profiles.length > 0 && (
        <div className="field saved-pick">
          <label htmlFor={`${ids}-saved`}>{a.profiles.useSaved}</label>
          <select id={`${ids}-saved`} value={picked} onChange={(e) => fill(e.target.value)}>
            <option value="">–</option>
            {profiles.map((p) => <option key={p.id} value={p.id}>{p.name} ({a.profiles.relations[p.relation]})</option>)}
          </select>
        </div>
      )}
      <div className="field">
        <label htmlFor={`${ids}-n`}>{x.nameLabel}</label>
        <input id={`${ids}-n`} maxLength={60} value={value.name} onChange={(e) => set({ name: e.target.value })} />
      </div>
      <div className="field">
        <label htmlFor={`${ids}-d`}>{x.dateLabel}</label>
        <input id={`${ids}-d`} type="date" min="1800-01-01" max="2100-12-31" value={value.date} onChange={(e) => set({ date: e.target.value })} />
      </div>
      <TimeFields key={`t${fills}`} value={value.time} onChange={(time) => set({ time })} />
      <PlaceSearch key={`p${fills}`} place={value.place} onChange={(place) => set({ place })} label={x.birthPlace} />
      {me && !picked && <SaveProfile value={value} onSaved={(id) => setPicked(id)} />}
      {onRemove && <button type="button" className="link-button" onClick={onRemove}>{x.remove}</button>}
    </fieldset>
  );
}

/** Signed-in users only: save a person typed in here as one of their profiles (POST /api/profiles). */
function SaveProfile({ value, onSaved }: { value: Person; onSaved: (id: string) => void }) {
  const ids = useId();
  const router = useRouter();
  const { locale, t, a } = useI18n();
  const x = TOGETHER[locale];
  const [open, setOpen] = useState(false);
  const [relation, setRelation] = useState<Relation>('spouse');
  const [gender, setGender] = useState<'' | Profile['gender']>('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const tm = timeTo24h(value.time);
  if (!value.date || !value.place || !tm.ok) return null;
  if (msg?.ok) return <p className="success small">{msg.text}</p>;
  if (!open) return <button type="button" className="link-button" onClick={() => setOpen(true)}>{x.saveLink}</button>;

  async function save() {
    if (!value.name.trim()) return setMsg({ ok: false, text: x.needName });
    if (!gender) return setMsg({ ok: false, text: x.needGender });
    if (!tm.ok || !value.place) return;
    setBusy(true);
    const res = await postJson<{ profile: Profile }>('/api/profiles', {
      name: value.name.trim().slice(0, 40), relation, gender, date: value.date, time: tm.value,
      placeId: value.place.id, ...(value.fold != null ? { fold: value.fold } : {}),
    });
    setBusy(false);
    if (!res.ok) return setMsg({ ok: false, text: res.data.message ?? x.saveFailed });
    setMsg({ ok: true, text: x.saved });
    onSaved(res.data.profile.id);
    router.refresh();
  }

  return (
    <div className="save-profile">
      <div className="field">
        <label htmlFor={`${ids}-r`}>{a.profiles.relation}</label>
        <select id={`${ids}-r`} value={relation} onChange={(e) => setRelation(e.target.value as Relation)}>
          {RELATIONS.map((r) => <option key={r} value={r}>{a.profiles.relations[r]}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor={`${ids}-g`}>{t.match.gender}</label>
        <select id={`${ids}-g`} value={gender} onChange={(e) => setGender(e.target.value as Profile['gender'])}>
          <option value="">{t.match.choose}</option>
          <option value="female">{t.match.female}</option>
          <option value="male">{t.match.male}</option>
          <option value="other">{t.match.other}</option>
        </select>
      </div>
      {msg && !msg.ok && <p className="error small" role="alert">{msg.text}</p>}
      <div className="save-actions">
        <button type="button" className="secondary" disabled={busy} onClick={save}>{a.profiles.save}</button>
        <button type="button" className="link-button" onClick={() => { setOpen(false); setMsg(null); }}>{a.profiles.cancel}</button>
      </div>
    </div>
  );
}

function DayCard({ day, title, label }: { day: TogetherDay; title: string; label: (i: number) => string }) {
  const { locale, name, rasi } = useI18n();
  const { clock } = useClock();
  const g = GOOD[locale];
  const x = TOGETHER[locale];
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
            <div className="together-taras small">
              {x.taras}: {w.taras.map((t, i) => <span key={i} className="chip good">{label(i)}: {name('tara', t)}</span>)}
            </div>
          </li>
        ))}
      </ul>
    </li>
  );
}

function LeftOut({ list, label }: { list: TogetherPayload['response']['not_suitable']; label: (i: number) => string }) {
  const { locale } = useI18n();
  const g = GOOD[locale];
  const x = TOGETHER[locale];
  if (!list.length) return null;
  // One line per reason, and for person checks one line per reason and person.
  const count = new Map<string, number>();
  for (const d of list) {
    const lines = new Set<string>();
    for (const f of d.failed) {
      const code = f in g.reasons ? f : 'other';
      const who = d.people?.[f];
      if (who?.length) for (const i of who) lines.add(`${code}|${i}`);
      else lines.add(code);
    }
    for (const l of lines) count.set(l, (count.get(l) ?? 0) + 1);
  }
  return (
    <section>
      <h2>{g.leftOut}</h2>
      <ul className="checks">
        {[...count.entries()].sort((a, b) => b[1] - a[1]).map(([key, n]) => {
          const [code, who] = key.split('|');
          const text = who != null ? x.failedFor(g.reasons[code], label(Number(who))) : g.reasons[code];
          return <li key={key} className="neutral">{text}: {n}</li>;
        })}
      </ul>
    </section>
  );
}
