// Server-only. Outgoing email (decisions D18, D24).
//   MAIL_MODE=dev     nothing is sent; messages go to the local dev inbox at /dev/inbox (never in production).
//   MAIL_MODE=resend  sent through Resend's HTTPS API with RESEND_API_KEY, from MAIL_FROM.
// Anything else fails closed: accounts stay closed and nothing is sent.
import { env, optionalEnv } from '@/lib/env';

import { many, run } from './db';

export function devMailEnabled(): boolean {
  return process.env.NODE_ENV !== 'production' && process.env.MAIL_MODE === 'dev';
}

function resendEnabled(): boolean {
  return process.env.MAIL_MODE === 'resend' && !!optionalEnv('RESEND_API_KEY') && !!optionalEnv('MAIL_FROM');
}

/** New accounts and password resets need email, so they are open only when a sender is configured. */
export function accountsOpen(): boolean {
  return devMailEnabled() || resendEnabled();
}

/** The contact form needs an inbox to send to (CONTACT_EMAIL) and a working mail sender. */
export function contactOpen(): boolean {
  return accountsOpen() && !!optionalEnv('CONTACT_EMAIL');
}

export const CLOSED_MESSAGE = 'Creating accounts is not open yet on this test site. Everything else works without an account.';

export function appUrl(path: string): string {
  return new URL(path, env('APP_URL')).toString();
}

/**
 * Sends one email to `to` (the address saved on the account). Never throws: a failure is logged for
 * the site owner (status and the sender's reason, never the body or the key) and reported as false,
 * so sign-up and "forgot password" still answer the same way whether or not an account exists.
 */
export async function sendMail(to: string, subject: string, body: string): Promise<boolean> {
  try {
    if (devMailEnabled()) {
      await run('INSERT INTO dev_mail (to_addr, subject, body) VALUES ($1, $2, $3)', [to, subject, body]);
      return true;
    }
    if (resendEnabled()) return await sendWithResend(to, subject, body);
    console.error('[mail] not sent: no email sender is configured (MAIL_MODE=dev locally, or MAIL_MODE=resend).');
  } catch (e) {
    console.error(`[mail] not sent: ${(e as Error).message}`);
  }
  return false;
}

const escapeHtml = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** The same message as simple HTML: paragraphs, and every link of this site as a clickable button. */
function toHtml(text: string): string {
  const site = new URL(env('APP_URL')).origin;
  const paras = text.split(/\n{2,}/).map((p) => {
    const lines = p.split('\n').map((line) => {
      const safe = escapeHtml(line);
      return safe.replace(/https?:\/\/\S+/g, (url) => {
        const real = url.replace(/&#38;/g, '&');
        return real.startsWith(site)
          ? `<a href="${url}" style="display:inline-block;margin:6px 0;padding:10px 18px;background:#b8541c;color:#ffffff;border-radius:6px;text-decoration:none;font-weight:600">Open link</a><br><span style="font-size:12px;color:#6b5b4b;word-break:break-all">${url}</span>`
          : url;
      });
    });
    return `<p style="margin:0 0 14px">${lines.join('<br>')}</p>`;
  });
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#2b2118;max-width:560px">
<p style="font-size:18px;font-weight:700;color:#b8541c;margin:0 0 16px">GrahaVaani</p>${paras.join('')}</div>`;
}

/**
 * POST https://api.resend.com/emails with a text and an HTML part. One retry after a second for
 * "too many requests" or a server error, with the same idempotency key so it is never sent twice.
 */
async function sendWithResend(to: string, subject: string, text: string): Promise<boolean> {
  const key = crypto.randomUUID();
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env('RESEND_API_KEY')}`, 'content-type': 'application/json', 'idempotency-key': key,
      },
      body: JSON.stringify({ from: env('MAIL_FROM'), to: [to], subject, text, html: toHtml(text) }),
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) return true;
    const reason = ((await res.json().catch(() => ({}))) as { message?: string }).message ?? '';
    if (attempt === 0 && (res.status === 429 || res.status >= 500)) {
      await new Promise((r) => setTimeout(r, 1000));
      continue;
    }
    // e.g. 403 "You can only send testing emails to your own email address": verify a domain in Resend.
    throw new Error(`Resend refused the message (HTTP ${res.status}) ${reason}`.trim());
  }
  return false;
}

export type DevMail = { id: string; to_addr: string; subject: string; body: string; created_at: Date };

export async function devInbox(): Promise<DevMail[]> {
  if (!devMailEnabled()) return [];
  return many<DevMail>('SELECT * FROM dev_mail ORDER BY id DESC LIMIT 50');
}
