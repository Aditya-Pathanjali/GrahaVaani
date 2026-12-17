import { z } from 'zod';

import { resendVerification } from '@/lib/server/accounts';
import { fail, allow, clientIp, ok, readBody } from '@/lib/server/guard';
import { accountsOpen, CLOSED_MESSAGE } from '@/lib/server/mail';
import { Email } from '@/lib/server/schemas';

export const dynamic = 'force-dynamic';

const Body = z.object({ email: Email }).strict();

/** POST /api/auth/resend: sends the confirmation link again. Same answer for any email. */
export async function POST(req: Request) {
  const body = await readBody(req, Body);
  if ('response' in body) return body.response;
  if (!accountsOpen()) return fail(503, 'accounts_closed', CLOSED_MESSAGE);
  const { email } = body.data;
  if (allow(`resend:ip:${clientIp(req)}`, 10, 3600) && allow(`resend:email:${email.toLowerCase()}`, 3, 3600)) {
    await resendVerification(email);
  }
  return ok();
}
