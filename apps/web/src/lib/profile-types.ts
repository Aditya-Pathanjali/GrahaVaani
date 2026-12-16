/** A saved birth profile as the owner sees it (decision D18). Shared by server and client. */
export const RELATIONS = ['self', 'spouse', 'child', 'parent', 'sibling', 'friend', 'other'] as const;
export type Relation = (typeof RELATIONS)[number];

export type Profile = {
  id: string;
  isDefault: boolean;
  name: string;
  relation: Relation;
  gender: 'male' | 'female' | 'other';
  date: string;
  time: string;
  placeId: number;
  place: string;
  lat: number;
  lon: number;
  zone: string;
  fold: 0 | 1 | null;
};

/** What the browser knows about the visitor: signed out, or signed in with their email. */
export type Me = { email: string } | null;
