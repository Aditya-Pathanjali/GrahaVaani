/** Output of the engine's POST /v1/today (decision D16). */
import type { Period, Transit } from './chart-types';
import type { Panchang } from './panchang-types';

export type Quality = 'good' | 'bad' | 'neutral' | 'weak';
export type Verdict = 'good' | 'mixed' | 'careful';
export type Direction = 'East' | 'South' | 'West' | 'North';

export type TaraFacts = { count: number; number: number; name: string; quality: Quality; note: string };
export type ChandraFacts = { house: number; quality: Quality; chandrashtamam: boolean; note: string };

/** One of the nine taras explained in plain words (engine TARA_GUIDE). */
export type TaraGuide = { name: string; meaning: string; quality: Quality; about: string; good_for: string; go_easy_on: string };

export type DayWindow = {
  start: string;
  end: string;
  moon_nakshatra: string;
  moon_rasi: string;
  tara: TaraFacts;
  chandra: ChandraFacts;
  verdict: Verdict;
};

export type DayReading = {
  janma: { rasi: string; nakshatra: string; pada: number };
  /** Birth lagnam (D21); null only in engine unit fixtures. */
  lagna?: { rasi: string } | null;
  /** Favourable house facing by janma rasi (D21). */
  house_facing?: { rasi: string; direction: Direction; rasis_with_this_direction: string[]; rule: 'janma_rasi' };
  headline: { verdict: Verdict; window_start: string; window_end: string };
  windows: DayWindow[];
  chandrashtamam_today: boolean;
  dasa: { maha: Period; antar: Period; pratyantara: Period | null } | null;
  next_antar: Period | null;
  gochara: Record<'Shani' | 'Guruvu' | 'Rahuvu' | 'Ketuvu', Transit> & { shani_status: string | null };
  tara_guide: TaraGuide[];
};

export type TodayResponse = {
  engine_version: string;
  ephemeris: string;
  ayanamsa: string;
  node_type: string;
  tz_offset_applied: string;
  reading: DayReading;
  panchang: Panchang;
};

export type TodayPayload = { place: { id: number; label: string }; response: TodayResponse };
