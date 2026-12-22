/** Predictions from the engine (decision D31): POST /v1/predictions and /v1/predictions/{area}. */
export const PREDICTION_AREAS = ['now', 'character', 'career', 'money', 'education', 'love', 'marriage', 'family', 'home', 'health', 'travel', 'parents', 'friends', 'rivals', 'change', 'luck'] as const;
export type AreaId = (typeof PREDICTION_AREAS)[number];

export function toArea(v: unknown): AreaId | null {
  return PREDICTION_AREAS.find((a) => a === v) ?? null;
}

export type Statement = { kind: string; text: string; why: string; rule: string; factor: string; tone: -1 | 0 | 1 };
export type NowItem = {
  level: string; lord: string; from?: string; until: string; text: string; flavour?: string; why: string;
  /** The same text in two parts, for the page: what is in focus, and the rest. */
  focus?: string[]; note?: string;
  tone?: 'favourable' | 'mixed' | 'effort';
};
export type Band = 'strong' | 'moderate' | 'mixed' | 'light';

export type AreaReading = {
  id: AreaId;
  title: string;
  unavailable?: true;
  headline?: string;
  score?: number;
  band?: Band;
  total?: number;
  statements?: Statement[];
  now?: NowItem[];
  /** Today's answer in one line; the tone is null when no running dasa touches the area. */
  now_lead?: string;
  now_tone?: NowItem['tone'] | null;
  facts?: { label: string; value: string }[];
  meters?: { label: string; score: number; text: string }[];
  /** Current period only: later life stages, Shani's phases and the next moves of the slow planets. */
  later?: NowItem[];
  phases?: NowItem[];
  /** Shown only when a question asks about the past. */
  past_phases?: NowItem[];
  moves?: NowItem[];
  /** Character only: every yoga found in the chart. */
  yogas?: Statement[];
  factors?: { supports: string[]; contradictions: string[]; strong_lord: boolean; evidence: number; cap: number };
};

export type Period = {
  events: string[]; label: string; level: 'light' | 'good' | 'strong'; from: string; to: string; peak: string | null;
  care: boolean; text: string; why: string;
};

/** What the chart says about one time: each event is marked, only lightly marked, or not marked. */
export type AskedTime = {
  from: string; to: string; past: boolean; too_young: boolean; failed: boolean; then: NowItem[];
  events: { event: string; label: string; mark: 'marked' | 'light' | 'none'; periods: Period[]; nearest: Period[] }[];
};

export type PredictionsResponse = { notice: string; birth_time_note: string; adult: boolean; areas: AreaReading[] };
export type PredictionDetail = {
  notice: string; birth_time_note: string; area: AreaReading; periods: Period[]; periods_failed: boolean; shift_days: number;
  /** Only when the question named a time. */
  asked: AskedTime | null;
};
