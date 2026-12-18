import { fail, ok, readBody } from '@/lib/server/guard';
import { createProfile, listProfiles, MAX_PROFILES, ProfileInput } from '@/lib/server/profiles';
import { currentUser } from '@/lib/server/session';

export const dynamic = 'force-dynamic';

/** GET /api/profiles: the signed-in user's saved profiles (decrypted for the owner only). */
export async function GET() {
  const user = await currentUser();
  if (!user) return fail(401, 'signed_out', 'Please sign in.');
  return ok({ profiles: await listProfiles(user.id) });
}

/** POST /api/profiles: save a new birth profile. */
export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return fail(401, 'signed_out', 'Please sign in.');
  const body = await readBody(req, ProfileInput);
  if ('response' in body) return body.response;
  const res = await createProfile(user.id, body.data);
  if (!res.ok) {
    return res.error === 'limit'
      ? fail(400, 'limit', `You can save up to ${MAX_PROFILES} profiles. Delete one to add another.`)
      : fail(400, 'bad_request', 'Unknown place. Pick one from the list.');
  }
  return ok({ profile: res.profile });
}
