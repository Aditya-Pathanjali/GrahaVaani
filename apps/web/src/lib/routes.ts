/** Site map from requirements §11, with the phase each page is built in (§12). Only built pages are in the nav (D13). */
export type SiteRoute = { path: string; title: string; phase: number; nav: boolean };

export const ROUTES = {
  panchangam: { path: '/panchangam', title: 'Daily Panchangam', phase: 6, nav: true },
  today: { path: '/today', title: 'Your Day Today', phase: 6, nav: true },
  birth: { path: '/birth', title: 'Birth Details', phase: 6, nav: true },
  chart: { path: '/chart', title: 'Your Birth Chart', phase: 6, nav: true },
  dasas: { path: '/dasas', title: 'Dasas', phase: 6, nav: true },
  predictions: { path: '/predictions', title: 'Your Predictions', phase: 6, nav: false },
  goodDays: { path: '/good-days', title: 'Your Good Days', phase: 6, nav: true },
  goodTogether: { path: '/good-days/together', title: 'Good Days Together', phase: 6, nav: false },
  ask: { path: '/ask', title: 'Ask Astromihira', phase: 6, nav: true },
  career: { path: '/career', title: 'Udyogam', phase: 6, nav: false },
  marriage: { path: '/marriage', title: 'Vivaham', phase: 6, nav: false },
  love: { path: '/love', title: 'Prema', phase: 6, nav: false },
  compatibility: { path: '/compatibility', title: 'Marriage Match', phase: 6, nav: true },
  meeting: { path: '/meeting', title: 'Kalayika', phase: 6, nav: false },
  rectify: { path: '/rectify', title: 'Janma Samaya Sodhana', phase: 6, nav: false },
  profiles: { path: '/profiles', title: 'Profiles', phase: 6, nav: false },
  history: { path: '/history', title: 'Readings History', phase: 6, nav: false },
  account: { path: '/account', title: 'Account & Privacy', phase: 5, nav: false },
  settings: { path: '/settings', title: 'Settings', phase: 6, nav: false },
  terms: { path: '/terms', title: 'Terms', phase: 6, nav: false },
  privacy: { path: '/privacy', title: 'Privacy Policy', phase: 6, nav: false },
  contact: { path: '/contact', title: 'Contact us', phase: 6, nav: false },
} as const satisfies Record<string, SiteRoute>;

export type RouteKey = keyof typeof ROUTES;

/** Pages in the header menu, in order; their labels come from the language dictionary. */
export const NAV = ['panchangam', 'today', 'chart', 'dasas', 'goodDays', 'compatibility', 'ask'] as const satisfies readonly RouteKey[];
