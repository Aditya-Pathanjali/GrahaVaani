'use client';

// Several chart versions inside one profile, e.g. the time a parent remembers and the time on
// the hospital record, with a switch between them (decision D26).
import { useRouter } from 'next/navigation';
import { useId, useState, type FormEvent } from 'react';

import { localToday, PlaceSearch, TimeFields, timeTo24h, type PlaceHit, type TimeValue } from '@/components/BirthFields';
import { fmtClock } from '@/components/ProfilesManager';
import { from24h, postJson, profilePlace } from '@/lib/account-client';
import type { ChartApiError, TimeCandidate } from '@/lib/chart-types';
import { fmtDate } from '@/lib/glossary';
import { useI18n } from '@/lib/i18n/client';
import { LOGIN } from '@/lib/i18n/ui-login';
import { MAX_CHARTS, type ChartVersion, type Profile } from '@/lib/profile-types';

/** A version's name; the first one, saved with the profile, has none and is the "main chart". */
export function chartLabel(c: ChartVersion, main: string): string {
  return c.label || main;
}

/** Switches the profile to another chart version on the server, then reloads the page data. */
export function useSwitchChart() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function switchTo(p: Profile, chartId: string): Promise<string | null> {
    setBusy(true);
    const res = await postJson(`/api/profiles/${p.id}/charts/${chartId}`, {});
    setBusy(false);
    if (!res.ok) return res.data.message ?? 'Could not switch. Please try again.';
    router.refresh();
    return null;
  }
  return { switchTo, busy };
}

/** The list of a profile's chart versions on the profile card: use, remove, add another. */
export function ChartVersions({ profile }: { profile: Profile }) {
  const { locale } = useI18n();
  const l = LOGIN[locale].charts;
  const router = useRouter();
  const { switchTo, busy } = useSwitchChart();
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  async function remove(c: ChartVersion) {
    if (!window.confirm(l.confirmRemove(chartLabel(c, l.main)))) return;
    setError('');
    const res = await fetch(`/api/profiles/${profile.id}/charts/${c.id}`, { method: 'DELETE' }).catch(() => null);
    if (!res?.ok) return setError('Could not remove. Please try again.');
    router.refresh();
  }

  return (
    <div className="chart-versions">
      <p className="small"><strong>{l.title}</strong> <span className="muted">· {l.count(profile.charts.length)}</span></p>
      {profile.charts.length > 1 && (
        <ul className="version-list">
          {profile.charts.map((c) => {
            const inUse = c.id === profile.activeChart;
            return (
              <li key={c.id} className={inUse ? 'version current' : 'version'}>
                <span>
                  <strong>{chartLabel(c, l.main)}</strong>{inUse && <span className="chip good">{l.inUse}</span>}
                  <br /><span className="muted small">{fmtDate(c.date)} · {fmtClock(c.time)} · {c.place}</span>
                </span>
                <span className="profile-actions">
                  {!inUse && (
                    <button type="button" className="pill" disabled={busy}
                      onClick={async () => setError((await switchTo(profile, c.id)) ?? '')}>{l.use}</button>
                  )}
                  <button type="button" className="link-button danger" onClick={() => remove(c)}>{l.remove}</button>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      {adding
        ? <AddChartForm profile={profile} onDone={() => setAdding(false)} />
        : profile.charts.length < MAX_CHARTS && (
          <button type="button" className="link-button" onClick={() => setAdding(true)}>＋ {l.add}</button>
        )}
    </div>
  );
}

/** Birth details of the new version start as a copy of the chart in use, so only what differs needs typing. */
function AddChartForm({ profile, onDone }: { profile: Profile; onDone: () => void }) {
  const { t, a, locale } = useI18n();
  const l = LOGIN[locale].charts;
  const ids = useId();
  const router = useRouter();
  const [label, setLabel] = useState('');
  const [date, setDate] = useState(profile.date);
  const [time, setTime] = useState<TimeValue>(from24h(profile.time));
  const [place, setPlace] = useState<PlaceHit | null>(profilePlace(profile));
  const [candidates, setCandidates] = useState<TimeCandidate[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function save(e: FormEvent | null, fold: 0 | 1 | null = null) {
    e?.preventDefault();
    setError('');
    if (!label.trim()) return setError('Give this chart a name.');
    if (!date) return setError('Enter the date of birth.');
    const tm = timeTo24h(time);
    if (!tm.ok) return setError(tm.error);
    if (!place) return setError('Choose the place of birth from the list.');
    setBusy(true);
    try {
      // Check with the chart engine first, so a saved version always gives a chart.
      const check = await postJson<ChartApiError>('/api/chart',
        { date, time: tm.value, placeId: place.id, today: localToday(), fold: fold ?? undefined });
      if (!check.ok) {
        if (check.data.error === 'time_ambiguous' && check.data.candidates) setCandidates(check.data.candidates);
        return setError(check.data.message ?? 'Those birth details could not be used.');
      }
      const res = await postJson(`/api/profiles/${profile.id}/charts`,
        { label: label.trim(), date, time: tm.value, placeId: place.id, fold });
      if (!res.ok) return setError(res.data.message ?? 'Could not save. Please try again.');
      router.refresh();
      onDone();
    } finally {
      setBusy(false);
    }
  }

  const changed = () => setCandidates(null);
  return (
    <form className="birth-form profile-form version-form" onSubmit={(e) => save(e)} noValidate>
      <h3>{l.addTitle(profile.name)}</h3>
      <div className="field">
        <label htmlFor={`${ids}-label`}>{l.label}</label>
        <input id={`${ids}-label`} type="text" value={label} maxLength={40} placeholder={l.labelPlaceholder}
          onChange={(e) => setLabel(e.target.value)} autoComplete="off" />
      </div>
      <div className="field">
        <label htmlFor={`${ids}-date`}>{t.birth.dateOfBirth}</label>
        <input id={`${ids}-date`} type="date" min="1800-01-01" max="2100-12-31" value={date}
          onChange={(e) => { setDate(e.target.value); changed(); }} />
      </div>
      <TimeFields value={time} onChange={(v) => { setTime(v); changed(); }} />
      <PlaceSearch place={place} onChange={(v) => { setPlace(v); changed(); }} />
      {candidates && (
        <fieldset className="field notice">
          <legend>This clock time happened twice that night</legend>
          {candidates.map((c) => (
            <button key={c.fold} type="button" className="secondary" disabled={busy} onClick={() => void save(null, c.fold)}>
              {c.fold === 0 ? 'The first' : 'The second'} (UTC{c.offset})
            </button>
          ))}
        </fieldset>
      )}
      {error && !candidates && <p className="error" role="alert">{error}</p>}
      <div className="button-row">
        <button type="submit" className="cta" disabled={busy}>{busy ? a.working : l.save}</button>
        <button type="button" className="secondary" onClick={onDone} disabled={busy}>{a.profiles.cancel}</button>
      </div>
    </form>
  );
}

/** Second drop-down beside "Reading for": which of this person's charts to read. Hidden with one chart. */
export function ChartVersionPicker({ profile }: { profile: Profile }) {
  const { locale } = useI18n();
  const l = LOGIN[locale].charts;
  const { switchTo, busy } = useSwitchChart();
  if (profile.charts.length < 2) return null;
  return (
    <label>
      <span>{l.version}</span>
      <select value={profile.activeChart} disabled={busy} onChange={(e) => void switchTo(profile, e.target.value)}>
        {profile.charts.map((c) => (
          <option key={c.id} value={c.id}>{chartLabel(c, l.main)} · {fmtClock(c.time)}</option>
        ))}
      </select>
    </label>
  );
}
