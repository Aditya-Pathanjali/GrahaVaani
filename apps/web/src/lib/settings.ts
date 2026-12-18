/** Display settings (decision D27), shared by server and client. Nothing here changes a calculation. */
import type { PlaceHit } from '@/components/BirthFields';

export type PanchStyle = 'amanta' | 'purnimanta' | 'tamil';
export const PANCH_STYLES: PanchStyle[] = ['amanta', 'purnimanta', 'tamil'];
export type TextSize = 'normal' | 'large' | 'xlarge';
export const TEXT_SIZES: TextSize[] = ['normal', 'large', 'xlarge'];

export type Settings = {
  /** 'place': each place's own clock (as printed panchangams do); 'device': this browser's zone; else an IANA zone. */
  timeZone: string;
  hour12: boolean;
  /** City for Daily Panchangam, Your Day Today and Ask. null: Hyderabad. */
  homePlace: PlaceHit | null;
  /** null: the usual style for the chosen language. */
  panchStyle: PanchStyle | null;
  textSize: TextSize;
};

export const DEFAULT_SETTINGS: Settings = { timeZone: 'place', hour12: true, homePlace: null, panchStyle: null, textSize: 'normal' };

/** True when the browser or server knows this IANA time zone. */
export function isZone(z: string): boolean {
  if (z === 'place' || z === 'device') return true;
  try {
    new Intl.DateTimeFormat('en', { timeZone: z });
    return /^[A-Za-z_]+(\/[A-Za-z0-9_+-]+)*$/.test(z);
  } catch {
    return false;
  }
}

/** Only the known fields, each checked; anything else is dropped (old or tampered browser data). */
export function cleanSettings(raw: unknown): Partial<Settings> {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const out: Partial<Settings> = {};
  if (typeof r.timeZone === 'string' && r.timeZone.length <= 64 && isZone(r.timeZone)) out.timeZone = r.timeZone;
  if (typeof r.hour12 === 'boolean') out.hour12 = r.hour12;
  if (r.panchStyle === null || PANCH_STYLES.includes(r.panchStyle as PanchStyle)) out.panchStyle = r.panchStyle as PanchStyle | null;
  if (TEXT_SIZES.includes(r.textSize as TextSize)) out.textSize = r.textSize as TextSize;
  const p = r.homePlace as Record<string, unknown> | null | undefined;
  if (p === null) out.homePlace = null;
  else if (p && Number.isInteger(p.id) && typeof p.label === 'string' && typeof p.lat === 'number'
    && typeof p.lon === 'number' && typeof p.tz === 'string') {
    out.homePlace = { id: p.id as number, label: p.label.slice(0, 120), lat: p.lat, lon: p.lon, tz: p.tz };
  }
  return out;
}
