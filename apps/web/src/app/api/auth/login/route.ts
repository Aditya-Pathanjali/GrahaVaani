import { z } from 'zod';

import { logIn } from '@/lib/server/accounts';
import { allow, clientIp, fail, ok, readBody } from '@/lib/server/guard';
import { loginWith } from '@/lib/server/login-mode';
import { AnyPassword, LoginId } from '@/lib/server/schemas';

export const dynamic = 'force-dynamic';

const Body = z.object({ login: LoginId, password: AnyPassword }).strict();

/** POST /api/auth/login: username or email. One message for an unknown login and a wrong password. */
export async function POST(req: Request) {
  const body = await readBody(req, Body);
  if ('response' in body) return body.response;
  const { login, password } = body.data;
  if (!await allow(`login:ip:${clientIp(req)}`, 30, 900) || !await allow(`login:user:${login}`, 10, 900)) {
    return fail(429, 'rate_limited', 'Too many attempts. Please wait 15 minutes and try again.');
  }
  const result = await logIn(login, password, loginWith() === 'email');
  if (result === 'wrong') return fail(401, 'wrong_login', 'That username or email and password do not match.');
  if (result === 'unverified') return fail(403, 'unverified', 'Please confirm your email first. We can send the link again.');
  return ok();
}
