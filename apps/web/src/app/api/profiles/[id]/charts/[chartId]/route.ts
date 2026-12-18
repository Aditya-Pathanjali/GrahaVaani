import { fail, ok, sameOrigin } from '@/lib/server/guard';
import { removeChart, switchChart } from '@/lib/server/profiles';
import { currentUser } from '@/lib/server/session';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ id: string; chartId: string }> };

/** POST /api/profiles/:id/charts/:chartId: show this chart version for the profile (D26). */
export async function POST(req: Request, { params }: Ctx) {
  if (!sameOrigin(req)) return fail(403, 'forbidden', 'Request blocked.');
  const user = await currentUser();
  if (!user) return fail(401, 'signed_out', 'Please sign in.');
  const { id, chartId } = await params;
  const res = await switchChart(user.id, id, chartId);
  return res.ok ? ok({ profile: res.profile }) : fail(404, 'not_found', 'Chart not found.');
}

/** DELETE /api/profiles/:id/charts/:chartId: remove a chart version; the last one stays. */
export async function DELETE(req: Request, { params }: Ctx) {
  if (!sameOrigin(req)) return fail(403, 'forbidden', 'Request blocked.');
  const user = await currentUser();
  if (!user) return fail(401, 'signed_out', 'Please sign in.');
  const { id, chartId } = await params;
  const res = await removeChart(user.id, id, chartId);
  if (res.ok) return ok({ profile: res.profile });
  if (res.error === 'last') return fail(400, 'last_chart', 'This is the only chart of this profile. Delete the profile instead.');
  return fail(404, 'not_found', 'Chart not found.');
}
