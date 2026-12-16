'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';

import { EMPTY_TIME, PlaceSearch, TimeFields, localToday, timeTo24h, type PlaceHit, type TimeValue } from '@/components/BirthFields';
import { MatchView } from '@/components/MatchView';
import { from24h, profilePlace, useAccount } from '@/lib/account-client';
import type { TimeCandidate } from '@/lib/chart-types';
import { NAKSHATRAS } from '@/lib/glossary';
import { useI18n } from '@/lib/i18n/client';
import type { MatchPayload } from '@/lib/match-types';

const STORAGE_KEY = 'grahavaani:match';

type Key = 'A' | 'B';
type PersonState = {
  gender: '' | 'male' | 'female' | 'other';
  mode: 'birth' | 'star';
  date: string;
  time: TimeValue;
  place: PlaceHit | null;
  nakshatra: string;
  pada: string;
  fold?: 0 | 1;
};

const EMPTY: PersonState = { gender: '', mode: 'birth', date: '', time: EMPTY_TIME, place: null, nakshatra: '', pada: '' };
const LABEL: Record<Key, string> = { A: 'Person 1', B: 'Person 2' };

type ApiError = { error: string; message: string; partner?: Key; candidates?: TimeCandidate[] };

function PersonPanel({
  who,
  value,
  onChange,
  candidates,
  onPickFold,
  busy,
}: {
  who: Key;
  value: PersonState;
  onChange: (p: PersonState) => void;
  candidates: TimeCandidate[] | null;
  onPickFold: (fold: 0 | 1) => void;
  busy: boolean;
}) {
  const ids = useId();
  const { t, a, name } = useI18n();
  const { profiles } = useAccount();
  const [picked, setPicked] = useState('');
  const [fills, setFills] = useState(0);
  const whoLabel = who === 'A' ? t.match.person1 : t.match.person2;
  const set = (patch: Partial<PersonState>) => { setPicked(''); onChange({ ...value, ...patch, fold: undefined }); };
  function fill(id: string) {
    const p = profiles.find((x) => x.id === id);
    setPicked(id);
    if (!p) return;
    setFills((n) => n + 1);
    onChange({ ...value, mode: 'birth', gender: p.gender, date: p.date, time: from24h(p.time), place: profilePlace(p), fold: p.fold ?? undefined });
  }
  return (
    <fieldset className="person">
      <legend>{whoLabel}</legend>

      {profiles.length > 0 && (
        <div className="field saved-pick">
          <label htmlFor={`${ids}-saved`}>{a.profiles.useSaved}</label>
          <select id={`${ids}-saved`} value={picked} onChange={(e) => fill(e.target.value)}>
            <option value="">{t.match.choose}</option>
            {profiles.map((p) => <option key={p.id} value={p.id}>{p.name} ({a.profiles.relations[p.relation]})</option>)}
          </select>
        </div>
      )}

      <div className="field">
        <label htmlFor={`${ids}-g`}>{t.match.gender}</label>
        <select id={`${ids}-g`} value={value.gender} onChange={(e) => set({ gender: e.target.value as PersonState['gender'] })}>
          <option value="">{t.match.choose}</option>
          <option value="female">{t.match.female}</option>
          <option value="male">{t.match.male}</option>
          <option value="other">{t.match.other}</option>
        </select>
      </div>

      <div className="mode-switch" role="radiogroup" aria-label={whoLabel}>
        {([['birth', t.match.fullBirth], ['star', t.match.onlyStar]] as const).map(([m, text]) => (
          <label key={m} className={value.mode === m ? 'on' : ''}>
            <input type="radio" name={`${ids}-mode`} checked={value.mode === m} onChange={() => set({ mode: m })} />
            {text}
          </label>
        ))}
      </div>

      {value.mode === 'birth' ? (
        <>
          <div className="field">
            <label htmlFor={`${ids}-d`}>{t.birth.dateOfBirth}</label>
            <input id={`${ids}-d`} type="date" min="1800-01-01" max="2100-12-31" value={value.date}
              onChange={(e) => set({ date: e.target.value })} />
          </div>
          <TimeFields value={value.time} onChange={(time) => set({ time })} />
          <PlaceSearch key={fills} place={value.place} onChange={(place) => set({ place })} />
          {candidates && (
            <div className="notice">
              <p><b>This clock time happened twice that night.</b> Which one was the birth?</p>
              {candidates.map((c) => (
                <button key={c.fold} type="button" className="secondary" disabled={busy} onClick={() => onPickFold(c.fold)}>
                  {c.fold === 0 ? 'The first' : 'The second'} (UTC{c.offset})
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="star-row">
          <div className="field">
            <label htmlFor={`${ids}-n`}>{t.match.janmaNak}</label>
            <select id={`${ids}-n`} value={value.nakshatra} onChange={(e) => set({ nakshatra: e.target.value })}>
              <option value="">{t.match.choose}</option>
              {NAKSHATRAS.map((n) => <option key={n} value={n}>{name('nakshatra', n)}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor={`${ids}-p`}>{t.match.padam}</label>
            <select id={`${ids}-p`} value={value.pada} onChange={(e) => set({ pada: e.target.value })}>
              <option value="">–</option>
              {[1, 2, 3, 4].map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <p className="hint">
            Without a birth time only the star-based kootas can be checked, and confidence is capped lower.
          </p>
        </div>
      )}
    </fieldset>
  );
}

function toBody(key: Key, p: PersonState): { ok: true; value: object } | { ok: false; error: string } {
  const who = LABEL[key];
  if (!p.gender) return { ok: false, error: `${who}: choose a gender.` };
  if (p.mode === 'star') {
    if (!p.nakshatra || !p.pada) return { ok: false, error: `${who}: choose the nakshatram and padam.` };
    return { ok: true, value: { mode: 'star', gender: p.gender, nakshatra: p.nakshatra, pada: Number(p.pada) } };
  }
  if (!p.date) return { ok: false, error: `${who}: enter the date of birth.` };
  const t = timeTo24h(p.time);
  if (!t.ok) return { ok: false, error: `${who}: ${t.error}` };
  if (!p.place) return { ok: false, error: `${who}: choose the place of birth from the list.` };
  return { ok: true, value: { mode: 'birth', gender: p.gender, date: p.date, time: t.value, placeId: p.place.id, fold: p.fold } };
}

/** Porutham form for two people, with results shown below (decision D14). */
export function MatchForm() {
  const { t } = useI18n();
  const [people, setPeople] = useState<Record<Key, PersonState>>({ A: EMPTY, B: EMPTY });
  const [consent, setConsent] = useState(false);
  const [adults, setAdults] = useState(false);
  const [error, setError] = useState('');
  const [ambiguous, setAmbiguous] = useState<{ partner: Key; candidates: TimeCandidate[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<MatchPayload | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) setResult(JSON.parse(raw) as MatchPayload);
    } catch {
      // ignore a stale or broken entry
    }
  }, []);

  const anyStar = people.A.mode === 'star' || people.B.mode === 'star';

  function update(key: Key, p: PersonState) {
    setPeople((prev) => ({ ...prev, [key]: p }));
    if (ambiguous?.partner === key) setAmbiguous(null);
  }

  async function run(current: Record<Key, PersonState>) {
    setError('');
    const a = toBody('A', current.A);
    if (!a.ok) return setError(a.error);
    const b = toBody('B', current.B);
    if (!b.ok) return setError(b.error);
    if (!consent) return setError('Please confirm that both people know about this match check.');
    if (anyStar && !adults) return setError('Please confirm that both people are 18 or older.');

    setBusy(true);
    try {
      const res = await fetch('/api/compatibility', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ a: a.value, b: b.value, today: localToday(), consent: true, adults: anyStar ? true : undefined }),
      });
      const body = (await res.json()) as MatchPayload | ApiError;
      if (!res.ok) {
        const err = body as ApiError;
        if (err.error === 'time_ambiguous' && err.partner && err.candidates) {
          setAmbiguous({ partner: err.partner, candidates: err.candidates });
        }
        const prefix = err.partner ? `${LABEL[err.partner]}: ` : '';
        setError(prefix + (err.message || 'Something went wrong. Please try again.'));
        return;
      }
      setAmbiguous(null);
      setResult(body as MatchPayload);
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(body));
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } catch {
      setError('Could not reach the server. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    void run(people);
  }

  function pickFold(key: Key, fold: 0 | 1) {
    const next = { ...people, [key]: { ...people[key], fold } };
    setPeople(next);
    void run(next);
  }

  return (
    <>
      <form className="match-form" onSubmit={submit} noValidate>
        <div className="people">
          {(['A', 'B'] as Key[]).map((k) => (
            <PersonPanel key={k} who={k} value={people[k]} onChange={(p) => update(k, p)}
              candidates={ambiguous?.partner === k ? ambiguous.candidates : null}
              onPickFold={(f) => pickFold(k, f)} busy={busy} />
          ))}
        </div>

        <label className="check">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          {t.match.consent}
        </label>
        {anyStar && (
          <label className="check">
            <input type="checkbox" checked={adults} onChange={(e) => setAdults(e.target.checked)} />
            {t.match.adults}
          </label>
        )}

        {error && <p className="error" role="alert">{error}</p>}

        <button type="submit" className="cta" disabled={busy}>{busy ? t.match.matching : t.match.check}</button>
        <p className="hint">
          Details are sent only to compute the match and are not stored on the server. Matching is for people aged 18
          or over.
        </p>
      </form>

      <div ref={resultRef}>{result && <MatchView payload={result} />}</div>
    </>
  );
}
