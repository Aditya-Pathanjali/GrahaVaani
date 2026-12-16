// Server-only module (reads the place list from disk).
import { readFileSync } from 'node:fs';
import path from 'node:path';

/** One GeoNames city (data/places.tsv, CC BY 4.0). */
export type Place = {
  id: number;
  name: string;
  admin1: string;
  country: string;
  countryName: string;
  lat: number;
  lon: number;
  tz: string;
  population: number;
  label: string;
};

type Indexed = Place & { keys: string[] };

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' });

/** Lower-case and strip accents, so "Sao Paulo" finds "São Paulo". */
export function fold(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

let cache: { list: Indexed[]; byId: Map<number, Indexed> } | null = null;

function load() {
  if (cache) return cache;
  const file = path.join(process.cwd(), 'data', 'places.tsv');
  const list: Indexed[] = [];
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line || line.startsWith('#')) continue;
    const [id, name, ascii, admin1, country, lat, lon, tz, population] = line.split('\t');
    let countryName = country;
    try {
      countryName = countryNames.of(country) ?? country;
    } catch {
      // unknown code: keep the ISO code
    }
    const label = [name, admin1, countryName].filter(Boolean).join(', ');
    list.push({
      id: Number(id), name, admin1, country, countryName,
      lat: Number(lat), lon: Number(lon), tz, population: Number(population), label,
      keys: [...new Set([fold(name), fold(ascii)])],
    });
  }
  cache = { list, byId: new Map(list.map((p) => [p.id, p])) };
  return cache;
}

function strip({ keys: _keys, ...place }: Indexed): Place {
  return place;
}

/**
 * Prefix search over city names, most populous first. "vijayawada",
 * "hyderabad, telangana" and "kolkata in" all work: text after a comma or
 * space narrows by state or country.
 */
export function searchPlaces(query: string, limit = 10): Place[] {
  const parts = fold(query).split(',').map((s) => s.trim()).filter(Boolean);
  if (!parts.length || parts[0].length < 2) return [];
  const [head, ...rest] = parts;
  const narrow = (p: Indexed) =>
    rest.every((r) => fold(p.admin1).startsWith(r) || fold(p.countryName).startsWith(r) || p.country.toLowerCase() === r);

  const exact: Indexed[] = [];
  const prefix: Indexed[] = [];
  const word: Indexed[] = [];
  for (const p of load().list) {
    if (!narrow(p)) continue;
    if (p.keys.some((k) => k === head)) exact.push(p);
    else if (p.keys.some((k) => k.startsWith(head))) prefix.push(p);
    else if (p.keys.some((k) => k.split(/[\s-]/).some((w) => w.startsWith(head)))) word.push(p);
    if (exact.length >= limit) break;
  }
  return [...exact, ...prefix, ...word].slice(0, limit).map(strip);
}

export function placeById(id: number): Place | undefined {
  const p = load().byId.get(id);
  return p && strip(p);
}
