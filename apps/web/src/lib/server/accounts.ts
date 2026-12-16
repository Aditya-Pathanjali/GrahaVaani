// Server-only. Sign-up, login, email confirmation, password reset and account removal (decision D18).
// Sign-up and "forgot password" answer the same way whether or not the email exists (requirements §10.5).
import { db, now } from './db';
import { dummyHash, hashPassword, newId, newToken, tokenHash, verifyPassword } from './crypto';
import { appUrl, sendMail } from './mail';
import { endAllSessions, startSession } from './session';

const HOUR = 60 * 60 * 1000;

type UserRow = { id: string; email: string; password_hash: string; email_verified_at: number | null; created_at: number };

export const normEmail = (email: string) => email.trim().toLowerCase();

function userByEmail(email: string): UserRow | undefined {
  return db().prepare('SELECT * FROM users WHERE email = ?').get(normEmail(email)) as UserRow | undefined;
}

export function userById(id: string): UserRow | undefined {
  return db().prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
}

export function tx<T>(fn: () => T): T {
  const d = db();
  d.exec('BEGIN IMMEDIATE');
  try {
    const out = fn();
    d.exec('COMMIT');
    return out;
  } catch (e) {
    d.exec('ROLLBACK');
    throw e;
  }
}

/** A new single-use link token; older unused ones of the same kind stop working. */
function issueToken(userId: string, kind: 'verify' | 'reset', ttl: number): string {
  const token = newToken();
  tx(() => {
    db().prepare('DELETE FROM email_tokens WHERE user_id = ? AND kind = ?').run(userId, kind);
    db().prepare('INSERT INTO email_tokens (id, user_id, kind, token_hash, expires_at) VALUES (?, ?, ?, ?, ?)')
      .run(newId(), userId, kind, tokenHash(token), now() + ttl);
  });
  return token;
}

/** Marks a token used and returns its user id, or null when it is unknown, used or expired. */
function consumeToken(token: string, kind: 'verify' | 'reset'): string | null {
  return tx(() => {
    const row = db().prepare(
      'SELECT id, user_id FROM email_tokens WHERE token_hash = ? AND kind = ? AND used_at IS NULL AND expires_at > ?',
    ).get(tokenHash(token), kind, now()) as { id: string; user_id: string } | undefined;
    if (!row) return null;
    db().prepare('UPDATE email_tokens SET used_at = ? WHERE id = ?').run(now(), row.id);
    return row.user_id;
  });
}

function sendVerification(user: { id: string; email: string }): void {
  const link = appUrl(`/verify?token=${issueToken(user.id, 'verify', 24 * HOUR)}`);
  sendMail(user.email, 'Confirm your GrahaVaani account',
    `Namaste,\n\nPlease confirm your email to start using your GrahaVaani account:\n${link}\n\nThe link works for 24 hours. If you did not sign up, you can ignore this email.`);
}

export async function signUp(email: string, password: string): Promise<void> {
  const existing = userByEmail(email);
  if (existing) {
    if (existing.email_verified_at == null) {
      sendVerification(existing);
    } else {
      sendMail(existing.email, 'Your GrahaVaani account',
        `Namaste,\n\nSomeone (maybe you) tried to create a GrahaVaani account with this email, but you already have one.\nSign in: ${appUrl('/login')}\nForgot your password? ${appUrl('/forgot')}\n\nIf this was not you, no action is needed.`);
    }
    await dummyHash(); // keep the timing similar to a new sign-up
    return;
  }
  const user = { id: newId(), email: normEmail(email) };
  db().prepare('INSERT INTO users (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)')
    .run(user.id, user.email, await hashPassword(password), now());
  sendVerification(user);
}

export async function resendVerification(email: string): Promise<void> {
  const user = userByEmail(email);
  if (user && user.email_verified_at == null) sendVerification(user);
}

export async function confirmEmail(token: string): Promise<boolean> {
  const userId = consumeToken(token, 'verify');
  if (!userId) return false;
  db().prepare('UPDATE users SET email_verified_at = COALESCE(email_verified_at, ?) WHERE id = ?').run(now(), userId);
  await startSession(userId);
  return true;
}

export type LoginResult = 'ok' | 'wrong' | 'unverified';

export async function logIn(email: string, password: string): Promise<LoginResult> {
  const user = userByEmail(email);
  const good = await verifyPassword(password, user?.password_hash ?? (await dummyHash()));
  if (!user || !good) return 'wrong';
  if (user.email_verified_at == null) return 'unverified';
  await startSession(user.id);
  return 'ok';
}

export async function forgotPassword(email: string): Promise<void> {
  const user = userByEmail(email);
  if (!user) return;
  const link = appUrl(`/reset?token=${issueToken(user.id, 'reset', HOUR)}`);
  sendMail(user.email, 'Reset your GrahaVaani password',
    `Namaste,\n\nUse this link to choose a new password:\n${link}\n\nThe link works for 1 hour. If you did not ask for this, you can ignore this email; your password stays the same.`);
}

export async function resetPassword(token: string, password: string): Promise<boolean> {
  const userId = consumeToken(token, 'reset');
  if (!userId) return false;
  db().prepare('UPDATE users SET password_hash = ?, email_verified_at = COALESCE(email_verified_at, ?) WHERE id = ?')
    .run(await hashPassword(password), now(), userId);
  endAllSessions(userId);
  await startSession(userId);
  return true;
}

export async function changePassword(userId: string, current: string, next: string): Promise<boolean> {
  const user = userById(userId);
  if (!user || !(await verifyPassword(current, user.password_hash))) return false;
  db().prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(await hashPassword(next), userId);
  endAllSessions(userId);
  await startSession(userId);
  return true;
}

/** Deletes the account and, by cascade, every session, token and saved profile. */
export async function deleteAccount(userId: string, password: string): Promise<boolean> {
  const user = userById(userId);
  if (!user || !(await verifyPassword(password, user.password_hash))) return false;
  db().prepare('DELETE FROM users WHERE id = ?').run(userId);
  return true;
}
