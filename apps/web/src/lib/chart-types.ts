/**
 * Shape of the vendor compute_chart.py output, as returned by the engine's
 * POST /v1/chart. Hand-written for the simple site (decision D13); Phase 3
 * generates these from the engine's OpenAPI spec instead (requirements §4 E12).
 */

export type Period = { lord: string; years: number; start: string; end: string };

export type PlanetFacts = {
  rasi: string;
  sign_index: number;
  deg: string;
  lon: number;
  nakshatra: string;
  pada: number;
  nakshatra_lord: string;
  house: number;
  vakram: boolean;
  dignity: string;
  d9: string;
  d10: string;
  vargottamam: boolean;
  drishti_on_houses: number[];
  astangatvam?: boolean;
  sep_from_ravi?: number;
};

export type Transit = {
  rasi: string;
  deg: string;
  vakram: boolean;
  house_from_lagna: number;
  house_from_janma_rasi: number;
};

export type ChartData = {
  method: { ayanamsa: string; houses: string; node: string; ephemeris: string; dasa_year_days: number };
  input: { date: string; time: string; tz: number; lat: number; lon: number; today: string };
  flags: string[];
  sensitivity_minutes_approx: Record<
    'd1_lagna' | 'd9_lagna' | 'd10_lagna',
    { if_birth_earlier_by_min: number; if_birth_later_by_min: number }
  >;
  lagna: { rasi: string; deg: string; lon: number; nakshatra: string; pada: number; d9: string; d10: string; lord: string };
  janma: { rasi: string; nakshatra: string; pada: number };
  planets: Record<string, PlanetFacts>;
  house_lords: Record<string, { rasi: string; lord: string; lord_in_house: number; occupants: string[] }>;
  d9: { lagna: string; grahas: Record<string, { rasi: string; house: number }> };
  d10: { lagna: string; grahas: Record<string, { rasi: string; house: number }> };
  yogas_raw: { yoga: string; basis?: string; note?: string; grahas?: string[]; connection?: string }[];
  kuja_dosham_raw: Record<'Lagnam' | 'Chandrudu' | 'Shukrudu', { kuja_house: number; dosha_house: boolean }> & {
    note: string;
  };
  vimshottari: {
    balance_at_birth: { lord: string; years: number; months: number; days_approx: number };
    maha_dasas: Period[];
    current?: { maha: Period; antar: Period; pratyantara: Period | null };
    antar_dasas_of_current_maha?: Period[];
    pratyantaras_of_current_antar?: Period[];
    antar_dasas_of_next_maha?: Period[];
  };
  gochara_today: Record<'Shani' | 'Guruvu' | 'Rahuvu' | 'Ketuvu', Transit> & { shani_status: string };
  ingresses_next: { graha: string; date: string; enters: string; vakram: boolean }[];
};

export type ChartResponse = {
  engine_version: string;
  ephemeris: string;
  ayanamsa: string;
  node_type: string;
  computed_for_date: string;
  zone: string;
  tz_offset_applied: string;
  chart: ChartData;
  /** Missing in charts stored before decision D22. */
  dasa_phala?: DasaPhala;
};

/** What the birth form stores for the chart page (browser session only). */
export type StoredChart = {
  birth: {
    /** Optional name typed in the form; kept in this browser tab only, never sent to the server. */
    name?: string;
    date: string;
    time: string;
    place: string;
    /** Missing in charts stored before decision D16. */
    placeId?: number;
    fold?: 0 | 1 | null;
    lat: number;
    lon: number;
    zone: string;
  };
  response: ChartResponse;
};

export type TimeCandidate = { fold: 0 | 1; offset: string };

export type ChartApiError = {
  error: string;
  message: string;
  candidates?: TimeCandidate[];
};

/** One factor of a dasa judgement (decision D22): weight +1 support, -1 caution, 0 note. */
export type DasaFactor = { code: string; weight: number; graha?: string; houses?: number[]; house?: number; yoga?: string; dignity?: string; rasi?: string; state?: string; count?: number };
export type DasaJudgement = {
  lord: string; start: string; end: string; areas: number[]; placed: number; owns: number[];
  factors: DasaFactor[]; score: number; tone: 'favourable' | 'mixed' | 'effort';
};
/** Pros and cons of the running maha dasa, antar dasa and pratyantaras, from rules.md §10 (decisions D22, D23). */
export type FriendView = 'friend' | 'neutral' | 'enemy' | null;
export type DasaPhala = {
  method: string;
  maha: DasaJudgement;
  antar: DasaJudgement;
  /** Missing before decision D23. */
  friendship?: { maha_sees_antar: FriendView; antar_sees_maha: FriendView };
  pratyantaras?: (DasaJudgement & { current: boolean })[];
} | null;
