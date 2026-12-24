// Server-only. Sign-up, login, email confirmation, password reset and account removal (decisions D18, D24, D25).
// Sign-up and "forgot password" answer the same way whether or not the email exists (requirements §10.5).
import { many, one, run, tx, type Db } from './db';
import { dummyHash, hashPassword, newId, newToken, tokenHash, verifyPassword } from './crypto';
import { appUrl, sendMail } from './mail';
import { endAllSessions, startSession } from './session';

/** Version of the privacy terms a user agrees to at sign-up; bump it when /privacy changes. */
export const POLICY_VERSION = '2026-12-19';

type UserRow = {
  id: string; email: string | null; username: string | null; password_hash: string; email_verified_at: Date | null; created_at: Date;
};

export const normEmail = (email: string) => email.trim().toLowerCase();

function userByEmail(email: string): Promise<UserRow | undefined> {
  return one<UserRow>('SELECT * FROM users WHERE email = $1', [normEmail(email)]);
}

export function userById(id: string): Promise<UserRow | undefined> {
  return one<UserRow>('SELECT * FROM users WHERE id = $1', [id]);
}

/** What the user agreed to, and when (for the data export). */
export function listConsents(userId: string): Promise<{ policy_version: string; accepted_at: Date }[]> {
  return many('SELECT policy_version, accepted_at FROM consents WHERE user_id = $1 ORDER BY accepted_at', [userId]);
}

/** A new single-use link token; older unused ones of the same kind stop working. */
async function issueToken(userId: string, kind: 'verify' | 'reset', hours: number): Promise<string> {
  const token = newToken();
  await tx(async (c) => {
    await run('DELETE FROM email_tokens WHERE user_id = $1 AND kind = $2', [userId, kind], c);
    await run(
      `INSERT INTO email_tokens (id, user_id, kind, token_hash, expires_at)
       VALUES ($1, $2, $3, $4, now() + make_interval(hours => $5))`,
      [newId(), userId, kind, tokenHash(token), hours], c,
    );
  });
  return token;
}

/**
 * Marks a token used and returns its user id, or null when it is unknown, used or expired.
 * A single UPDATE, so two clicks on the same link cannot both use it.
 */
async function consumeToken(token: string, kind: 'verify' | 'reset', via?: Db): Promise<string | null> {
  const row = await one<{ user_id: string }>(
    `UPDATE email_tokens SET used_at = now()
     WHERE token_hash = $1 AND kind = $2 AND used_at IS NULL AND expires_at > now()
     RETURNING user_id`,
    [tokenHash(token), kind], via,
  );
  return row?.user_id ?? null;
}

async function sendVerification(user: { id: string; email: string | null }): Promise<void> {
  if (!user.email) return;
  const link = appUrl(`/verify?token=${await issueToken(user.id, 'verify', 24)}`);
  await sendMail(user.email, 'Confirm your Astromihira account',
    `Namaste,\n\nPlease confirm your email to start using your Astromihira account:\n${link}\n\nThe link works for 24 hours. If you did not sign up, you can ignore this email.`);
}

/** The account a sign-in name points to: an email address when it has an @, otherwise a username. */
function userByLogin(login: string): Promise<UserRow | undefined> {
  const v = login.trim().toLowerCase();
  return one<UserRow>(v.includes('@') ? 'SELECT * FROM users WHERE email = $1' : 'SELECT * FROM users WHERE username = $1', [v]);
}

/** A username made from the part of an email before the @: allowed characters only, 3–30 long. */
export function usernameFromEmail(email: string): string {
  let base = email.split('@')[0].split('+')[0].toLowerCase().replace(/[^a-z0-9._-]/g, '').replace(/^[._-]+/, '').slice(0, 24);
  if (base.length < 3) base = `user${base}`;
  return base;
}

const randomDigits = () => String(Math.floor(1000 + Math.random() * 9000));

type Created = { id: string; username: string } | 'email_taken' | 'username_taken';

/**
 * Inserts the user and the consent record (D24, D25). With no username chosen, one is made from the
 * email, with digits added if that name is taken; a chosen username is never changed.
 */
async function createAccount(email: string, chosen: string | undefined, hash: string): Promise<Created> {
  const mail = normEmail(email);
  if (await userByEmail(mail)) return 'email_taken';
  const base = chosen ?? usernameFromEmail(mail);
  for (let attempt = 0; attempt < 6; attempt++) {
    if (chosen && attempt > 0) break;
    const username = attempt === 0 ? base : `${base.slice(0, 25)}${randomDigits()}`;
    const id = newId();
    const created = await tx(async (c) => {
      const row = await one<{ id: string }>(
        'INSERT INTO users (id, username, email, password_hash) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING RETURNING id',
        [id, username, mail, hash], c,
      );
      if (row) await run('INSERT INTO consents (id, user_id, policy_version) VALUES ($1, $2, $3)', [newId(), id, POLICY_VERSION], c);
      return !!row;
    });
    if (created) return { id, username };
    // Lost a race for the email, or the username is in use: say which, or try another made-up name.
    if (await userByEmail(mail)) return 'email_taken';
  }
  return 'username_taken';
}

