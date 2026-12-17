// Server-only. Outgoing email (decision D18). In MAIL_MODE=dev nothing is sent: messages
// go to the local dev inbox at /dev/inbox. Any other mode fails closed until a sender is added.
import { env } from '@/lib/env';

import { db, now } from './db';

export function devMailEnabled(): boolean {
  return process.env.NODE_ENV !== 'production' && process.env.MAIL_MODE === 'dev';
}

/** New accounts and password resets need email; until a real sender exists they are open only in dev mode. */
export function accountsOpen(): boolean {
  return devMailEnabled();
}

export const CLOSED_MESSAGE = 'Creating accounts is not open yet on this test site. Everything else works without an account.';

export function appUrl(path: string): string {
  return new URL(path, env('APP_URL')).toString();
}

export function sendMail(to: string, subject: string, body: string): void {
  if (devMailEnabled()) {
    db().prepare('INSERT INTO dev_mail (to_addr, subject, body, created_at) VALUES (?, ?, ?, ?)').run(to, subject, body, now());
    return;
  }
  throw new Error('No email sender is configured (set MAIL_MODE=dev for local development).');
}

export type DevMail = { id: number; to_addr: string; subject: string; body: string; created_at: number };

export function devInbox(): DevMail[] {
  if (!devMailEnabled()) return [];
  return db().prepare('SELECT * FROM dev_mail ORDER BY id DESC LIMIT 50').all() as DevMail[];
}
