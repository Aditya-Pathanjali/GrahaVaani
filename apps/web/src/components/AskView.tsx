'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';

import { localToday, PlaceSearch, type PlaceHit } from '@/components/BirthFields';
import { BirthForm } from '@/components/BirthForm';
import { ProfileSwitcher } from '@/components/ProfilesManager';
import { birthFrom, readBirth, type Birth } from '@/components/TodayView';
import type { AskReply } from '@/app/api/ask/route';
import { profilePlace, useAccount } from '@/lib/account-client';
import { PredictionAnswer } from '@/components/PredictionAnswer';
import { toRange, type Topic } from '@/lib/ask/predict';
import { routeQuestion, type PredictionQuestion } from '@/lib/ask/router';
import { GOOD_ACTIVITY, NEEDS_BIRTH, TOOLS, type Facts, type ToolId } from '@/lib/ask/tools';
import { GOOD } from '@/lib/i18n/ui-good';
import type { StoredChart } from '@/lib/chart-types';
import { useI18n } from '@/lib/i18n/client';
import { ASK } from '@/lib/i18n/ui-ask';
import { PREDICTIONS } from '@/lib/i18n/ui-predictions';
import type { PredictionDetail } from '@/lib/predictions-types';
import type { Span } from '@/lib/panchang-types';
import { ROUTES } from '@/lib/routes';
import { useClock, useSettings } from '@/lib/settings-client';

type State = 'loading' | 'done' | 'error' | 'needBirth' | 'needCity' | 'unknown' | 'never' | 'help' | 'others';
type Entry = { id: number; text: string; state: State; tool?: ToolId; reply?: AskReply; predict?: PredictionQuestion; detail?: PredictionDetail; who?: string; error?: string };

/** Where each answer's "Open the full page" link goes. */
const good = (activity: string) => `${ROUTES.goodDays.path}?activity=${activity}`;
const PAGE: Record<ToolId, string> = {
  house_facing: ROUTES.chart.path, my_basics: ROUTES.chart.path, day_for_me: ROUTES.today.path,
  panchang_today: ROUTES.panchangam.path, lagnam_now: ROUTES.panchangam.path, match: ROUTES.compatibility.path,
  good_vehicle: good(GOOD_ACTIVITY.good_vehicle), good_business: good(GOOD_ACTIVITY.good_business),
};

