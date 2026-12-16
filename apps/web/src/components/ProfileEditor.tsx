'use client';

import { useRouter } from 'next/navigation';
import { useId, useState, type FormEvent } from 'react';

import { EMPTY_TIME, localToday, PlaceSearch, TimeFields, timeTo24h, type PlaceHit, type TimeValue } from '@/components/BirthFields';
import { from24h, postJson, profilePlace } from '@/lib/account-client';
import type { ChartApiError, TimeCandidate } from '@/lib/chart-types';
import { useI18n } from '@/lib/i18n/client';
import { RELATIONS, type Profile, type Relation } from '@/lib/profile-types';

export type ProfileDraft = {
  name: string;
  relation: Relation;
  gender: '' | Profile['gender'];
  date: string;
  time: TimeValue;
  place: PlaceHit | null;
  isDefault: boolean;
};

export function draftFrom(p: Profile): ProfileDraft {
  return { name: p.name, relation: p.relation, gender: p.gender, date: p.date, time: from24h(p.time), place: profilePlace(p), isDefault: p.isDefault };
}

export const EMPTY_DRAFT: ProfileDraft = { name: '', relation: 'self', gender: '', date: '', time: EMPTY_TIME, place: null, isDefault: false };

/**
 * Add or edit a saved birth profile. The details are checked with the chart engine first,
 * so a saved profile always gives a chart (and a clock time that happened twice is settled once).
 */
export function ProfileEditor({ profile, initial, onDone, onCancel, firstProfile = false }: {
  profile?: Profile;
  initial?: ProfileDraft;
  onDone: (p: Profile) => void;
  onCancel?: () => void;
  firstProfile?: boolean;
}) {
  const { t, a } = useI18n();
  const ids = useId();
  const router = useRouter();
  const [d, setD] = useState<ProfileDraft>(initial ?? (profile ? draftFrom(profile) : EMPTY_DRAFT));
  const [fold, setFold] = useState<0 | 1 | null>(profile?.fold ?? null);
  const [candidates, setCandidates] = useState<TimeCandidate[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (patch: Partial<ProfileDraft>) => {
    setD((prev) => ({ ...prev, ...patch }));
    if ('date' in patch || 'time' in patch || 'place' in patch) {
      setFold(null);
      setCandidates(null);
    }
  };

  async function save(e: FormEvent | null, chosenFold = fold) {
    e?.preventDefault();
    setError('');
    if (!d.name.trim()) return setError('Enter a name.');
    if (!d.gender) return setError('Choose a gender.');
    if (!d.date) return setError('Enter the date of birth.');
    const tm = timeTo24h(d.time);
    if (!tm.ok) return setError(tm.error);
    if (!d.place) return setError('Choose the place of birth from the list.');

    setBusy(true);
    try {
      const check = await postJson<ChartApiError>('/api/chart',
        { date: d.date, time: tm.value, placeId: d.place.id, today: localToday(), fold: chosenFold ?? undefined });
      if (!check.ok) {
        if (check.data.error === 'time_ambiguous' && check.data.candidates) setCandidates(check.data.candidates);
        return setError(check.data.message ?? 'Those birth details could not be used.');
      }
      const body = {
        name: d.name.trim(), relation: d.relation, gender: d.gender, date: d.date, time: tm.value,
        placeId: d.place.id, fold: chosenFold, isDefault: d.isDefault || undefined,
      };
      const res = profile
        ? await postJson<{ profile: Profile }>(`/api/profiles/${profile.id}`, body, 'PATCH')
        : await postJson<{ profile: Profile }>('/api/profiles', body);
      if (!res.ok) return setError(res.data.message ?? 'Could not save. Please try again.');
      router.refresh();
      onDone(res.data.profile);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="birth-form profile-form" onSubmit={(e) => save(e)} noValidate>
      <div className="two-fields">
        <div className="field">
          <label htmlFor={`${ids}-name`}>{a.profiles.name}</label>
          <input id={`${ids}-name`} type="text" value={d.name} maxLength={40} placeholder={a.profiles.namePlaceholder}
            onChange={(e) => set({ name: e.target.value })} autoComplete="off" />
        </div>
        <div className="field">
          <label htmlFor={`${ids}-rel`}>{a.profiles.relation}</label>
          <select id={`${ids}-rel`} value={d.relation} onChange={(e) => set({ relation: e.target.value as Relation })}>
            {RELATIONS.map((r) => <option key={r} value={r}>{a.profiles.relations[r]}</option>)}
          </select>
        </div>
      </div>

      <div className="field">
        <label htmlFor={`${ids}-g`}>{t.match.gender}</label>
        <select id={`${ids}-g`} value={d.gender} onChange={(e) => set({ gender: e.target.value as ProfileDraft['gender'] })}>
          <option value="">{t.match.choose}</option>
          <option value="female">{t.match.female}</option>
          <option value="male">{t.match.male}</option>
          <option value="other">{t.match.other}</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor={`${ids}-date`}>{t.birth.dateOfBirth}</label>
        <input id={`${ids}-date`} type="date" min="1800-01-01" max="2100-12-31" value={d.date}
          onChange={(e) => set({ date: e.target.value })} />
      </div>
      <TimeFields value={d.time} onChange={(time) => set({ time })} />
      <PlaceSearch place={d.place} onChange={(place) => set({ place })} />

      {candidates && (
        <fieldset className="field notice">
          <legend>This clock time happened twice that night</legend>
          <p>The clocks went back an hour, so this time occurred twice. Which one was the birth?</p>
          {candidates.map((c) => (
            <button key={c.fold} type="button" className="secondary" disabled={busy}
              onClick={() => { setFold(c.fold); void save(null, c.fold); }}>
              {c.fold === 0 ? 'The first' : 'The second'} (UTC{c.offset})
            </button>
          ))}
        </fieldset>
      )}

      {!firstProfile && !profile?.isDefault && (
        <label className="check">
          <input type="checkbox" checked={d.isDefault} onChange={(e) => set({ isDefault: e.target.checked })} />
          {a.profiles.defaultCheck}
        </label>
      )}

      {error && !candidates && <p className="error" role="alert">{error}</p>}

      <div className="button-row">
        <button type="submit" className="cta" disabled={busy}>{busy ? a.working : a.profiles.save}</button>
        {onCancel && <button type="button" className="secondary" onClick={onCancel} disabled={busy}>{a.profiles.cancel}</button>}
      </div>
      <p className="hint">🔒 Saved birth details are encrypted and only you can see them. You can download or delete them from your account.</p>
    </form>
  );
}
