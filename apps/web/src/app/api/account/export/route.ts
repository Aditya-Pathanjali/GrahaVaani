import { NextResponse } from 'next/server';

import { userById } from '@/lib/server/accounts';
import { fail } from '@/lib/server/guard';
import { listProfiles } from '@/lib/server/profiles';
import { currentUser } from '@/lib/server/session';

export const dynamic = 'force-dynamic';

/** GET /api/account/export: everything stored about the user, as a JSON download (requirements §10.9). */
export async function GET() {
  const user = await currentUser();
  if (!user) return fail(401, 'signed_out', 'Please sign in.');
  const row = userById(user.id)!;
  const data = {
    exported_at: new Date().toISOString(),
    account: {
      email: row.email,
      created_at: new Date(row.created_at).toISOString(),
      email_confirmed_at: row.email_verified_at ? new Date(row.email_verified_at).toISOString() : null,
    },
    profiles: listProfiles(user.id),
  };
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'content-disposition': 'attachment; filename="grahavaani-my-data.json"',
      'cache-control': 'no-store',
    },
  });
}
