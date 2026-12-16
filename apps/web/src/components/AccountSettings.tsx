'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

import { PasswordInput } from '@/components/AuthForms';
import { postJson } from '@/lib/account-client';
import { useI18n } from '@/lib/i18n/client';

export function AccountSettings({ email }: { email: string }) {
  const { a } = useI18n();
  return (
    <div className="settings">
      <section className="panel">
        <h2>{a.account.signedInAs}</h2>
        <p className="big-email">{email}</p>
      </section>
      <ChangePassword />
      <section className="panel">
        <h2>{a.account.devices}</h2>
        <p className="muted">{a.account.devicesLead}</p>
        <SignOutEverywhere />
      </section>
      <section className="panel">
        <h2>{a.account.data}</h2>
        <p className="muted">{a.account.dataLead}</p>
        <a className="pill" href="/api/account/export" download>⬇ {a.account.download}</a>
      </section>
      <DeleteAccount />
    </div>
  );
}

function ChangePassword() {
  const { a } = useI18n();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (next.length < 10) return setMsg({ ok: false, text: 'Use at least 10 characters for the new password.' });
    setBusy(true);
    const res = await postJson('/api/account/password', { current, next });
    setBusy(false);
    if (!res.ok) return setMsg({ ok: false, text: res.data.message ?? 'Something went wrong.' });
    setCurrent('');
    setNext('');
    setMsg({ ok: true, text: a.account.changed });
  }

  return (
    <section className="panel">
      <h2>{a.account.changePassword}</h2>
      <form className="auth-form" onSubmit={submit} noValidate>
        <PasswordInput label={a.account.currentPassword} value={current} onChange={setCurrent} autoComplete="current-password" />
        <PasswordInput label={a.account.newPassword} value={next} onChange={setNext} autoComplete="new-password" hint={a.signup.passwordHint} />
        {msg && <p className={msg.ok ? 'success' : 'error'} role={msg.ok ? 'status' : 'alert'}>{msg.text}</p>}
        <button type="submit" className="cta" disabled={busy}>{busy ? a.working : a.account.update}</button>
      </form>
    </section>
  );
}

function SignOutEverywhere() {
  const { a } = useI18n();
  const router = useRouter();
  return (
    <button type="button" className="secondary" onClick={async () => {
      await postJson('/api/auth/logout', { all: true });
      router.replace('/login');
      router.refresh();
    }}>
      {a.account.signOutAll}
    </button>
  );
}

function DeleteAccount() {
  const { a } = useI18n();
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [sure, setSure] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const res = await postJson('/api/account/delete', { password });
    setBusy(false);
    if (!res.ok) return setError(res.data.message ?? 'Something went wrong.');
    try {
      localStorage.removeItem('grahavaani:profile');
    } catch {
      // nothing to clear
    }
    router.replace('/?deleted=1');
    router.refresh();
  }

  return (
    <section className="panel danger-zone">
      <h2>{a.account.danger}</h2>
      <p className="muted">{a.account.dangerLead}</p>
      <form className="auth-form" onSubmit={submit} noValidate>
        <PasswordInput label={a.password} value={password} onChange={setPassword} autoComplete="current-password" />
        <label className="check">
          <input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} />
          {a.account.confirm}
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="danger-button" disabled={busy || !sure || !password}>{busy ? a.working : a.account.deleteButton}</button>
      </form>
    </section>
  );
}
