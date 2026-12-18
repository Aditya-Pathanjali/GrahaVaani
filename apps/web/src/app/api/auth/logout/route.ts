import { z } from 'zod';

import { ok, readBody } from '@/lib/server/guard';
import { currentUser, endAllSessions, endSession } from '@/lib/server/session';

export const dynamic = 'force-dynamic';

const Body = z.object({ all: z.boolean().optional() }).strict();

/** POST /api/auth/logout; with {all: true} every browser signed in to the account is signed out. */
export async function POST(req: Request) {
  const body = await readBody(req, Body);
  if ('response' in body) return body.response;
  const user = await currentUser();
  if (user && body.data.all) await endAllSessions(user.id);
  await endSession();
  return ok();
}
