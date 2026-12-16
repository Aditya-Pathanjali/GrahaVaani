/** Display names for the engine's Tenglish terms. Graha names stay Telugu (requirements §7 N4). */

export const RASIS = [
  'Mesham', 'Vrushabham', 'Mithunam', 'Karkatakam', 'Simham', 'Kanya',
  'Tula', 'Vruschikam', 'Dhanussu', 'Makaram', 'Kumbham', 'Meenam',
] as const;

export const RASI_INFO: Record<string, { te: string; en: string }> = {
  Mesham: { te: 'మేషం', en: 'Aries' },
  Vrushabham: { te: 'వృషభం', en: 'Taurus' },
  Mithunam: { te: 'మిథునం', en: 'Gemini' },
  Karkatakam: { te: 'కర్కాటకం', en: 'Cancer' },
  Simham: { te: 'సింహం', en: 'Leo' },
  Kanya: { te: 'కన్య', en: 'Virgo' },
  Tula: { te: 'తుల', en: 'Libra' },
  Vruschikam: { te: 'వృశ్చికం', en: 'Scorpio' },
  Dhanussu: { te: 'ధనుస్సు', en: 'Sagittarius' },
  Makaram: { te: 'మకరం', en: 'Capricorn' },
  Kumbham: { te: 'కుంభం', en: 'Aquarius' },
  Meenam: { te: 'మీనం', en: 'Pisces' },
};

/** Engine order: 7 grahas, then Rahuvu and Ketuvu. */
export const GRAHAS = ['Ravi', 'Chandrudu', 'Kujudu', 'Budhudu', 'Guruvu', 'Shukrudu', 'Shani', 'Rahuvu', 'Ketuvu'] as const;

export const GRAHA_INFO: Record<string, { te: string; en: string; abbr: string }> = {
  Ravi: { te: 'రవి', en: 'Sun', abbr: 'Rv' },
  Chandrudu: { te: 'చంద్రుడు', en: 'Moon', abbr: 'Ch' },
  Kujudu: { te: 'కుజుడు', en: 'Mars', abbr: 'Ku' },
  Budhudu: { te: 'బుధుడు', en: 'Mercury', abbr: 'Bu' },
  Guruvu: { te: 'గురువు', en: 'Jupiter', abbr: 'Gu' },
  Shukrudu: { te: 'శుక్రుడు', en: 'Venus', abbr: 'Sk' },
  Shani: { te: 'శని', en: 'Saturn', abbr: 'Sn' },
  Rahuvu: { te: 'రాహువు', en: 'Rahu', abbr: 'Rh' },
  Ketuvu: { te: 'కేతువు', en: 'Ketu', abbr: 'Ke' },
  Lagnam: { te: 'లగ్నం', en: 'Ascendant', abbr: 'La' },
};

export const DIGNITY_EN: Record<string, string> = {
  Uchcha: 'exalted',
  Neecha: 'debilitated',
  Moolatrikonam: 'moolatrikona',
  Swakshetram: 'own sign',
  'Mitra kshetram': "friend's sign",
  'Sama kshetram': 'neutral sign',
  'Shatru kshetram': "enemy's sign",
};

export function rasiIndex(name: string): number {
  return RASIS.indexOf(name as (typeof RASIS)[number]);
}

export function graha(name: string): string {
  const g = GRAHA_INFO[name];
  return g ? `${name} (${g.en})` : name;
}

export function rasi(name: string): string {
  const r = RASI_INFO[name];
  return r ? `${name} (${r.en})` : name;
}

/** 2026-12-15 -> 15 Dec 2026 */
export function fmtDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1];
  return `${d} ${month} ${y}`;
}

/** 13:08:05 -> 1:08:05 PM */
export function fmtTime(hms: string): string {
  const [h, m, s] = hms.split(':').map(Number);
  const suffix = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} ${suffix}`;
}

export function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

/** Engine spelling and order (jyotish_core.NAK). */
export const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrugasira', 'Arudra', 'Punarvasu',
  'Pushyami', 'Aslesha', 'Makha', 'Pubba', 'Uttara', 'Hasta', 'Chitta', 'Swati',
  'Visakha', 'Anuradha', 'Jyeshta', 'Moola', 'Purvashadha', 'Uttarashadha',
  'Shravanam', 'Dhanishta', 'Satabhisham', 'Purvabhadra', 'Uttarabhadra', 'Revati',
] as const;
