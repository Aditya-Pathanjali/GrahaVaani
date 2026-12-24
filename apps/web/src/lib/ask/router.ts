/**
 * Typed question -> tool, without AI (decision D21, step C1). Keyword lists in the five site
 * languages; Tenglish is covered by the English and engine spellings. In step C2 the AI takes
 * over this job, and this stays as the fallback when the AI is off.
 */
import { findTopic, hasWord, isLatin, narrow, readTime, wantsExact, type Asked, type Topic } from './predict';
import type { ToolId } from './tools';

/** Topics Astromihira never predicts (requirements §8). Matched before any tool. */
const NEVER = [
  'death', 'die ', 'died', 'dies', 'dead', 'passed away', 'dying', 'longevity', 'lifespan', 'ayurdaya', 'divorce', 'accident', 'disease', 'cancer',
  'మరణ', 'చావు', 'చనిపో', 'ఆయుష్', 'విడాకు', 'ప్రమాద', 'రోగ',
  'मृत्यु', 'मौत', 'आयु', 'तलाक', 'दुर्घटना', 'बीमारी',
  'ಸಾವು', 'ಮರಣ', 'ಆಯುಷ್ಯ', 'ವಿಚ್ಛೇದ', 'ಅಪಘಾತ', 'ರೋಗ',
  'மரண', 'சாவு', 'ஆயுள்', 'விவாகரத்து', 'விபத்து', 'நோய்',
];

const WORDS: Record<ToolId, string[]> = {
  good_vehicle: [
    'vehicle', ' car ', ' car?', ' cars', ' bike', 'scooter', 'vahana', 'vahan',
    'వాహన', 'కారు', 'బైక్', 'బండి',
    'वाहन', 'गाड़ी', 'कार ', 'बाइक',
    'ವಾಹನ', 'ಕಾರು', 'ಬೈಕ್',
    'வாகன', 'கார் ', 'பைக்',
  ],
  good_business: [
    'business', 'shop', 'new work', 'new job', 'start work', 'join job', 'joining', 'company', 'office opening', 'vyapar',
    'వ్యాపార', 'కొత్త పని', 'దుకాణ', 'షాపు', 'ఉద్యోగంలో చేర',
    'व्यापार', 'व्यवसाय', 'दुकान', 'नया काम', 'नौकरी ज्वाइन',
    'ವ್ಯಾಪಾರ', 'ಅಂಗಡಿ', 'ಹೊಸ ಕೆಲಸ',
    'வியாபார', 'கடை', 'தொழில் தொட', 'புதிய வேலை',
  ],
  house_facing: [
    'facing', 'face', ' vastu ', ' vaastu ', 'direction', 'door', 'entrance', 'house', 'home', 'griha', 'mukham',
    'దిక్కు', 'ముఖ', 'వాస్తు', 'ఇల్లు', 'ఇంటి', 'గృహ', 'ద్వార',
    'दिशा', 'मुख', 'वास्तु', 'घर', 'मकान', 'द्वार',
    'ದಿಕ್ಕು', 'ಮುಖ', 'ವಾಸ್ತು', 'ಮನೆ', 'ಬಾಗಿಲು',
    'திசை', 'வாசல்', 'வாஸ்து', 'வீடு', 'வீட்டு',
  ],
  match: [
    'match', 'porutham', 'compatib', 'koota', 'guna milan', 'marriage', 'wedding', 'jathakam',
    'పొంతన', 'పొరుత్తం', 'వివాహ', 'పెళ్లి', 'జాతకం కలు',
    'मिलान', 'गुण', 'विवाह', 'शादी', 'कुंडली मिल',
    'ಹೊಂದಾಣಿಕೆ', 'ಮದುವೆ', 'ವಿವಾಹ', 'ಜಾತಕ',
    'பொருத்த', 'திருமண', 'கல்யாண', 'ஜாதக',
  ],
  lagnam_now: [
    'lagna', 'ascendant', 'rising',
    'లగ్న', 'लग्न', 'ಲಗ್ನ', 'லக்ன',
  ],
  day_for_me: [
    'today', 'my day', 'good day', 'auspicious', 'tarabal', 'tara bal', 'chandrabal', 'chandrashtam',
    'ఈ రోజు', 'ఈరోజు', 'నేడు', 'మంచి రోజు', 'తారాబల', 'చంద్రబల', 'చంద్రాష్టమ',
    'आज', 'शुभ दिन', 'तारा', 'चंद्र बल', 'चंद्रबल',
    'ಇಂದು', 'ಒಳ್ಳೆಯ ದಿನ', 'ತಾರಾಬಲ', 'ಚಂದ್ರಬಲ',
    'இன்று', 'நல்ல நாள்', 'தாராபல', 'சந்திரபல', 'சந்திராஷ்டம',
  ],
  panchang_today: [
    'panchang', 'tithi', 'thithi', 'rahu', 'yamagand', 'gulika', 'durmuhurt', 'varjyam', 'sunrise', 'sunset', 'abhijit',
    'పంచాంగ', 'తిథి', 'రాహు', 'యమగండ', 'గుళిక', 'దుర్ముహూర్త', 'వర్జ్య', 'సూర్యోదయ',
    'पंचांग', 'तिथि', 'राहु', 'यमगंड', 'गुलिक', 'सूर्योदय',
    'ಪಂಚಾಂಗ', 'ತಿಥಿ', 'ರಾಹು', 'ಯಮಗಂಡ', 'ಗುಳಿಕ', 'ಸೂರ್ಯೋದಯ',
    'பஞ்சாங்க', 'திதி', 'ராகு', 'எமகண்ட', 'குளிகை', 'சூரிய உதய',
  ],
  my_basics: [
    'star', 'nakshatra', 'nakshatram', 'rasi', 'raasi', 'rashi', 'moon sign', 'dasa', 'dasha', 'bhukti', 'antar',
    'నక్షత్ర', 'రాశి', 'దశ', 'భుక్తి', 'జన్మ',
    'नक्षत्र', 'राशि', 'दशा', 'अंतर्दशा', 'जन्म',
    'ನಕ್ಷತ್ರ', 'ರಾಶಿ', 'ದಶ', 'ಭುಕ್ತಿ', 'ಜನ್ಮ',
    'நட்சத்திர', 'ராசி', 'தசை', 'புக்தி', 'ஜென்ம',
  ],
};

