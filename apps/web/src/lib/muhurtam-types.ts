/** "Your Good Days" (decision D29): the engine's /v1/muhurtam answer. */
export const ACTIVITIES = [
  'vehicle', 'property', 'gruhapravesam', 'house_shift', 'business_start', 'annaprasana', 'aksharabhyasam', 'school_start',
] as const;
export type Activity = (typeof ACTIVITIES)[number];

export type GoodCheck = { code: string; ok: boolean; separation?: number; limit?: number; value?: string };
export type GoodWindow = {
  start: string; end: string; minutes: number;
  tithi: string | null; nakshatra: string | null; lagna: string | null; good_time_overlap: boolean;
};
export type GoodDay = { date: string; suitable: boolean; score: number; checks: GoodCheck[]; windows: GoodWindow[] };

export type MuhurtamResponse = {
  engine_version: string;
  /** "personal" until the activity's rules are sourced and reviewed. */
  mode: 'personal' | 'activity';
  activity: Activity | null;
  source: string | null;
  birth_star: string;
  birth_rasi: string;
  from: string;
  days: number;
  suitable: GoodDay[];
  not_suitable: { date: string; failed: string[] }[];
  eclipses: { body: 'solar' | 'lunar'; type: string; start: string; end: string }[];
};

export type GoodDaysPayload = { place: { id: number; label: string }; response: MuhurtamResponse };

/** "Good days together" (owner request 2026-12-20): the engine's /v1/muhurtam/together answer, strict for everyone. */
export type TogetherWindow = GoodWindow & { taras: string[] };
export type TogetherDay = Omit<GoodDay, 'windows' | 'checks'> & {
  checks: (GoodCheck & { person?: number })[];
  windows: TogetherWindow[];
};
export type TogetherResponse = {
  engine_version: string;
  mode: 'personal';
  people: { birth_star: string; birth_rasi: string }[];
  from: string;
  days: number;
  suitable: TogetherDay[];
  /** ``people`` names, for each failed person check, which people (0-based) it failed for. */
  not_suitable: { date: string; failed: string[]; people?: Record<string, number[]> }[];
  eclipses: MuhurtamResponse['eclipses'];
};
export type TogetherPayload = { place: { id: number; label: string }; response: TogetherResponse };