export type SignUpResult = { ok: true; username?: string } | { ok: false; error: 'username_taken' | 'email_taken' };

/**
 * Email mode (LOGIN_WITH=email): creates the account and emails a confirmation link to the address given.
 * An email already in use gets an email instead (a fresh link if it was never confirmed, else a
 * "you already have an account" note) and the answer is the same, so sign-up does not reveal who
 * has an account (requirements §10.5). Only a chosen username that is taken is reported.
 */
export async function signUp(email: string, chosen: string | undefined, password: string): Promise<SignUpResult> {
  // Hash first, whether or not the email is known, so both paths take the same time.
  const hash = await hashPassword(password);
  const res = await createAccount(email, chosen, hash);
  if (res === 'username_taken') return { ok: false, error: 'username_taken' };
  if (res !== 'email_taken') {
    await sendVerification({ id: res.id, email: normEmail(email) });
    return { ok: true };
  }
  const existing = await userByEmail(email);
  if (!existing?.email) return { ok: true };
  if (existing.email_verified_at == null) {
    await sendVerification(existing);
  } else {
    await sendMail(existing.email, 'Your Astromihira account',
      `Namaste,\n\nSomeone (maybe you) tried to create an Astromihira account with this email, but you already have one.\n${existing.username ? `Your username: ${existing.username}\n` : ''}Sign in: ${appUrl('/login')}\nForgot your password? ${appUrl('/forgot')}\n\nIf this was not you, no action is needed.`);
  }
  return { ok: true };
}

/** Username mode (LOGIN_WITH=username, D25): no email is sent; the account is signed in straight away. */
export async function signUpWithUsername(email: string, chosen: string | undefined, password: string): Promise<SignUpResult> {
  const res = await createAccount(email, chosen, await hashPassword(password));
  if (typeof res === 'string') return { ok: false, error: res };
  await startSession(res.id);
  return { ok: true, username: res.username };
}

/** Sends the confirmation link again, to the account's own email, if it was never confirmed. */
export async function resendVerification(login: string): Promise<void> {
  const user = await userByLogin(login);
  if (user?.email && user.email_verified_at == null) await sendVerification(user);
}

export async function confirmEmail(token: string): Promise<boolean> {
  const userId = await tx(async (c) => {
    const id = await consumeToken(token, 'verify', c);
    if (id) await run('UPDATE users SET email_verified_at = COALESCE(email_verified_at, now()) WHERE id = $1', [id], c);
    return id;
  });
  if (!userId) return false;
  await startSession(userId);
  return true;
}

export type LoginResult = 'ok' | 'wrong' | 'unverified';

/**
 * Sign in with a username or an email. Same time and the same answer for an unknown login and a
 * wrong password. With `requireConfirmed` (email mode) an unconfirmed email must be confirmed first.
 */
export async function logIn(login: string, password: string, requireConfirmed: boolean): Promise<LoginResult> {
  const user = await userByLogin(login);
  const good = await verifyPassword(password, user?.password_hash ?? (await dummyHash()));
  if (!user || !good) return 'wrong';
  if (requireConfirmed && user.email && user.email_verified_at == null) return 'unverified';
  await startSession(user.id);
  return 'ok';
}

/** Emails a reset link to the account's own address (never to one typed in the form). Silent when unknown. */
export async function forgotPassword(login: string): Promise<void> {
  const user = await userByLogin(login);
  if (!user?.email) return;
  const link = appUrl(`/reset?token=${await issueToken(user.id, 'reset', 1)}`);
  await sendMail(user.email, 'Reset your Astromihira password',
    `Namaste,\n\nUse this link to choose a new password${user.username ? ` for the account ${user.username}` : ''}:\n${link}\n\nThe link works for 1 hour. If you did not ask for this, you can ignore this email; your password stays the same.`);
}

export async function resetPassword(token: string, password: string): Promise<boolean> {
  const hash = await hashPassword(password);
  const userId = await tx(async (c) => {
    const id = await consumeToken(token, 'reset', c);
    if (!id) return null;
    await run('UPDATE users SET password_hash = $1, email_verified_at = COALESCE(email_verified_at, now()) WHERE id = $2', [hash, id], c);
    await run('DELETE FROM sessions WHERE user_id = $1', [id], c);
    return id;
  });
  if (!userId) return false;
  await startSession(userId);
  return true;
}

export async function changePassword(userId: string, current: string, next: string): Promise<boolean> {
  const user = await userById(userId);
  if (!user || !(await verifyPassword(current, user.password_hash))) return false;
  await run('UPDATE users SET password_hash = $1 WHERE id = $2', [await hashPassword(next), userId]);
  await endAllSessions(userId);
  await startSession(userId);
  return true;
}

/** Deletes the account and, by cascade, every session, token, consent record and saved profile. */
export async function deleteAccount(userId: string, password: string): Promise<boolean> {
  const user = await userById(userId);
  if (!user || !(await verifyPassword(password, user.password_hash))) return false;
  await run('DELETE FROM users WHERE id = $1', [userId]);
  return true;
}
