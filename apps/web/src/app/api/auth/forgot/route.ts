import { z } from 'zod';

import { forgotPassword } from '@/lib/server/accounts';
import { fail, allow, clientIp, ok, readBody } from '@/lib/server/guard';
import { EMAIL_OFF_MESSAGE, loginWith } from '@/lib/server/login-mode';
import { accountsOpen, CLOSED_MESSAGE } from '@/lib/server/mail';
import { LoginId } from '@/lib/server/schemas';

export const dynamic = 'force-dynamic';

const Body = z.object({ login: LoginId }).strict();

/** POST /api/auth/forgot: username or email; emails a reset link to the account's own address. Same answer either way. */
export async function POST(req: Request) {
  // Email links are switched off while people sign in with a username (D25).
  if (loginWith() === 'username') return fail(404, 'email_off', EMAIL_OFF_MESSAGE);
  const body = await readBody(req, Body);
  if ('response' in body) return body.response;
  if (!accountsOpen()) return fail(503, 'accounts_closed', CLOSED_MESSAGE);
  const { login } = body.data;
  if (await allow(`forgot:ip:${clientIp(req)}`, 10, 3600) && await allow(`forgot:login:${login}`, 3, 3600)) {
    await forgotPassword(login);
  }
  return ok();
}
