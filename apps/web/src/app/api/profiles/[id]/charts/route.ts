import { fail, ok, readBody } from '@/lib/server/guard';
import { addChart, ChartInput } from '@/lib/server/profiles';
import { currentUser } from '@/lib/server/session';
import { MAX_CHARTS } from '@/lib/profile-types';

export const dynamic = 'force-dynamic';

/** POST /api/profiles/:id/charts: add another chart version to a profile and switch to it (D26). */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return fail(401, 'signed_out', 'Please sign in.');
  const body = await readBody(req, ChartInput);
  if ('response' in body) return body.response;
  const res = await addChart(user.id, (await params).id, body.data);
  if (res.ok) return ok({ profile: res.profile });
  if (res.error === 'missing') return fail(404, 'not_found', 'Profile not found.');
  if (res.error === 'limit') return fail(400, 'limit', `A profile can keep up to ${MAX_CHARTS} charts. Remove one to add another.`);
  return fail(400, 'bad_request', 'Unknown place. Pick one from the list.');
}
