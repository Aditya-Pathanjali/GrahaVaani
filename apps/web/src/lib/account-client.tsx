'use client';

// The signed-in user and their saved profiles, handed down from the root layout (decision D18).
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { PlaceHit, TimeValue } from '@/components/BirthFields';
import type { Me, Profile } from '@/lib/profile-types';

/** Which saved profile the reading pages show. Only an id is kept, never birth details. */
const ACTIVE_KEY = 'grahavaani:profile';

type Account = {
  me: Me;
  profiles: Profile[];
  /** The profile Today and Chart show: the one picked last, else the default. */
  active: Profile | null;
  setActive: (id: string) => void;
};

const Ctx = createContext<Account>({ me: null, profiles: [], active: null, setActive: () => {} });

export function AccountProvider({ me, profiles, children }: { me: Me; profiles: Profile[]; children: ReactNode }) {
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    try {
      setPicked(localStorage.getItem(ACTIVE_KEY));
    } catch {
      // storage blocked: fall back to the default profile
    }
  }, []);

  const setActive = useCallback((id: string) => {
    setPicked(id);
    try {
      localStorage.setItem(ACTIVE_KEY, id);
    } catch {
      // not remembered; still works for this page
    }
  }, []);

  const value = useMemo<Account>(() => {
    const active = profiles.find((p) => p.id === picked) ?? profiles.find((p) => p.isDefault) ?? profiles[0] ?? null;
    return { me, profiles, active, setActive };
  }, [me, profiles, picked, setActive]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAccount(): Account {
  return useContext(Ctx);
}

/** A saved profile's place, in the shape the place search uses. */
export function profilePlace(p: Profile): PlaceHit {
  return { id: p.placeId, label: p.place, lat: p.lat, lon: p.lon, tz: p.zone };
}

/** "14:05:09" -> hour/minute/second with AM/PM, for the time fields. */
export function from24h(time: string): TimeValue {
  const [h, m, s] = time.split(':').map(Number);
  return { hour: String(h % 12 || 12), minute: String(m).padStart(2, '0'), second: String(s ?? 0), ampm: h < 12 ? 'AM' : 'PM' };
}

/** POST a JSON body to one of the site's own routes; returns the parsed body and status. */
export async function postJson<T = { ok: true }>(url: string, body: unknown, method = 'POST'):
  Promise<{ ok: boolean; status: number; data: T & { error?: string; message?: string } }> {
  try {
    const res = await fetch(url, { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => ({}))) as T & { error?: string; message?: string };
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: { error: 'network', message: 'Could not reach the server. Please try again.' } as T & { error: string; message: string } };
  }
}
