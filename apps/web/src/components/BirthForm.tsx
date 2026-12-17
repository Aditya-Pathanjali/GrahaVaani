'use client';

import { useRouter } from 'next/navigation';
import { useId, useState, type FormEvent } from 'react';

import { EMPTY_TIME, PlaceSearch, TimeFields, localToday, timeTo24h, type PlaceHit } from '@/components/BirthFields';
import type { ChartApiError, StoredChart, TimeCandidate } from '@/lib/chart-types';
import { from24h } from '@/lib/account-client';
import { useI18n } from '@/lib/i18n/client';
import { ROUTES } from '@/lib/routes';

export const STORAGE_KEY = 'grahavaani:chart';

/** Birth details form: date, time to the second with explicit AM/PM, and a city search. */
/** With `onSaved` the result is shown in place (the chart page); otherwise the form goes to `next`. */
export function BirthForm({ next = 'chart', onSaved, initial, submitLabel }: {
  next?: 'chart' | 'today';
  onSaved?: (chart: StoredChart) => void;
  /** Details to start from (editing); time as 24-hour HH:MM:SS. */
  initial?: { name?: string; date: string; time: string; place: PlaceHit };
  submitLabel?: string;
}) {
  const router = useRouter();
  const { t, a } = useI18n();
  const ids = useId();

  const [name, setName] = useState(initial?.name ?? '');
  const [date, setDate] = useState(initial?.date ?? '');
  const [time, setTime] = useState(initial ? from24h(initial.time) : EMPTY_TIME);
  const [place, setPlace] = useState<PlaceHit | null>(initial?.place ?? null);
  const [error, setError] = useState('');
  const [candidates, setCandidates] = useState<TimeCandidate[] | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent, fold?: 0 | 1) {
    e.preventDefault();
    setError('');
    if (!date) return setError('Enter the date of birth.');
    const tm = timeTo24h(time);
    if (!tm.ok) return setError(tm.error);
    if (!place) return setError('Choose the place of birth from the list.');

    setBusy(true);
    try {
      const res = await fetch('/api/chart', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ date, time: tm.value, placeId: place.id, today: localToday(), fold }),
      });
      const body = (await res.json()) as StoredChart | ChartApiError;
      if (!res.ok) {
        const err = body as ChartApiError;
        if (err.error === 'time_ambiguous' && err.candidates) setCandidates(err.candidates);
        setError(err.message || 'Something went wrong. Please try again.');
        return;
      }
      // The name stays in the browser: it is added after the server has answered.
      const chart = body as StoredChart;
      const named: StoredChart = name.trim() ? { ...chart, birth: { ...chart.birth, name: name.trim().slice(0, 40) } } : chart;
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(named));
      if (onSaved) onSaved(named);
      else router.push(ROUTES[next].path);
    } catch {
      setError('Could not reach the server. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="birth-form" onSubmit={(e) => submit(e)} noValidate>
      <div className="field">
        <label htmlFor={`${ids}-name`}>{a.profiles.name} <span className="muted small">{a.profiles.optional}</span></label>
        <input id={`${ids}-name`} type="text" value={name} maxLength={40} autoComplete="off"
          placeholder={a.profiles.namePlaceholder} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor={`${ids}-date`}>{t.birth.dateOfBirth}</label>
        <input id={`${ids}-date`} type="date" min="1800-01-01" max="2100-12-31" value={date}
          onChange={(e) => { setDate(e.target.value); setCandidates(null); }} required />
      </div>

      <TimeFields value={time} onChange={(t) => { setTime(t); setCandidates(null); }} />
      <PlaceSearch place={place} onChange={(p) => { setPlace(p); setCandidates(null); }} />

      {candidates && (
        <fieldset className="field notice">
          <legend>This clock time happened twice that night</legend>
          <p>The clocks went back an hour, so this time occurred twice. Which one was the birth?</p>
          {candidates.map((c) => (
            <button key={c.fold} type="button" className="secondary" disabled={busy}
              onClick={(e) => submit(e, c.fold)}>
              {c.fold === 0 ? 'The first' : 'The second'} (UTC{c.offset})
            </button>
          ))}
        </fieldset>
      )}

      {error && !candidates && <p className="error" role="alert">{error}</p>}

      <button type="submit" className="cta" disabled={busy}>
        {busy ? t.common.computing : submitLabel ?? t.birth.showChart}
      </button>
      <p className="hint">
        Your birth details are sent only to compute the chart. They are not stored on the server; the result stays in
        this browser tab.
      </p>
    </form>
  );
}
