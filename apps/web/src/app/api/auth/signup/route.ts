import { z } from 'zod';

import { signUp } from '@/lib/server/accounts';
import { allow, clientIp, fail, ok, readBody } from '@/lib/server/guard';
import { accountsOpen, CLOSED_MESSAGE } from '@/lib/server/mail';
import { Email, NewPassword } from '@/lib/server/schemas';

export const dynamic = 'force-dynamic';

const Body = z.object({
  email: Email,
  password: NewPassword,
  consent: z.literal(true, { message: 'Please agree to how we keep your details.' }),
}).strict();

/** POST /api/auth/signup. Always answers "check your email", whether or not the address is known. */
export async function POST(req: Request) {
  const body = await readBody(req, Body);
  if ('response' in body) return body.response;
  if (!accountsOpen()) return fail(503, 'accounts_closed', CLOSED_MESSAGE);
  const { email, password } = body.data;
  if (!allow(`signup:ip:${clientIp(req)}`, 10, 3600) || !allow(`signup:email:${email.toLowerCase()}`, 5, 3600)) {
    return fail(429, 'rate_limited', 'Too many attempts. Please try again in an hour.');
  }
  await signUp(email, password);
  return ok();
}
