/** Site map from requirements §11, with the phase each page is built in (§12). Only built pages are in the nav (D13). */
export type SiteRoute = { path: string; title: string; phase: number; nav: boolean };

export const ROUTES = {
  panchangam: { path: '/panchangam', title: 'Panchangam', phase: 6, nav: true },
  today: { path: '/today', title: 'Ee Roju Meeku', phase: 6, nav: true },
  birth: { path: '/birth', title: 'Janma Vivaralu', phase: 6, nav: true },
  chart: { path: '/chart', title: 'Jatakam & Ee Roju', phase: 6, nav: true },
  ask: { path: '/ask', title: 'Mee Prashna', phase: 6, nav: false },
  career: { path: '/career', title: 'Udyogam', phase: 6, nav: false },
  marriage: { path: '/marriage', title: 'Vivaham', phase: 6, nav: false },
  love: { path: '/love', title: 'Prema', phase: 6, nav: false },
  compatibility: { path: '/compatibility', title: 'Porutham', phase: 6, nav: true },
  meeting: { path: '/meeting', title: 'Kalayika', phase: 6, nav: false },
  rectify: { path: '/rectify', title: 'Janma Samaya Sodhana', phase: 6, nav: false },
  profiles: { path: '/profiles', title: 'Profiles', phase: 6, nav: false },
  history: { path: '/history', title: 'Readings History', phase: 6, nav: false },
  account: { path: '/account', title: 'Account & Privacy', phase: 5, nav: false },
  terms: { path: '/terms', title: 'Terms', phase: 6, nav: false },
  privacy: { path: '/privacy', title: 'Privacy Policy', phase: 6, nav: false },
} as const satisfies Record<string, SiteRoute>;

export type RouteKey = keyof typeof ROUTES;