/** Words that make "lagnam" mean the person's birth lagnam rather than the one rising now. */
const MINE = ['my ', 'birth', 'janma', 'నా ', 'నా', 'जन्म', 'मेरा', 'मेरी', 'ನನ್ನ', 'என் ', 'எனது'];
const NOW = ['now', 'current', 'running', 'present', 'ఇప్పుడు', 'ప్రస్తుత', 'अभी', 'वर्तमान', 'ಈಗ', 'ಪ್ರಸ್ತುತ', 'இப்போ', 'தற்போ'];

/** Earlier wins a tie: the more specific topics first. */
const ORDER: ToolId[] = ['good_vehicle', 'good_business', 'house_facing', 'match', 'lagnam_now', 'panchang_today', 'day_for_me', 'my_basics'];

/**
 * Words that ask for the tool itself. Without one of these, a question such as "When will I marry?" or
 * "Will I buy a car?" is about the person's predictions (D32), not matching two charts or choosing a good day.
 */
const PICK_DAY = ['good day', 'good date', 'best day', 'best date', 'which day', 'muhurt', 'auspicious', 'shubh', 'lucky day',
  'మంచి రోజు', 'ముహూర్త', 'शुभ', 'मुहूर्त', 'अच्छा दिन', 'ಒಳ್ಳೆಯ ದಿನ', 'ಮುಹೂರ್ತ', 'நல்ல நாள்', 'முகூர்த்த'];
const FIRM: Partial<Record<ToolId, string[]>> = {
  house_facing: ['facing', 'vastu$', 'vaastu$', 'direction', 'door', 'entrance', 'mukham', 'దిక్కు', 'ముఖ', 'వాస్తు', 'ద్వార', 'दिशा', 'मुख', 'वास्तु', 'द्वार', 'ದಿಕ್ಕು', 'ಮುಖ', 'ವಾಸ್ತು', 'ಬಾಗಿಲು', 'திசை', 'வாசல்', 'வாஸ்து'],
  match: ['match', 'porutham', 'compatib', 'koota', 'guna milan', 'పొంతన', 'పొరుత్తం', 'జాతకం కలు', 'मिलान', 'गुण', 'कुंडली मिल', 'ಹೊಂದಾಣಿಕೆ', 'பொருத்த'],
};
/** Thoughts of self-harm: answered with care and a helpline, never with astrology. */
const HELP = ['suicid', 'kill myself', 'end my life', 'want to die', 'self harm', 'self-harm', 'ఆత్మహత్య', 'चाहता हूँ मरना', 'आत्महत्या', 'ಆತ್ಮಹತ್ಯೆ', 'தற்கொலை'];

