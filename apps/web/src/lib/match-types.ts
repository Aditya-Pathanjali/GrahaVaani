/**
 * Shape of the vendor compat_engine.py `match` output, as returned by the
 * engine's POST /v1/compatibility (decision D14). Hand-written until Phase 3
 * generates types from the OpenAPI spec. Varna labels are removed server-side
 * before this reaches the browser (requirements §8).
 */

export type MoonFacts = {
  lon: number;
  rasi: string;
  sign: number;
  nak_i: number;
  nakshatra: string;
  pada: number;
  lord: string;
  gana: string;
  nadi: string;
  yoni: string;
  rajju: string;
  vashya: string;
  sensitive: string[];
};

export type Koota = {
  score: number;
  max: number;
  parihara: string[];
  bride?: string;
  groom?: string;
  bride_lord?: string;
  groom_lord?: string;
  views?: string;
  relation?: string;
  dosha?: string | null;
  notes?: string[];
  count_bride_to_groom?: number;
  count_groom_to_bride?: number;
  mahavaira?: boolean;
  parihara_void?: boolean;
};

export type KootaName = 'varna' | 'vashya' | 'tara' | 'yoni' | 'graha_maitri' | 'gana' | 'bhakoota' | 'nadi';

export type Item = { item: string; source?: string; status?: string; parihara?: string[]; why?: string[]; weight?: number };

export type Orientation = {
  label: string;
  bride: 'A' | 'B';
  groom: 'A' | 'B';
  ashtakoota: {
    bride: MoonFacts;
    groom: MoonFacts;
    kootas: Record<KootaName, Koota>;
    total: number;
    max: number;
    band: string;
    bhakoota_adverse: boolean;
    doshas: { koota: string; score: number; max: number; kind: string; status: string; parihara: string[] }[];
  };
  south: {
    rajju: { bride: string; groom: string; dosha: boolean };
    vedha: { dosha: boolean };
    mahendra: { count: number; ok: boolean };
    stree_deergha: { count: number; level: string };
    eka_nakshatra: boolean;
  };
  goods: Item[];
  flaws: Item[];
  confidence: {
    supports: string[];
    contradictions: string[];
    E: number;
    D: number;
    final: number;
    band: string;
    uncancelled_major: string[];
  };
  overall: string;
};

export type KujaSide = {
  net: boolean;
  intensity: number;
  from: string[];
  detail: Record<'Lagnam' | 'Chandrudu' | 'Shukrudu', { house: number; dosha_sthiti: boolean; exceptions: string[]; net: boolean }>;
};

export type MatchResult = {
  method: { tables: string; ayanamsa: string; node: string };
  data: Record<'A' | 'B', { quality: string; gender: string; moon: MoonFacts; flags: string[] }>;
  orientations: Orientation[];
  kuja_dosham?: { A: KujaSide; B: KujaSide; verdict: string; papa_samya: string[]; mismatch: boolean };
  cross_chart?: {
    goods: Item[];
    flaws: Item[];
    promise: Record<'A' | 'B', { promise: string; tempo: string; plus: string[]; delay: string[]; early: string[] }>;
    married_life: Record<'A' | 'B', Record<string, number>>;
    d9: Record<'A' | 'B', { karaka: string; d9: string; dignity: string }>;
  };
  joint_strain_periods?: { from: string; to: string; A: string; B: string }[];
  d: { koota: number; chart: number | null; note: string };
};

export type PartnerInfo = { mode: 'moon' } | { mode: 'birth'; zone: string; tz_offset_applied: string };

export type MatchResponse = {
  engine_version: string;
  ephemeris: string;
  ayanamsa: string;
  node_type: string;
  computed_for_date: string;
  partners: Record<'A' | 'B', PartnerInfo>;
  result: MatchResult;
};

/** What the web API returns: the engine response plus what each person entered. */
export type MatchPayload = {
  people: Record<'A' | 'B', { gender: string; summary: string }>;
  response: MatchResponse;
};
