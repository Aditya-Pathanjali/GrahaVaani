/**
 * "Ask GrahaVaani" tools (decision D21, step C1 of docs/chat-plan.md).
 *
 * Each tool turns one engine answer into a small set of facts. The facts never contain the
 * birth date, time or place: in step C2 they are what the AI sees, and nothing else.
 * Pure functions, shared by the server route and the page.
 */
import type { Activity, MuhurtamResponse } from '@/lib/muhurtam-types';
import type { Panchang, Span } from '@/lib/panchang-types';
import type { Direction, Quality, TodayResponse, Verdict } from '@/lib/today-types';

/** Good-days questions (decision D29, personal mode), one per activity group the owner chose. */
export const GOOD_TOOLS = ['good_vehicle', 'good_house', 'good_business', 'good_child'] as const;
export type GoodTool = (typeof GOOD_TOOLS)[number];
export const GOOD_ACTIVITY: Record<GoodTool, Activity> = {
  good_vehicle: 'vehicle', good_house: 'gruhapravesam', good_business: 'business_start', good_child: 'annaprasana',
};
/** How far ahead the Ask answer looks; the Good Days page offers up to 180. */
export const GOOD_ASK_DAYS = 60;

export const TOOLS = ['house_facing', 'my_basics', 'day_for_me', 'panchang_today', 'lagnam_now', 'match', ...GOOD_TOOLS] as const;
export type ToolId = (typeof TOOLS)[number];

export function isGoodTool(t: ToolId): t is GoodTool {
  return (GOOD_TOOLS as readonly string[]).includes(t);
}

/** Tools that need the person's birth details; the others need only a city and a day. */
export const NEEDS_BIRTH: Record<ToolId, boolean> = {
  house_facing: true, my_basics: true, day_for_me: true, panchang_today: false, lagnam_now: false, match: false,
  good_vehicle: true, good_house: true, good_business: true, good_child: true,
};

type Named = { name: string; start: string; end: string };

export type Facts =
  | { tool: 'house_facing'; rasi: string; direction: Direction; rasis_with_this_direction: string[] }
  | {
      tool: 'my_basics'; nakshatra: string; pada: number; rasi: string; lagna: string | null;
      dasa: { maha: string; antar: string; antar_end: string } | null;
    }
  | {
      tool: 'day_for_me'; date: string; verdict: Verdict; window: Span;
      tara: { name: string; quality: Quality };
      chandra: { house: number; quality: Quality; chandrashtamam: boolean };
      rahu_kalam: Span; yamagandam: Span;
    }
  | {
      tool: 'panchang_today'; date: string; vara: string;
      tithi: { paksha: 'Shukla' | 'Krishna'; name: string; end: string };
      nakshatra: { name: string; end: string }; yoga: { name: string; end: string };
      sunrise: string; sunset: string; rahu_kalam: Span; yamagandam: Span; abhijit: Span | null;
    }
  | { tool: 'lagnam_now'; date: string; at: string; current: Named | null; next: Named | null }
  | { tool: 'match' }
  | {
      tool: GoodTool; activity: Activity; from: string; days: number; count: number;
      /** The first few good days by date, each with its first good hours. */
      next: { date: string; start: string; end: string }[];
    };

/** The next good days, by date, from the engine's good-days answer (no birth data in it). */
export function goodFacts(tool: GoodTool, r: MuhurtamResponse): Facts {
  const byDate = [...r.suitable].sort((x, y) => x.date.localeCompare(y.date));
  return {
    tool, activity: GOOD_ACTIVITY[tool], from: r.from, days: r.days, count: r.suitable.length,
    next: byDate.slice(0, 3).map((d) => ({ date: d.date, start: d.windows[0].start, end: d.windows[0].end })),
  };
}

/** The moment the answer is about: now if it falls in the panchangam day, else sunrise. */
function momentIn(p: Panchang, nowMs: number): number {
  const rise = Date.parse(p.sun.sunrise);
  return nowMs >= rise && nowMs < Date.parse(p.sun.next_sunrise) ? nowMs : rise;
}

function covering<T extends { start: string; end: string }>(items: T[], at: number): T | undefined {
  return items.find((x) => Date.parse(x.start) <= at && at < Date.parse(x.end)) ?? items[0];
}

export function panchangFacts(tool: 'panchang_today' | 'lagnam_now', p: Panchang, nowMs: number): Facts {
  const at = momentIn(p, nowMs);
  if (tool === 'lagnam_now') {
    const list = p.lagna ?? [];
    const i = list.findIndex((x) => Date.parse(x.start) <= at && at < Date.parse(x.end));
    const pick = (x?: Named) => (x ? { name: x.name, start: x.start, end: x.end } : null);
    return { tool, date: p.date, at: new Date(at).toISOString(), current: pick(list[i]), next: pick(i >= 0 ? list[i + 1] : undefined) };
  }
  const t = covering(p.tithi, at)!;
  const n = covering(p.nakshatra, at)!;
  const y = covering(p.yoga, at)!;
  return {
    tool, date: p.date, vara: p.vara.name,
    tithi: { paksha: t.paksha, name: t.name, end: t.end },
    nakshatra: { name: n.name, end: n.end }, yoga: { name: y.name, end: y.end },
    sunrise: p.sun.sunrise, sunset: p.sun.sunset,
    rahu_kalam: p.avoid_times.rahu_kalam, yamagandam: p.avoid_times.yamagandam, abhijit: p.good_times.abhijit,
  };
}

export function personFacts(tool: 'house_facing' | 'my_basics' | 'day_for_me', r: TodayResponse): Facts | null {
  const rd = r.reading;
  if (tool === 'house_facing') {
    const f = rd.house_facing;
    return f ? { tool, rasi: f.rasi, direction: f.direction, rasis_with_this_direction: f.rasis_with_this_direction } : null;
  }
  if (tool === 'my_basics') {
    return {
      tool, nakshatra: rd.janma.nakshatra, pada: rd.janma.pada, rasi: rd.janma.rasi, lagna: rd.lagna?.rasi ?? null,
      dasa: rd.dasa ? { maha: rd.dasa.maha.lord, antar: rd.dasa.antar.lord, antar_end: rd.dasa.antar.end } : null,
    };
  }
  const main = rd.windows.find((w) => w.start === rd.headline.window_start) ?? rd.windows[0];
  return {
    tool, date: r.panchang.date, verdict: rd.headline.verdict,
    window: { start: rd.headline.window_start, end: rd.headline.window_end },
    tara: { name: main.tara.name, quality: main.tara.quality },
    chandra: { house: main.chandra.house, quality: main.chandra.quality, chandrashtamam: main.chandra.chandrashtamam },
    rahu_kalam: r.panchang.avoid_times.rahu_kalam, yamagandam: r.panchang.avoid_times.yamagandam,
  };
}
