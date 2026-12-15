/**
 * Three reading languages (requirements §7 N4). Tenglish is the default for the
 * Telugu-speaking audience; graha names stay Telugu in every language.
 */
export const LOCALES = ['te-Latn', 'te', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'te-Latn';

export const LOCALE_LABELS: Record<Locale, string> = {
  'te-Latn': 'Tenglish',
  te: 'తెలుగు',
  en: 'English',
};

type Messages = {
  tagline: string;
  start: string;
  comingInPhase: (phase: number) => string;
  disclaimer: string;
};

export const MESSAGES: Record<Locale, Messages> = {
  'te-Latn': {
    tagline: 'Mee jatakam lo grahala maata: Andhra Parashari paddhati lo, adharalatho.',
    start: 'Janma vivaralu ivvandi',
    comingInPhase: (p) => `Ee page Phase ${p} lo vastundi.`,
    disclaimer:
      'Ee phalitalu jatakam lo soochanalu matrame; guidance kosam, saamskrutika aasakti kosam.',
  },
  te: {
    tagline: 'మీ జాతకంలో గ్రహాల మాట: ఆంధ్ర పరాశరి పద్ధతిలో, ఆధారాలతో.',
    start: 'జన్మ వివరాలు ఇవ్వండి',
    comingInPhase: (p) => `ఈ పేజీ Phase ${p} లో వస్తుంది.`,
    disclaimer: 'ఈ ఫలితాలు జాతకంలోని సూచనలు మాత్రమే; మార్గదర్శనం, సాంస్కృతిక ఆసక్తి కోసం.',
  },
  en: {
    tagline: 'What the grahas say in your chart: Andhra Parashari method, with evidence.',
    start: 'Enter birth details',
    comingInPhase: (p) => `This page arrives in Phase ${p}.`,
    disclaimer: 'Readings show chart indications only; for guidance and cultural interest.',
  },
};

export function messages(locale: Locale = DEFAULT_LOCALE): Messages {
  return MESSAGES[locale];
}
