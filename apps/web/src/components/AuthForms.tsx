'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useId, useState, type FormEvent } from 'react';

import { postJson } from '@/lib/account-client';
import { useI18n } from '@/lib/i18n/client';
import { LEGAL } from '@/lib/i18n/ui-legal';
import { LOGIN } from '@/lib/i18n/ui-login';
import { safeNext } from '@/lib/safe-next';
import { PrivacyLine } from '@/components/PrivacyNote';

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

/** username (default): no email is sent (D25). email: confirmation and reset links are emailed (D24, D28). */
export type LoginWith = 'username' | 'email';

/** Sign-up: an optional username (made from the email when empty). Sign-in: username or email in one box. */
function UsernameInput({ value, onChange, isNew }: { value: string; onChange: (v: string) => void; isNew?: boolean }) {
  const id = useId();
  const { locale, a } = useI18n();
  const l = LOGIN[locale];
  return (
    <div className="field">
      <label htmlFor={id}>{isNew ? <>{l.username} <span className="muted">{a.profiles.optional}</span></> : l.loginId}</label>
      <input id={id} type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} value={value}
        maxLength={isNew ? 30 : 254} onChange={(e) => onChange(e.target.value)} required={!isNew}
        aria-describedby={isNew ? `${id}-hint` : undefined} />
      {isNew && <p className="hint" id={`${id}-hint`}>{l.usernameHint}</p>}
    </div>
  );
}

export function LoginForm({ next, mode = 'username' }: { next?: string; mode?: LoginWith }) {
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
    const res = await postJson('/api/auth/login', { login: email, password });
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
      <UsernameInput value={email} onChange={setEmail} />
      <PasswordInput label={a.password} value={password} onChange={setPassword} autoComplete="current-password" />
      {mode === 'email' && <p className="right"><Link href="/forgot">{a.login.forgot}</Link></p>}
      {error && <p className="error" role="alert">{error}</p>}
      {unverified && <ResendLink login={email} />}
      <button type="submit" className="cta wide" disabled={busy}>{busy ? a.working : a.login.button}</button>
    </form>
  );
}

export function SignupForm({ devInbox, mode = 'username' }: { devInbox: boolean; mode?: LoginWith }) {
  const { a, t, locale } = useI18n();
  const [before, after] = LEGAL[locale].signup.split('{terms}');
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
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
    const res = await postJson('/api/auth/signup', { email, username, password, consent: true });
    setBusy(false);
    if (!res.ok) return setError(res.data.message ?? 'Something went wrong.');
    if (mode === 'username') {
      // Signed in already: go and add the first birth chart.
      router.replace('/profiles?welcome=1');
      router.refresh();
      return;
    }
    setSentTo(email.trim());
  }

  if (sentTo) return <CheckEmail email={sentTo} devInbox={devInbox} />;

  return (
    <form className="auth-form" onSubmit={submit} noValidate>
      <EmailInput value={email} onChange={setEmail} />
      <UsernameInput value={username} onChange={setUsername} isNew />
      <PasswordInput label={a.password} value={password} onChange={setPassword} autoComplete="new-password"
        hint={a.signup.passwordHint} />
      {mode === 'username' && <p className="notice small">{LOGIN[locale].noRecovery}</p>}
      <label className="check">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>{a.signup.consent} <Link href="/privacy">{t.privacy}</Link></span>
      </label>
      <p className="hint">{before}<Link href="/terms">{t.terms}</Link>{after}</p>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" className="cta wide" disabled={busy}>{busy ? a.working : a.signup.button}</button>
      <PrivacyLine kind="signup" />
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
      <ResendLink login={email} />
      {devInbox && <p className="hint"><Link href="/dev/inbox">{a.checkEmail.devInbox}</Link></p>}
    </div>
  );
}

function ResendLink({ login }: { login: string }) {
  const { a } = useI18n();
  const [sent, setSent] = useState(false);
  if (sent) return <p className="hint">{a.checkEmail.sent}</p>;
  return (
    <button type="button" className="link-button" onClick={async () => {
      await postJson('/api/auth/resend', { login });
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
  const { a, locale } = useI18n();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const res = await postJson('/api/auth/forgot', { login: email });
    setBusy(false);
    if (!res.ok) return setError(res.data.message ?? 'Something went wrong.');
    setSent(true);
  }

  if (sent) {
    return (
      <div className="auth-done" role="status">
        <p className="auth-icon" aria-hidden="true">✉️</p>
        <p>{LOGIN[locale].forgotSent}</p>
        <Link href="/login">{a.forgot.back}</Link>
      </div>
    );
  }
  return (
    <form className="auth-form" onSubmit={submit} noValidate>
      <UsernameInput value={email} onChange={setEmail} />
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
