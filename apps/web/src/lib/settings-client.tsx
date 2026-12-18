'use client';

// Display settings (decision D27). Kept in this browser for everyone; for a signed-in user also on the
// server (encrypted), so they follow the account to other devices. The saved account settings win.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { cleanSettings, DEFAULT_SETTINGS, type Settings } from '@/lib/settings';

const KEY = 'grahavaani:settings';
/** Keys used before D27 by the panchangam page; read once so nobody loses their city or style. */
const OLD_PLACE_KEY = 'grahavaani:panchang-place';
const OLD_STYLE_KEY = 'grahavaani:panchang-style';

type Ctx = {
  settings: Settings;
  /** False until this browser's saved settings have been read (first render on the client). */
  ready: boolean;
  /** Changes some settings; resolves to an error message when the account could not save them. */
  update: (patch: Partial<Settings>) => Promise<string | null>;
};

const SettingsCtx = createContext<Ctx>({ settings: DEFAULT_SETTINGS, ready: false, update: async () => null });

function readLocal(): Partial<Settings> {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return cleanSettings(JSON.parse(raw));
    const old: Record<string, unknown> = {};
    const place = localStorage.getItem(OLD_PLACE_KEY);
    if (place) old.homePlace = JSON.parse(place);
    const style = localStorage.getItem(OLD_STYLE_KEY);
    if (style) old.panchStyle = style;
    return cleanSettings(old);
  } catch {
    return {}; // storage blocked or corrupt: defaults
  }
}

export function SettingsProvider({ signedIn, saved, children }: { signedIn: boolean; saved: Partial<Settings> | null; children: ReactNode }) {
  const [local, setLocal] = useState<Partial<Settings>>({});
  const [account, setAccount] = useState<Partial<Settings>>(saved ?? {});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLocal(readLocal());
    setReady(true);
  }, []);
  useEffect(() => setAccount(saved ?? {}), [saved]);

  const settings = useMemo<Settings>(
    () => ({ ...DEFAULT_SETTINGS, ...local, ...(signedIn ? account : {}) }),
    [local, account, signedIn],
  );

  useEffect(() => {
    document.documentElement.dataset.textSize = settings.textSize;
  }, [settings.textSize]);

  const update = useCallback(async (patch: Partial<Settings>): Promise<string | null> => {
    setLocal((prev) => {
      const next = { ...prev, ...patch };
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* not remembered in this browser */ }
      return next;
    });
    if (!signedIn) return null;
    setAccount((prev) => ({ ...prev, ...patch }));
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify(patch),
      });
      if (res.ok) return null;
      const body = (await res.json().catch(() => ({}))) as { message?: string };
      return body.message ?? 'Saved in this browser only; your account could not be updated.';
    } catch {
      return 'Saved in this browser only; your account could not be updated.';
    }
  }, [signedIn]);

  const value = useMemo(() => ({ settings, ready, update }), [settings, ready, update]);
  return <SettingsCtx.Provider value={value}>{children}</SettingsCtx.Provider>;
}

export function useSettings(): Ctx {
  return useContext(SettingsCtx);
}

// ---------- showing times ----------

export type Clock = {
  /** "6:38 AM", or "1:22 AM, 18 Dec" when the time falls on another calendar day than `day`. */
  clock: (iso: string, day: string) => string;
  /** The time alone, without a date. */
  time: (iso: string) => string;
  /** The zone times are converted to, or null when each place's own clock is used. */
  zone: string | null;
};

/** The zone the settings ask for; null means "each place's own time". */
export function displayZone(s: Settings): string | null {
  if (s.timeZone === 'place') return null;
  if (s.timeZone === 'device') {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || null; } catch { return null; }
  }
  return s.timeZone;
}

function label(h: number, m: number, hour12: boolean): string {
  const mm = String(m).padStart(2, '0');
  return hour12 ? `${h % 12 || 12}:${mm} ${h < 12 ? 'AM' : 'PM'}` : `${String(h).padStart(2, '0')}:${mm}`;
}

function shortDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

/** Date and wall-clock time of an ISO instant, rounded to the minute, in `zone` (or as written in the string). */
function parts(iso: string, zone: string | null): { date: string; h: number; m: number } | null {
  if (!zone) {
    // The engine writes each time in the place's own zone: read the clock straight from the string.
    const x = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/.exec(iso);
    if (!x) return null;
    const t = new Date(Date.UTC(+x[1], +x[2] - 1, +x[3], +x[4], +x[5], +x[6] + 30));
    return { date: t.toISOString().slice(0, 10), h: t.getUTCHours(), m: t.getUTCMinutes() };
  }
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return null;
  try {
    const f = new Intl.DateTimeFormat('en-CA', {
      timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date(ms + 30_000));
    const get = (k: string) => f.find((p) => p.type === k)?.value ?? '';
    return { date: `${get('year')}-${get('month')}-${get('day')}`, h: Number(get('hour')) % 24, m: Number(get('minute')) };
  } catch {
    return parts(iso, null);
  }
}

export function makeClock(s: Settings): Clock {
  const zone = displayZone(s);
  const time = (iso: string) => {
    const p = parts(iso, zone);
    return p ? label(p.h, p.m, s.hour12) : iso;
  };
  const clock = (iso: string, day: string) => {
    const p = parts(iso, zone);
    if (!p) return iso;
    const l = label(p.h, p.m, s.hour12);
    return p.date === day ? l : `${l}, ${shortDate(p.date)}`;
  };
  return { clock, time, zone };
}

/** Time formatting that follows the visitor's settings. */
export function useClock(): Clock {
  const { settings } = useSettings();
  return useMemo(() => makeClock(settings), [settings]);
}

/** "UTC+01:00" for a zone at a given moment. */
export function zoneOffset(zone: string, at = Date.now()): string {
  try {
    const name = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'longOffset' })
      .formatToParts(new Date(at)).find((p) => p.type === 'timeZoneName')?.value ?? '';
    return name.replace('GMT', 'UTC') || 'UTC';
  } catch {
    return '';
  }
}
