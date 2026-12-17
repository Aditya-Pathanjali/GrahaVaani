import { z } from 'zod';

import { forgotPassword } from '@/lib/server/accounts';
import { fail, allow, clientIp, ok, readBody } from '@/lib/server/guard';
import { accountsOpen, CLOSED_MESSAGE } from '@/lib/server/mail';
import { Email } from '@/lib/server/schemas';

export const dynamic = 'force-dynamic';

const Body = z.object({ email: Email }).strict();

/** POST /api/auth/forgot: emails a reset link if the account exists; the answer is the same either way. */
export async function POST(req: Request) {
  const body = await readBody(req, Body);
  if ('response' in body) return body.response;
  if (!accountsOpen()) return fail(503, 'accounts_closed', CLOSED_MESSAGE);
  const { email } = body.data;
  if (allow(`forgot:ip:${clientIp(req)}`, 10, 3600) && allow(`forgot:email:${email.toLowerCase()}`, 3, 3600)) {
    await forgotPassword(email);
  }
  return ok();
}
