import { z } from 'zod';

import { confirmEmail } from '@/lib/server/accounts';
import { allow, clientIp, fail, ok, readBody } from '@/lib/server/guard';
import { Token } from '@/lib/server/schemas';

export const dynamic = 'force-dynamic';

const Body = z.object({ token: Token }).strict();

/** POST /api/auth/verify: confirms the email from the link and signs the user in. */
export async function POST(req: Request) {
  const body = await readBody(req, Body);
  if ('response' in body) return body.response;
  if (!allow(`verify:ip:${clientIp(req)}`, 30, 3600)) return fail(429, 'rate_limited', 'Too many attempts. Please try again later.');
  if (!(await confirmEmail(body.data.token))) {
    return fail(400, 'bad_link', 'This link has expired or was already used. Sign in, or ask for a new link.');
  }
  return ok();
}
