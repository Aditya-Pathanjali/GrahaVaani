import { z } from 'zod';

import { fail, ok, readBody } from '@/lib/server/guard';
import { currentUser } from '@/lib/server/session';
import { getSettings, saveSettings } from '@/lib/server/settings';
import { isZone } from '@/lib/settings';

export const dynamic = 'force-dynamic';

const Patch = z.object({
  timeZone: z.string().max(64).optional(),
  hour12: z.boolean().optional(),
  homePlace: z.object({ id: z.number().int().positive() }).passthrough().nullable().optional(),
  panchStyle: z.enum(['amanta', 'purnimanta', 'tamil']).nullable().optional(),
  textSize: z.enum(['normal', 'large', 'xlarge']).optional(),
}).strict();

/** GET /api/settings: the signed-in user's saved display settings (D27). */
export async function GET() {
  const user = await currentUser();
  if (!user) return fail(401, 'signed_out', 'Please sign in.');
  return ok({ settings: (await getSettings(user.id)) ?? {} });
}

/** PATCH /api/settings: change some settings; the rest stay as they are. */
export async function PATCH(req: Request) {
  const user = await currentUser();
  if (!user) return fail(401, 'signed_out', 'Please sign in.');
  const body = await readBody(req, Patch);
  if ('response' in body) return body.response;
  if (body.data.timeZone !== undefined && !isZone(body.data.timeZone)) {
    return fail(400, 'bad_request', 'Unknown time zone.');
  }
  const res = await saveSettings(user.id, body.data);
  if (res === 'place') return fail(400, 'bad_request', 'Unknown place. Pick one from the list.');
  return ok({ settings: res });
}
