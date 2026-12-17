/** Output of the engine's POST /v1/panchang (decision D15). Times are ISO strings in the place's zone. */
export type Span = { start: string; end: string };
type Timed = { start: string; end: string };

export type Panchang = {
  date: string;
  place: { lat: number; lon: number; zone: string };
  vara: { name: string; weekday: string };
  sun: { sunrise: string; sunset: string; next_sunrise: string; day_length_minutes: number };
  moon: { moonrise: string | null; moonset: string | null };
  year: {
    samvatsara: string;
    shaka: number;
    ayana: string;
    ruthu: string;
    masa: string;
    adhika: boolean;
    masa_system: 'amanta';
  };
  /** The same day in each panchangam style (decision D19). */
  calendars?: {
    amanta: { masa: string; adhika: boolean; paksha: 'Shukla' | 'Krishna'; samvatsara: string; shaka: number };
    purnimanta: { masa: string; adhika: boolean; paksha: 'Shukla' | 'Krishna'; vikram_samvat: number; shaka: number };
    tamil: { masa: string; day: number; month_began: string; samvatsara: string };
  };
  tithi: (Timed & { number: number; name: string; paksha: 'Shukla' | 'Krishna' })[];
  nakshatra: (Timed & { name: string })[];
  nakshatra_pada: (Timed & { name: string; pada: number })[];
  yoga: (Timed & { name: string })[];
  karana: (Timed & { name: string; is_vishti: boolean })[];
  moon_rasi: (Timed & { name: string })[];
  sun_rasi: (Timed & { name: string })[];
  /** Rising sign through the day (decision D20); empty beyond 60° latitude, missing from engines before D20. */
  lagna?: (Timed & { name: string })[];
  good_times: { abhijit: Span | null; amrita_kalam: (Span & { nakshatra: string })[] };
  avoid_times: {
    rahu_kalam: Span;
    yamagandam: Span;
    gulika_kalam: Span;
    durmuhurtam: Span[];
    varjyam: (Span & { nakshatra: string })[];
  };
  ayanamsa_degrees: number;
};

export type PanchangResponse = {
  engine_version: string;
  ephemeris: string;
  ayanamsa: string;
  panchang: Panchang;
};

export type PanchangPayload = { place: { id: number; label: string }; response: PanchangResponse };
