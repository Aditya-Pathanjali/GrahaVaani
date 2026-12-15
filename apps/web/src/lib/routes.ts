/** Site map from requirements §11, with the phase each page is built in (§12). */
export type SiteRoute = { path: string; title: string; phase: number; nav: boolean };

export const ROUTES = {
  birth: { path: '/birth', title: 'Janma Vivaralu', phase: 6, nav: true },
  chart: { path: '/chart', title: 'Jatakam & Ee Roju', phase: 6, nav: true },
  ask: { path: '/ask', title: 'Mee Prashna', phase: 6, nav: true },
  career: { path: '/career', title: 'Udyogam', phase: 6, nav: true },
  marriage: { path: '/marriage', title: 'Vivaham', phase: 6, nav: true },
  love: { path: '/love', title: 'Prema', phase: 6, nav: true },
  compatibility: { path: '/compatibility', title: 'Porutham', phase: 6, nav: true },
  meeting: { path: '/meeting', title: 'Kalayika', phase: 6, nav: true },
  rectify: { path: '/rectify', title: 'Janma Samaya Sodhana', phase: 6, nav: true },
  profiles: { path: '/profiles', title: 'Profiles', phase: 6, nav: false },
  history: { path: '/history', title: 'Readings History', phase: 6, nav: false },
  account: { path: '/account', title: 'Account & Privacy', phase: 5, nav: false },
  terms: { path: '/terms', title: 'Terms', phase: 6, nav: false },
  privacy: { path: '/privacy', title: 'Privacy Policy', phase: 6, nav: false },
} as const satisfies Record<string, SiteRoute>;

export type RouteKey = keyof typeof ROUTES;
