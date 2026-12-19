'use client';

import { useState, type FormEvent } from 'react';

import { useI18n } from '@/lib/i18n/client';
import { CONTACT, TOPICS, type Topic } from '@/lib/i18n/ui-contact';

/** The Contact page: a short form that emails the site owner. `open` is false until mail is set up. */
export function ContactView({ open }: { open: boolean }) {
  const { locale } = useI18n();
  const c = CONTACT[locale];
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<Topic>('question');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError(c.badEmail);
    if (message.trim().length < 10) return setError(c.tooShort);
    setState('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: name.trim() || undefined, email: email.trim(), topic, message: message.trim(), website: website || undefined }),
      });
      if (res.ok) {
        setState('sent');
        setMessage('');
        return;
      }
      const body = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
      setError(body.error === 'closed' ? c.closed : body.error === 'slow_down' ? c.slow
        : body.message === 'bad_email' ? c.badEmail : body.message === 'too_short' ? c.tooShort : c.failed);
    } catch {
      setError(c.failed);
    }
    setState('idle');
  }

  return (
    <section className="contact">
      <h1>{c.title}</h1>
      <p className="lead">{c.lead}</p>

      {!open ? (
        <p className="notice">{c.closed}</p>
      ) : state === 'sent' ? (
        <div className="notice success" role="status">
          <p>{c.sent}</p>
          <button type="button" className="secondary" onClick={() => setState('idle')}>{c.sendAnother}</button>
        </div>
      ) : (
        <form className="panel contact-form" onSubmit={submit} noValidate>
          <label>
            <span>{c.name} <span className="muted">{c.optional}</span></span>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" />
          </label>
          <label>
            {c.email}
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} autoComplete="email" required />
            <span className="hint">{c.emailHint}</span>
          </label>
          <label>
            {c.topic}
            <select value={topic} onChange={(e) => setTopic(e.target.value as Topic)}>
              {TOPICS.map((k) => <option key={k} value={k}>{c.topics[k]}</option>)}
            </select>
          </label>
          <label>
            {c.message}
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={6} maxLength={3000} required />
            <span className="hint">{c.messageHint}</span>
          </label>
          <label className="contact-trap" aria-hidden="true">
            Website
            <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button type="submit" className="cta" disabled={state === 'sending'}>{state === 'sending' ? c.sending : c.send}</button>
          <p className="hint">{c.privacy}</p>
        </form>
      )}

      <section>
        <h2>{c.before}</h2>
        <ul className="plain">
          {c.beforeItems.map((x) => <li key={x}>{x}</li>)}
        </ul>
      </section>
    </section>
  );
}
