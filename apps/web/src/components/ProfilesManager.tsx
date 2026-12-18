'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { STORAGE_KEY } from '@/components/BirthForm';
import { ChartVersionPicker, ChartVersions } from '@/components/ChartVersions';
import { EMPTY_DRAFT, ProfileEditor, type ProfileDraft } from '@/components/ProfileEditor';
import { from24h, postJson, useAccount } from '@/lib/account-client';
import type { StoredChart } from '@/lib/chart-types';
import { fmtDate } from '@/lib/glossary';
import { useI18n } from '@/lib/i18n/client';
import { LOGIN } from '@/lib/i18n/ui-login';
import type { Profile } from '@/lib/profile-types';
import { ROUTES } from '@/lib/routes';

export function fmtClock(time: string): string {
  const [h, m] = time.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

/** Details typed on the chart page before signing up, offered as the first profile. */
function guestDraft(): ProfileDraft | undefined {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const b = raw ? (JSON.parse(raw) as StoredChart).birth : null;
    if (!b?.placeId) return undefined;
    return {
      ...EMPTY_DRAFT, date: b.date, time: from24h(b.time),
      place: { id: b.placeId, label: b.place, lat: b.lat, lon: b.lon, tz: b.zone },
    };
  } catch {
    return undefined;
  }
}

export function ProfilesManager({ welcome }: { welcome: boolean }) {
  const { a, locale } = useI18n();
  const { me, profiles, setActive } = useAccount();
  const router = useRouter();
  const [mode, setMode] = useState<'list' | 'add' | string>(profiles.length ? 'list' : 'add');
  const [initial, setInitial] = useState<ProfileDraft | undefined>(undefined);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!profiles.length) setInitial(guestDraft());
  }, [profiles.length]);

  function open(p: Profile, path: string) {
    setActive(p.id);
    router.push(path);
  }

  async function makeDefault(p: Profile) {
    setError('');
    const res = await postJson(`/api/profiles/${p.id}/default`, {});
    if (!res.ok) return setError(res.data.message ?? 'Could not update.');
    router.refresh();
  }

  async function remove(p: Profile) {
    if (!window.confirm(a.profiles.confirmDelete(p.name))) return;
    setError('');
    const res = await fetch(`/api/profiles/${p.id}`, { method: 'DELETE' }).catch(() => null);
    if (!res?.ok) return setError('Could not delete. Please try again.');
    router.refresh();
  }

  if (!profiles.length) {
    return (
      <>
        {welcome && me && <p className="success" role="status">{LOGIN[locale].welcomeReady(me.login)}</p>}
        <section className="panel">
          <h2>{a.profiles.addFirst}</h2>
          <p className="muted">{a.profiles.empty}</p>
          {initial && <p className="hint">We filled in the details you entered earlier in this browser. Please check them.</p>}
          <ProfileEditor key={initial ? 'guest' : 'empty'} initial={initial} firstProfile
            onDone={(p) => { setActive(p.id); router.push(ROUTES.today.path); }} />
        </section>
      </>
    );
  }

  const editing = profiles.find((p) => p.id === mode);
  if (mode === 'add' || editing) {
    return (
      <section className="panel">
        <h2>{editing ? a.profiles.editTitle : a.profiles.newTitle}</h2>
        <ProfileEditor key={mode} profile={editing} onDone={() => setMode('list')} onCancel={() => setMode('list')} />
      </section>
    );
  }

  return (
    <>
      {error && <p className="error" role="alert">{error}</p>}
      <ul className="profile-list">
        {profiles.map((p) => (
          <li key={p.id} className={p.isDefault ? 'profile-card default' : 'profile-card'}>
            <div className="avatar" aria-hidden="true">{p.name.trim().charAt(0).toUpperCase()}</div>
            <div className="profile-main">
              <p className="profile-name">
                {p.name} <span className="chip">{a.profiles.relations[p.relation]}</span>
                {p.isDefault && <span className="chip good">★ {a.profiles.isDefault}</span>}
              </p>
              <p className="muted small">{fmtDate(p.date)} · {fmtClock(p.time)} · {p.place}</p>
              <div className="profile-actions">
                <button type="button" className="pill primary" onClick={() => open(p, ROUTES.today.path)}>{a.profiles.dayToday}</button>
                <button type="button" className="pill" onClick={() => open(p, ROUTES.chart.path)}>{a.profiles.chart}</button>
                <button type="button" className="link-button" onClick={() => setMode(p.id)}>{a.profiles.edit}</button>
                {!p.isDefault && <button type="button" className="link-button" onClick={() => makeDefault(p)}>{a.profiles.makeDefault}</button>}
                <button type="button" className="link-button danger" onClick={() => remove(p)}>{a.profiles.delete}</button>
              </div>
              <ChartVersions profile={p} />
            </div>
          </li>
        ))}
      </ul>
      <button type="button" className="cta" onClick={() => setMode('add')}>＋ {a.profiles.add}</button>
    </>
  );
}

/** "Reading for: [Amma ▾] · Manage profiles": the switcher on Today and Chart. */
export function ProfileSwitcher({ label }: { label: string }) {
  const { a } = useI18n();
  const { profiles, active, setActive } = useAccount();
  if (!active) return null;
  return (
    <div className="profile-switcher">
      <label>
        <span>{label}</span>
        <select value={active.id} onChange={(e) => setActive(e.target.value)}>
          {profiles.map((p) => (
            <option key={p.id} value={p.id}>{p.name} ({a.profiles.relations[p.relation]})</option>
          ))}
        </select>
      </label>
      <ChartVersionPicker profile={active} />
      <Link href={ROUTES.profiles.path}>{a.profiles.manage}</Link>
    </div>
  );
}
