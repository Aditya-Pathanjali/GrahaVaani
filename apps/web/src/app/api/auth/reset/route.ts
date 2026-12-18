import { z } from 'zod';

import { resetPassword } from '@/lib/server/accounts';
import { allow, clientIp, fail, ok, readBody } from '@/lib/server/guard';
import { EMAIL_OFF_MESSAGE, loginWith } from '@/lib/server/login-mode';
import { NewPassword, Token } from '@/lib/server/schemas';

export const dynamic = 'force-dynamic';

const Body = z.object({ token: Token, password: NewPassword }).strict();

/** POST /api/auth/reset: sets a new password from the emailed link; signs out every other browser. */
export async function POST(req: Request) {
  // Email links are switched off while people sign in with a username (D25).
  if (loginWith() === 'username') return fail(404, 'email_off', EMAIL_OFF_MESSAGE);
  const body = await readBody(req, Body);
  if ('response' in body) return body.response;
  if (!await allow(`reset:ip:${clientIp(req)}`, 20, 3600)) return fail(429, 'rate_limited', 'Too many attempts. Please try again later.');
  if (!(await resetPassword(body.data.token, body.data.password))) {
    return fail(400, 'bad_link', 'This link has expired or was already used. Ask for a new one.');
  }
  return ok();
}
