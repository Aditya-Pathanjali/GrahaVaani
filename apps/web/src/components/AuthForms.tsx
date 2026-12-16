'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useId, useState, type FormEvent } from 'react';

import { postJson } from '@/lib/account-client';
import { useI18n } from '@/lib/i18n/client';

/** Only paths on this site may be used after sign-in (no open redirects). */
export function safeNext(next: string | null | undefined, fallback = '/today'): string {
  return next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : fallback;
}

export function PasswordInput({ label, value, onChange, autoComplete, hint }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: 'current-password' | 'new-password';
  hint?: string;
}) {
  const id = useId();
  const { a } = useI18n();
  const [shown, setShown] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="password-row">
        <input id={id} type={shown ? 'text' : 'password'} autoComplete={autoComplete} value={value}
          onChange={(e) => onChange(e.target.value)} maxLength={128} required
          aria-describedby={hint ? `${id}-hint` : undefined} />
        <button type="button" className="link-button" onClick={() => setShown((s) => !s)} aria-pressed={shown}>
          {shown ? a.hide : a.show}
        </button>
      </div>
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
    </div>
  );
}

function EmailInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const id = useId();
  const { a } = useI18n();
  return (
    <div className="field">
      <label htmlFor={id}>{a.email}</label>
      <input id={id} type="email" autoComplete="email" inputMode="email" value={value} maxLength={254}
        onChange={(e) => onChange(e.target.value)} required />
    </div>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const { a } = useI18n();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [unverified, setUnverified] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setUnverified(false);
    setBusy(true);
    const res = await postJson('/api/auth/login', { email, password });
    setBusy(false);
    if (!res.ok) {
      setUnverified(res.data.error === 'unverified');
      return setError(res.data.message ?? 'Something went wrong.');
    }
    router.replace(safeNext(next));
    router.refresh();
  }

  return (
    <form className="auth-form" onSubmit={submit} noValidate>
      <EmailInput value={email} onChange={setEmail} />
      <PasswordInput label={a.password} value={password} onChange={setPassword} autoComplete="current-password" />
      <p className="right"><Link href="/forgot">{a.login.forgot}</Link></p>
      {error && <p className="error" role="alert">{error}</p>}
      {unverified && <ResendLink email={email} />}
      <button type="submit" className="cta wide" disabled={busy}>{busy ? a.working : a.login.button}</button>
    </form>
  );
}

export function SignupForm({ devInbox }: { devInbox: boolean }) {
  const { a } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (password.length < 10) return setError('Use at least 10 characters for the password.');
    if (!consent) return setError('Please agree to how we keep your details.');
    setBusy(true);
    const res = await postJson('/api/auth/signup', { email, password, consent: true });
    setBusy(false);
    if (!res.ok) return setError(res.data.message ?? 'Something went wrong.');
    setSentTo(email.trim());
  }

  if (sentTo) return <CheckEmail email={sentTo} devInbox={devInbox} />;

  return (
    <form className="auth-form" onSubmit={submit} noValidate>
      <EmailInput value={email} onChange={setEmail} />
      <PasswordInput label={a.password} value={password} onChange={setPassword} autoComplete="new-password"
        hint={a.signup.passwordHint} />
      <label className="check">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>{a.signup.consent} <Link href="/privacy">Privacy</Link></span>
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" className="cta wide" disabled={busy}>{busy ? a.working : a.signup.button}</button>
    </form>
  );
}

function CheckEmail({ email, devInbox }: { email: string; devInbox: boolean }) {
  const { a } = useI18n();
  return (
    <div className="auth-done" role="status">
      <p className="auth-icon" aria-hidden="true">✉️</p>
      <h2>{a.checkEmail.title}</h2>
      <p>{a.checkEmail.lead(email)}</p>
      <ResendLink email={email} />
      {devInbox && <p className="hint"><Link href="/dev/inbox">{a.checkEmail.devInbox}</Link></p>}
    </div>
  );
}

function ResendLink({ email }: { email: string }) {
  const { a } = useI18n();
  const [sent, setSent] = useState(false);
  if (sent) return <p className="hint">{a.checkEmail.sent}</p>;
  return (
    <button type="button" className="link-button" onClick={async () => {
      await postJson('/api/auth/resend', { email });
      setSent(true);
    }}>
      {a.checkEmail.again}
    </button>
  );
}

/** The emailed link opens this page; confirming takes a click so link scanners cannot use the token up. */
export function VerifyButton({ token }: { token: string }) {
  const { a } = useI18n();
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    const res = await postJson('/api/auth/verify', { token });
    setBusy(false);
    if (!res.ok) return setError(res.data.message ?? 'Something went wrong.');
    router.replace('/profiles?welcome=1');
    router.refresh();
  }

  return (
    <div className="auth-form">
      {error ? (
        <>
          <p className="error" role="alert">{error}</p>
          <Link href="/login">{a.login.title}</Link>
        </>
      ) : (
        <button type="button" className="cta wide" disabled={busy} onClick={confirm}>{busy ? a.working : a.verify.button}</button>
      )}
    </div>
  );
}

export function ForgotForm() {
  const { a } = useI18n();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const res = await postJson('/api/auth/forgot', { email });
    setBusy(false);
    if (!res.ok) return setError(res.data.message ?? 'Something went wrong.');
    setSent(true);
  }

  if (sent) {
    return (
      <div className="auth-done" role="status">
        <p className="auth-icon" aria-hidden="true">✉️</p>
        <p>{a.forgot.sent}</p>
        <Link href="/login">{a.forgot.back}</Link>
      </div>
    );
  }
  return (
    <form className="auth-form" onSubmit={submit} noValidate>
      <EmailInput value={email} onChange={setEmail} />
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" className="cta wide" disabled={busy}>{busy ? a.working : a.forgot.button}</button>
      <p className="center"><Link href="/login">{a.forgot.back}</Link></p>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const { a } = useI18n();
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (password.length < 10) return setError('Use at least 10 characters for the password.');
    setBusy(true);
    const res = await postJson('/api/auth/reset', { token, password });
    setBusy(false);
    if (!res.ok) return setError(res.data.message ?? 'Something went wrong.');
    router.replace('/today');
    router.refresh();
  }

  return (
    <form className="auth-form" onSubmit={submit} noValidate>
      <PasswordInput label={a.reset.newPassword} value={password} onChange={setPassword} autoComplete="new-password"
        hint={a.signup.passwordHint} />
      {error && <p className="error" role="alert">{error}</p>}
      {error && <Link href="/forgot">{a.forgot.button}</Link>}
      <button type="submit" className="cta wide" disabled={busy}>{busy ? a.working : a.reset.button}</button>
    </form>
  );
}
