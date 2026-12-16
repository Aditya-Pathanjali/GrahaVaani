// Server-only. Sign-in sessions (decision D18): a random token in an httpOnly cookie,
// stored only as a hash, so logout and password change revoke it at once (requirements §10.7).
import { cookies } from 'next/headers';

import { db, now } from './db';
import { newId, newToken, tokenHash } from './crypto';

export const SESSION_COOKIE = 'gv_session';
const DAYS_30 = 30 * 24 * 60 * 60 * 1000;

export type SessionUser = { id: string; email: string; verified: boolean };

export async function startSession(userId: string): Promise<void> {
  const token = newToken();
  const t = now();
  db().prepare('INSERT INTO sessions (id, user_id, token_hash, created_at, expires_at) VALUES (?, ?, ?, ?, ?)')
    .run(newId(), userId, tokenHash(token), t, t + DAYS_30);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: DAYS_30 / 1000,
  });
}

/** The signed-in user, or null. Safe to call from any server component or route. */
export async function currentUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  const row = db().prepare(
    `SELECT u.id, u.email, u.email_verified_at FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`,
  ).get(tokenHash(token), now()) as { id: string; email: string; email_verified_at: number | null } | undefined;
  return row ? { id: row.id, email: row.email, verified: row.email_verified_at != null } : null;
}

/** Ends this browser's session. */
export async function endSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) db().prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash(token));
  jar.delete(SESSION_COOKIE);
}

/** Ends every session of a user (password change, "sign out everywhere", account deletion). */
export function endAllSessions(userId: string): void {
  db().prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
}
