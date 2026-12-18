import { z } from 'zod';

import { changePassword } from '@/lib/server/accounts';
import { allow, fail, ok, readBody } from '@/lib/server/guard';
import { AnyPassword, NewPassword } from '@/lib/server/schemas';
import { currentUser } from '@/lib/server/session';

export const dynamic = 'force-dynamic';

const Body = z.object({ current: AnyPassword, next: NewPassword }).strict();

/** POST /api/account/password: change the password; other browsers are signed out. */
export async function POST(req: Request) {
  const body = await readBody(req, Body);
  if ('response' in body) return body.response;
  const user = await currentUser();
  if (!user) return fail(401, 'signed_out', 'Please sign in.');
  if (!await allow(`password:user:${user.id}`, 10, 900)) return fail(429, 'rate_limited', 'Too many attempts. Please wait 15 minutes.');
  if (!(await changePassword(user.id, body.data.current, body.data.next))) {
    return fail(400, 'wrong_password', 'Your current password is not right.');
  }
  return ok();
}
