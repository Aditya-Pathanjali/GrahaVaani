// Server-only. Sign-in sessions (decision D18): a random token in an httpOnly cookie,
// stored only as a hash, so logout and password change revoke it at once (requirements §10.7).
import { cookies } from 'next/headers';

import { one, run } from './db';
import { newId, newToken, tokenHash } from './crypto';

export const SESSION_COOKIE = 'gv_session';
const DAYS_30 = 30 * 24 * 60 * 60 * 1000;

/** `login` is what the person signs in with: their username, or their email (LOGIN_WITH=email). */
export type SessionUser = { id: string; email: string | null; username: string | null; login: string; verified: boolean };

export async function startSession(userId: string): Promise<void> {
  const token = newToken();
  await run(
    "INSERT INTO sessions (id, user_id, token_hash, expires_at) VALUES ($1, $2, $3, now() + interval '30 days')",
    [newId(), userId, tokenHash(token)],
  );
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
  const row = await one<{ id: string; email: string | null; username: string | null; email_verified_at: Date | null }>(
    `SELECT u.id, u.email, u.username, u.email_verified_at FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [tokenHash(token)],
  );
  if (!row) return null;
  return {
    id: row.id, email: row.email, username: row.username, login: row.username ?? row.email ?? '',
    // True when the email is confirmed, or there is no email to confirm.
    verified: row.email == null || row.email_verified_at != null,
  };
}

/** Ends this browser's session. */
export async function endSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await run('DELETE FROM sessions WHERE token_hash = $1', [tokenHash(token)]);
  jar.delete(SESSION_COOKIE);
}

/** Ends every session of a user (password change, "sign out everywhere", account deletion). */
export async function endAllSessions(userId: string): Promise<void> {
  await run('DELETE FROM sessions WHERE user_id = $1', [userId]);
}
