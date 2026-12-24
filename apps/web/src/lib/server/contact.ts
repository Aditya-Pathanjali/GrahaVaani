// Server-only. Contact page messages (decision D29): emailed to CONTACT_EMAIL when mail is set up,
// otherwise kept encrypted in the database. The owner reads them with `npm run messages`.
import { optionalEnv } from '@/lib/env';

import { encryptJson, newId } from './crypto';
import { run } from './db';
import { accountsOpen, sendMail } from './mail';

export type ContactMessage = { name?: string; email: string; topic: string; message: string };

function inbox(): string | undefined {
  return accountsOpen() ? optionalEnv('CONTACT_EMAIL') : undefined;
}

export function contactOpen(): boolean {
  return !!inbox() || (!!optionalEnv('DATABASE_URL') && !!optionalEnv('BIRTH_DATA_KEY'));
}

/** Messages older than this are removed, as the Privacy Policy says. */
export async function purgeMessages(): Promise<void> {
  await run("DELETE FROM contact_messages WHERE created_at < now() - interval '180 days'");
}

/** Delivers one message by email, or stores it. False when neither worked. Never logs the message. */
export async function deliver(m: ContactMessage): Promise<boolean> {
  const to = inbox();
  if (to) {
    const text = [
      `New message from the Astromihira contact page.`, ``, `From: ${m.name || '(no name)'} <${m.email}>`,
      `About: ${m.topic}`, ``, m.message, ``, `Reply to ${m.email} to answer.`,
    ].join('\n');
    if (await sendMail(to, `[Astromihira contact] ${m.topic}: ${(m.name || m.email).slice(0, 60)}`, text)) return true;
  }
  try {
    const id = newId();
    await run('INSERT INTO contact_messages (id, data) VALUES ($1, $2)', [id, encryptJson(m, `contact:${id}`)]);
    await purgeMessages().catch(() => undefined);
    return true;
  } catch (e) {
    console.error(`[contact] not saved: ${(e as Error).message}`);
    return false;
  }
}
