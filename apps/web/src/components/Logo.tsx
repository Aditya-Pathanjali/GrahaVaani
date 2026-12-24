import type { Locale } from '@/lib/i18n';

/** The site's name in two colours, in Telugu script for Telugu. */
const PARTS = { en: ['Astro', 'mihira'], te: ['ఆస్ట్రో', 'మిహిర'] } as const;

/** Logo: the sun on its path from sunrise to sunset (as on the home page dial), then the name. */
export function Logo({ locale }: { locale: Locale }) {
  const [astro, mihira] = locale === 'te' ? PARTS.te : PARTS.en;
  return (
    <span className="logo">
      <svg viewBox="0 5 46 26.5" aria-hidden="true">
        <path className="logo-ahead" d="M5 29A18 18 0 0 1 41 29" />
        <path className="logo-done" d="M5 29A18 18 0 0 1 32 13.4" />
        <circle cx="32" cy="13.4" r="6" />
        <path className="logo-ground" d="M1 30.5H45" />
      </svg>
      <span>{astro}<span className="logo-mihira">{mihira}</span></span>
    </span>
  );
}