/** "Ask Astromihira" (decision D21, step C1): tap or type a question, get the engine's answer in fixed words. */
export function AskView() {
  const { locale, a } = useI18n();
  const q = ASK[locale];
  const p = PREDICTIONS[locale];
  const { me, active } = useAccount();
  const { settings, ready, update: updateSettings } = useSettings();
  const [guest, setGuest] = useState<Birth | 'missing' | 'old' | null>(null);
  const [city, setCity] = useState<PlaceHit | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [text, setText] = useState('');
  /** Asked for with marriage answers only: a saved profile already has it. */
  const [guestGender, setGuestGender] = useState<'male' | 'female' | 'other' | ''>('');
  const lastTopic = useRef<Topic | null>(null);
  const readings = useRef(new Map<string, PredictionDetail>());
  const nextId = useRef(1);
  const bottom = useRef<HTMLDivElement>(null);

  const birth = useMemo<Birth | null>(() => {
    if (active) return { name: active.name, date: active.date, time: active.time, placeId: active.placeId, fold: active.fold, place: profilePlace(active) };
    if (me) return null;
    return typeof guest === 'object' ? guest : null;
  }, [active, me, guest]);

  useEffect(() => {
    if (!ready) return;
    const b = readBirth();
    setGuest(b);
    // The home city from Settings (D27), else the birth city.
    setCity(settings.homePlace ?? (active ? profilePlace(active) : typeof b === 'object' ? b.place : null));
    // Runs once settings are read: later changes of person or city apply to the next question.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [entries]);

  function chooseCity(p: PlaceHit | null) {
    if (!p) return;
    setCity(p);
    void updateSettings({ homePlace: p });
  }

  function update(id: number, patch: Partial<Entry>) {
    setEntries((list) => list.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  }

  async function run(id: number, tool: ToolId, person: Birth | null, where: PlaceHit | null = city) {
    if (NEEDS_BIRTH[tool] && !person) return update(id, { state: 'needBirth' });
    if (!where) return update(id, { state: 'needCity' });
    update(id, { state: 'loading', who: NEEDS_BIRTH[tool] ? person?.name || '' : undefined });
    let res: Response;
    try {
      res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          tool,
          cityId: where.id,
          day: localToday(),
          ...(NEEDS_BIRTH[tool] && person
            ? { birth: { date: person.date, time: person.time, placeId: person.placeId, fold: person.fold } }
            : {}),
        }),
      });
    } catch {
      update(id, { state: 'error', error: q.offline });
      return;
    }
    // A server error can come back with no body at all: never show the parser's message.
    const body = (await res.json().catch(() => null)) as (AskReply & { message?: string }) | null;
    if (res.ok && body) update(id, { state: 'done', reply: body });
    else update(id, { state: 'error', error: (res.status < 500 && body?.message) || q.failed });
  }

  /** Predictions (D32): the engine works them out for this person now, whether or not they were opened before. */
  async function runPrediction(id: number, question: PredictionQuestion, person: Birth | null, gender = active?.gender ?? (guestGender || undefined)) {
    if (!person) return update(id, { state: 'needBirth' });
    update(id, { state: 'loading', who: person.name || '' });
    const today = localToday();
    const { topic, asksWhen, past } = question;
    let when = question.when ? toRange(question.when, person.date) : undefined;
    // "When did I ...?" looks back over the last four years.
    if (!when && asksWhen && past && !topic.show) when = { from: `${Number(today.slice(0, 4)) - 4}${today.slice(4) === '-02-29' ? '-02-28' : today.slice(4)}`, to: today };
    const body = JSON.stringify({ date: person.date, time: person.time, placeId: person.placeId, today, fold: person.fold ?? undefined, gender, when });
    const key = topic.area + body;
    const known = readings.current.get(key);
    if (known) return update(id, { state: 'done', detail: known });
    try {
      const res = await fetch(`/api/predictions/${topic.area}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body });
      const data = (await res.json().catch(() => null)) as (PredictionDetail & { message?: string }) | null;
      if (!res.ok || !data) return update(id, { state: 'error', error: (res.status < 500 && data?.message) || q.failed });
      readings.current.set(key, data);
      update(id, { state: 'done', detail: data });
    } catch {
      update(id, { state: 'error', error: q.offline });
    }
  }

  function ask(questionText: string, tool?: ToolId) {
    const id = nextId.current++;
    const route = tool ? { kind: 'tool' as const, tool } : routeQuestion(questionText, localToday(), lastTopic.current);
    if (route.kind === 'predict') {
      lastTopic.current = route.ask.topic;
      setEntries((list) => [...list, { id, text: questionText, state: 'loading', predict: route.ask }]);
      void runPrediction(id, route.ask, birth);
      return;
    }
    if (route.kind !== 'tool') {
      setEntries((list) => [...list, { id, text: questionText, state: route.kind }]);
      return;
    }
    setEntries((list) => [...list, { id, text: questionText, state: 'loading', tool: route.tool }]);
    void run(id, route.tool, birth);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const v = text.trim();
    if (!v) return;
    setText('');
    ask(v.slice(0, 300));
  }

  function savedDetails(entry: Entry, chart: StoredChart) {
    const b = birthFrom(chart);
    if (typeof b !== 'object') return;
    setGuest(b);
    if (entry.predict) void runPrediction(entry.id, entry.predict, b);
    // A first-time visitor has no city yet: use the birth city until they pick another.
    const where = city ?? b.place;
    if (!city) setCity(where);
    if (entry.tool) void run(entry.id, entry.tool, b, where);
  }

  const chips = (
    <div className="ask-chips" role="group" aria-label={q.tryThese}>
      {p.samples.map((s) => <button key={s} type="button" className="chip-button" onClick={() => ask(s)}>{s}</button>)}
      {TOOLS.map((tool) => (
        <button key={tool} type="button" className="chip-button" onClick={() => ask(q.questions[tool], tool)}>
          {q.questions[tool]}
        </button>
      ))}
    </div>
  );

  return (
    <div className="ask">
      <div className="ask-setup">
        {active ? <ProfileSwitcher label={a.profiles.readingFor} /> : null}
        {city !== undefined && (
          <PlaceSearch key={city?.id ?? 'none'} place={city} onChange={chooseCity} label={q.cityLabel} />
        )}
      </div>

      <ol className="ask-thread" aria-live="polite">
        {entries.map((e) => (
          <li key={e.id} className="ask-entry">
            <p className="ask-q" lang={locale}>{e.text}</p>
            <div className={`ask-a${e.state === 'error' ? ' error' : ''}`}>
              {e.state === 'loading' && <p className="muted">{q.thinking}</p>}
              {e.state === 'error' && <p role="alert">{e.error}</p>}
              {e.state === 'never' && <p>{q.never}</p>}
              {e.state === 'others' && <p>{p.others}</p>}
              {e.state === 'help' && <p>{p.help}</p>}
              {e.state === 'needCity' && <p>{q.pickCity}</p>}
              {e.state === 'unknown' && <><p>{q.unknown}</p>{chips}</>}
              {e.state === 'needBirth' && (
                me ? (
                  <p>{a.profiles.noProfileYet} <Link href={ROUTES.profiles.path}>{a.profiles.addFirst}</Link></p>
                ) : (
                  <>
                    <p>{q.needBirth}</p>
                    <BirthForm onSaved={(chart) => savedDetails(e, chart)} submitLabel={a.profiles.showReading} />
                  </>
                )
              )}
              {e.state === 'done' && e.detail && e.predict && (
                <>
                  <PredictionAnswer ask={e.predict} d={e.detail} who={e.who} forWhom={e.who ? q.forWhom(e.who) : q.forYou} />
                  {e.predict.topic.area === 'marriage' && !active && (
                    <label className="pred-gender">Gender (optional). Tradition looks at a different planet for men and women.
                      <select value={guestGender} onChange={(ev) => {
                        const g = ev.target.value as typeof guestGender;
                        setGuestGender(g);
                        void runPrediction(e.id, e.predict as PredictionQuestion, birth, g || undefined);
                      }}>
                        <option value="">Not given</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                      </select>
                    </label>
                  )}
                </>
              )}
              {e.state === 'done' && e.reply && e.tool && (
                <Answer facts={e.reply.facts} city={e.reply.place.label} who={e.who} tool={e.tool} />
              )}
            </div>
          </li>
        ))}
      </ol>
      <div ref={bottom} />

      {entries.length === 0 && <p className="muted">{q.tryThese}</p>}
      {chips}

      <form className="ask-input" onSubmit={submit}>
        <label className="sr-only" htmlFor="ask-text">{q.placeholder}</label>
        <input id="ask-text" type="text" value={text} maxLength={300} autoComplete="off"
          placeholder={p.samples[0]} onChange={(ev) => setText(ev.target.value)} />
        <button type="submit" className="cta">{q.askButton}</button>
      </form>
      <p className="hint">{q.noAiNote}</p>
    </div>
  );
}

function Answer({ facts, city, who, tool }: { facts: Facts; city: string; who?: string; tool: ToolId }) {
  const { clock } = useClock();
  const { locale, t, name, rasi, graha, longDate } = useI18n();
  const q = ASK[locale];
  const span = (s: Span, day: string) => `${clock(s.start, day)} – ${clock(s.end, day)}`;
  const rasiName = (r: string) => (locale === 'en' ? rasi(r) : name('rasi', r));
  const paksha = (k: 'Shukla' | 'Krishna') => (k === 'Shukla' ? t.panch.shukla : t.panch.krishna).split(' ')[0];

  let lines: string[] = [];
  let lead = '';
  let note = '';
  switch (facts.tool) {
    case 'house_facing': {
      const dir = q.dir[facts.direction];
      lead = q.facing.answer(dir);
      lines = [q.facing.why(rasiName(facts.rasi), dir, facts.rasis_with_this_direction.map(rasiName).join(', '))];
      note = q.facing.note;
      break;
    }
    case 'my_basics':
      lines = [
        q.basics.star(name('nakshatra', facts.nakshatra), facts.pada),
        q.basics.rasi(rasiName(facts.rasi)),
        ...(facts.lagna ? [q.basics.lagna(rasiName(facts.lagna))] : []),
        ...(facts.dasa ? [q.basics.dasa(graha(facts.dasa.maha), graha(facts.dasa.antar), longDate(facts.dasa.antar_end.slice(0, 10)))] : []),
      ];
      break;
    case 'day_for_me':
      lead = q.day.verdict(q.verdict[facts.verdict]);
      lines = [
        q.day.tara(name('tara', facts.tara.name), q.quality[facts.tara.quality]),
        q.day.chandra(facts.chandra.house, q.quality[facts.chandra.quality]),
        ...(facts.chandra.chandrashtamam ? [q.day.chandrashtamam] : []),
        q.day.avoid(span(facts.rahu_kalam, facts.date), span(facts.yamagandam, facts.date)),
      ];
      break;
    case 'panchang_today': {
      const d = facts.date;
      lead = q.panch.head(name('vara', facts.vara), longDate(d), city);
      lines = [
        q.panch.tithi(`${paksha(facts.tithi.paksha)} ${name('tithi', facts.tithi.name)}`, clock(facts.tithi.end, d)),
        q.panch.star(name('nakshatra', facts.nakshatra.name), clock(facts.nakshatra.end, d)),
        q.panch.yoga(name('yoga', facts.yoga.name), clock(facts.yoga.end, d)),
        q.panch.sun(clock(facts.sunrise, d), clock(facts.sunset, d)),
        q.panch.rahu(span(facts.rahu_kalam, d)),
        q.panch.yama(span(facts.yamagandam, d)),
        ...(facts.abhijit ? [q.panch.abhijit(span(facts.abhijit, d))] : []),
      ];
      break;
    }
    case 'lagnam_now': {
      const d = facts.date;
      if (!facts.current) {
        lead = q.lagnam.none;
      } else {
        lead = q.lagnam.now(rasiName(facts.current.name), clock(facts.current.end, d));
        if (facts.next) lines.push(q.lagnam.next(rasiName(facts.next.name), clock(facts.next.start, d)));
      }
      lines.push(q.lagnam.city(city));
      break;
    }
    case 'match':
      lead = q.match;
      break;
    case 'good_vehicle':
    case 'good_business': {
      const g = GOOD[locale].ask;
      lead = facts.count ? g.lead(facts.count, facts.days) : g.none(facts.days);
      lines = facts.next.map((d) => `${longDate(d.date)}: ${span({ start: d.start, end: d.end }, d.date)}`);
      note = g.note;
      break;
    }
  }

  return (
    <div className="ask-answer">
      {who !== undefined && <p className="ask-who">{who ? q.forWhom(who) : q.forYou}</p>}
      {lead && <p className="ask-lead">{lead}</p>}
      {lines.length > 0 && (
        tool === 'house_facing' ? (
          <p className="ask-why"><b>{q.working}:</b> {lines[0]}</p>
        ) : (
          <ul>{lines.map((l) => <li key={l}>{l}</li>)}</ul>
        )
      )}
      {note && <p className="muted small">{note}</p>}
      <p><Link href={PAGE[tool]}>{q.openPage} →</Link></p>
    </div>
  );
}
