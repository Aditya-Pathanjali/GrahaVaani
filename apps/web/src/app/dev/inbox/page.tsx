import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import { devInbox, devMailEnabled } from '@/lib/server/mail';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Dev inbox', robots: { index: false } };

/** Development only (MAIL_MODE=dev, never in production): the emails the site would have sent. */
export default async function Page() {
  if (!devMailEnabled()) notFound();
  const mails = await devInbox();
  return (
    <section>
      <h1>Dev inbox</h1>
      <p className="lead">Development only. Emails are not really sent; they appear here instead. Newest first.</p>
      {mails.length === 0 && <p className="muted">No emails yet.</p>}
      <ul className="plain dev-inbox">
        {mails.map((m) => (
          <li key={m.id} className="panel">
            <p className="small muted">To {m.to_addr} · {new Date(m.created_at).toLocaleString('en-IN')}</p>
            <h2>{m.subject}</h2>
            <p className="mail-body">{linkify(m.body)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function linkify(text: string): ReactNode[] {
  return text.split(/(https?:\/\/\S+)/g).map((part, i) =>
    /^https?:\/\//.test(part) ? <a key={i} href={part}>{part}</a> : part,
  );
}
