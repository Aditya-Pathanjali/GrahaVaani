import { z } from 'zod';

import { logIn } from '@/lib/server/accounts';
import { allow, clientIp, fail, ok, readBody } from '@/lib/server/guard';
import { AnyPassword, Email } from '@/lib/server/schemas';

export const dynamic = 'force-dynamic';

const Body = z.object({ email: Email, password: AnyPassword }).strict();

/** POST /api/auth/login: one message for an unknown email and a wrong password. */
export async function POST(req: Request) {
  const body = await readBody(req, Body);
  if ('response' in body) return body.response;
  const { email, password } = body.data;
  if (!allow(`login:ip:${clientIp(req)}`, 30, 900) || !allow(`login:email:${email.toLowerCase()}`, 10, 900)) {
    return fail(429, 'rate_limited', 'Too many attempts. Please wait 15 minutes and try again.');
  }
  const result = await logIn(email, password);
  if (result === 'wrong') return fail(401, 'wrong_login', 'That email and password do not match.');
  if (result === 'unverified') return fail(403, 'unverified', 'Please confirm your email first. We can send the link again.');
  return ok();
}