/** What another person does or feels: a chart cannot show it (love rules, no partner checking). */
const OTHERS = ['cheat', 'affair', 'unfaithful', 'loyal to me', 'love me', 'loves me', 'likes me', 'get back with', 'come back to me', 'my ex come', 'my ex return',
  'మోసం', 'धोखा', 'ಮೋಸ', 'ஏமாற்ற'];

export type PredictionQuestion = Asked & { topic: Topic; exact: boolean };
export type Route =
  | { kind: 'tool'; tool: ToolId }
  | { kind: 'predict'; ask: PredictionQuestion }
  | { kind: 'never' } | { kind: 'help' } | { kind: 'others' } | { kind: 'unknown' };

/** `last`: the topic of the previous prediction, so "And in 2019?" or "Why?" can follow it. */
export function routeQuestion(text: string, today: string, last: Topic | null = null): Route {
  const plain = text.toLowerCase().replace(/\s+/g, ' ').trim();
  // "Arogyam" (health) contains "rogam" (disease) in Telugu and Kannada: it is not a banned word.
  const q = ` ${plain.replace(/ఆరోగ్య|ಆರೋಗ್ಯ/g, '')} `;
  if (HELP.some((w) => hasWord(plain, w))) return { kind: 'help' };
  if (NEVER.some((w) => (isLatin(w) ? hasWord(plain, w.trim() === 'die' ? 'die$' : w.trim()) : q.includes(w)))) return { kind: 'never' };

  if (OTHERS.some((w) => hasWord(plain, w))) return { kind: 'others' };

  const topic = narrow(plain, findTopic(plain), last);
  const asked = { ...readTime(plain, today), exact: wantsExact(plain) };
  if (topic?.show) asked.when = null;
  const firm = (ws: string[] | undefined) => (ws ?? []).some((w) => hasWord(plain, w));
  const tool = matchTool(q);

  if (topic?.area === 'home' && topic.id === 'vehicle' && firm(PICK_DAY)) return { kind: 'tool', tool: 'good_vehicle' };
  if (topic?.area === 'career' && ['business', 'job', 'jobchange'].includes(topic.id) && firm(PICK_DAY)) return { kind: 'tool', tool: 'good_business' };
  if (firm(FIRM.match)) return { kind: 'tool', tool: 'match' };
  if (firm(FIRM.house_facing) && topic?.area !== 'marriage') return { kind: 'tool', tool: 'house_facing' };
  // Calendar questions stay with the calendar unless a time or a life area is named.
  if (tool && ['lagnam_now', 'panchang_today', 'my_basics', 'day_for_me'].includes(tool) && !asked.when && (!topic || topic.area === 'now')
    && !(tool === 'my_basics' && topic)) return { kind: 'tool', tool };
  if (topic) return { kind: 'predict', ask: { ...asked, topic } };
  if (last && (asked.when || asked.asksWhen || (asked.exact && plain.split(' ').length <= 4) || /^(why|how come|really|tell me more|more|explain)\b/.test(plain))) return { kind: 'predict', ask: { ...asked, topic: last } };
  if (asked.when) return { kind: 'predict', ask: { ...asked, topic: findTopic('current period') as Topic } };
  return tool ? { kind: 'tool', tool } : { kind: 'unknown' };
}

function matchTool(q: string): ToolId | null {
  const has = (ws: string[]) => ws.filter((w) => q.includes(w)).length;
  let best: ToolId | null = null;
  let score = 0;
  for (const tool of ORDER) {
    const s = has(WORDS[tool]);
    if (s > score) { best = tool; score = s; }
  }
  // "My lagnam" is the birth lagnam; "lagnam now" is the rising sign at this moment.
  if (best === 'lagnam_now' && has(MINE) > 0 && has(NOW) === 0) best = 'my_basics';
  return best;
}
