/** A saved birth profile as the owner sees it (decision D18). Shared by server and client. */
export const RELATIONS = ['self', 'spouse', 'child', 'parent', 'sibling', 'friend', 'other'] as const;
export type Relation = (typeof RELATIONS)[number];

/** One set of birth details. A profile can keep several, e.g. with another birth time (decision D26). */
export type Birth = {
  date: string;
  time: string;
  placeId: number;
  place: string;
  lat: number;
  lon: number;
  zone: string;
  fold: 0 | 1 | null;
};

export type ChartVersion = Birth & { id: string; label: string };

/** The birth fields at the top level are those of the chart version in use (`activeChart`). */
export type Profile = Birth & {
  id: string;
  isDefault: boolean;
  name: string;
  relation: Relation;
  gender: 'male' | 'female' | 'other';
  charts: ChartVersion[];
  activeChart: string;
};

export const MAX_CHARTS = 10;

/** What the browser knows about the visitor: signed out, or signed in as `login` (username, or email when LOGIN_WITH=email). */
export type Me = { login: string } | null;
