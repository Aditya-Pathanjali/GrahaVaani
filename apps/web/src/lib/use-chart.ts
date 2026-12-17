'use client';

import { useEffect, useState } from 'react';

import { localToday } from '@/components/BirthFields';
import { STORAGE_KEY } from '@/components/BirthForm';
import { postJson, useAccount } from '@/lib/account-client';
import type { StoredChart } from '@/lib/chart-types';

/** A guest chart saved in this tab is stale if it was computed on another day or before dasa results (D23). */
export function isStale(c: StoredChart): boolean {
  return c.response.computed_for_date !== localToday() || !c.response.dasa_phala?.pratyantaras;
}

/** Recompute a stale guest chart from its saved details; keeps the name, which never goes to the server. */
export async function refreshGuest(c: StoredChart): Promise<StoredChart | null> {
  const b = c.birth;
  if (!b.placeId) return null;
  const res = await postJson<StoredChart>('/api/chart', {
    date: b.date, time: b.time, placeId: b.placeId, today: localToday(), fold: b.fold ?? undefined,
  });
  if (!res.ok) return null;
  const fresh: StoredChart = { ...res.data, birth: { ...res.data.birth, name: b.name } };
  try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(fresh)); } catch { /* storage full or blocked */ }
  return fresh;
}

/**
 * The chart to show: the chosen saved profile when signed in, else the guest chart of this tab
 * (recomputed when stale). undefined while loading, null when a guest has entered nothing yet.
 */
export function useChart() {
  const { me, active } = useAccount();
  const [guest, setGuest] = useState<StoredChart | null | undefined>(undefined);
  const [saved, setSaved] = useState<{ key: string; chart: StoredChart } | { key: string; error: string } | null>(null);

  const activeKey = active ? [active.id, active.date, active.time, active.placeId, active.fold].join('|') : '';
  useEffect(() => {
    if (!active) return;
    let live = true;
    postJson<StoredChart>('/api/chart', {
      date: active.date, time: active.time, placeId: active.placeId, today: localToday(), fold: active.fold ?? undefined,
    }).then((res) => {
      if (!live) return;
      setSaved(res.ok ? { key: activeKey, chart: res.data } : { key: activeKey, error: res.data.message ?? 'The chart could not be computed.' });
    });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey]);

  useEffect(() => {
    let c: StoredChart | null = null;
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      c = raw ? (JSON.parse(raw) as StoredChart) : null;
    } catch { /* unreadable: treat as none */ }
    setGuest(c);
    if (c && isStale(c)) refreshGuest(c).then((f) => { if (f) setGuest(f); });
  }, []);

  const error = active && saved?.key === activeKey && 'error' in saved ? saved.error : null;
  const chart = active ? (saved?.key === activeKey && 'chart' in saved ? saved.chart : undefined) : guest;
  return { me, active, chart, error, setGuest };
}
