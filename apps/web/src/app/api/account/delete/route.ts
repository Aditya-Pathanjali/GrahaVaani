import { z } from 'zod';

import { deleteAccount } from '@/lib/server/accounts';
import { allow, fail, ok, readBody } from '@/lib/server/guard';
import { AnyPassword } from '@/lib/server/schemas';
import { currentUser, endSession } from '@/lib/server/session';

export const dynamic = 'force-dynamic';

const Body = z.object({ password: AnyPassword }).strict();

/** POST /api/account/delete: permanently removes the account and every saved profile. */
export async function POST(req: Request) {
  const body = await readBody(req, Body);
  if ('response' in body) return body.response;
  const user = await currentUser();
  if (!user) return fail(401, 'signed_out', 'Please sign in.');
  if (!await allow(`delete:user:${user.id}`, 5, 900)) return fail(429, 'rate_limited', 'Too many attempts. Please wait 15 minutes.');
  if (!(await deleteAccount(user.id, body.data.password))) return fail(400, 'wrong_password', 'That password is not right.');
  await endSession();
  return ok();
}
