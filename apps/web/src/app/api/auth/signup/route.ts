import { z } from 'zod';

import { signUp, signUpWithUsername } from '@/lib/server/accounts';
import { allow, clientIp, fail, ok, readBody } from '@/lib/server/guard';
import { loginWith } from '@/lib/server/login-mode';
import { accountsOpen, CLOSED_MESSAGE } from '@/lib/server/mail';
import { Email, NewPassword, OptionalUsername } from '@/lib/server/schemas';

export const dynamic = 'force-dynamic';

const Body = z.object({
  email: Email,
  username: OptionalUsername,
  password: NewPassword,
  consent: z.literal(true, { message: 'Please agree to how we keep your details.' }),
}).strict();

/**
 * POST /api/auth/signup: email, optional username (made from the email when empty), password.
 * Email mode (default, D24): a confirmation link goes to the email; the answer never says whether the
 * email already had an account. Username mode (D25): signed in straight away, answers with the username.
 * 409 when a chosen username is taken (and, in username mode, when the email is taken).
 */
export async function POST(req: Request) {
  const body = await readBody(req, Body);
  if ('response' in body) return body.response;
  const mode = loginWith();
  if (mode === 'email' && !accountsOpen()) return fail(503, 'accounts_closed', CLOSED_MESSAGE);
  const { email, username, password } = body.data;
  if (!await allow(`signup:ip:${clientIp(req)}`, 10, 3600) || !await allow(`signup:email:${email.toLowerCase()}`, 5, 3600)) {
    return fail(429, 'rate_limited', 'Too many attempts. Please try again in an hour.');
  }
  const res = mode === 'email' ? await signUp(email, username, password) : await signUpWithUsername(email, username, password);
  if (res.ok) return ok(res.username ? { username: res.username } : {});
  return res.error === 'email_taken'
    ? fail(409, 'email_taken', 'An account with this email already exists. Sign in instead.')
    : fail(409, 'username_taken', 'That username is taken. Try another, or leave it empty.');
}
