/**
 * Typed question -> tool, without AI (decision D21, step C1). Keyword lists in the five site
 * languages; Tenglish is covered by the English and engine spellings. In step C2 the AI takes
 * over this job, and this stays as the fallback when the AI is off.
 */
import type { ToolId } from './tools';

/** Topics GrahaVaani never predicts (requirements §8). Matched before any tool. */
const NEVER = [
  'death', 'die ', 'dying', 'longevity', 'lifespan', 'ayurdaya', 'divorce', 'accident', 'disease', 'cancer',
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
  good_house: [
    'gruhapravesh', 'gruha pravesh', 'griha pravesh', 'grihapravesh', 'house warming', 'housewarming', 'new house', 'move house',
    'shift house', 'house shift', 'moving house', 'shifting',
    'గృహప్రవేశ', 'గృహ ప్రవేశ', 'కొత్త ఇల్లు', 'కొత్త ఇంటి', 'ఇల్లు మార',
    'गृह प्रवेश', 'गृहप्रवेश', 'नया घर', 'नए घर', 'घर बदल',
    'ಗೃಹಪ್ರವೇಶ', 'ಹೊಸ ಮನೆ', 'ಮನೆ ಬದಲ',
    'கிரகப்பிரவேச', 'புதுமனை', 'புதிய வீடு', 'வீடு மாற',
  ],
  good_business: [
    'business', 'shop', 'new work', 'new job', 'start work', 'join job', 'joining', 'company', 'office opening', 'vyapar',
    'వ్యాపార', 'కొత్త పని', 'దుకాణ', 'షాపు', 'ఉద్యోగంలో చేర',
    'व्यापार', 'व्यवसाय', 'दुकान', 'नया काम', 'नौकरी ज्वाइन',
    'ವ್ಯಾಪಾರ', 'ಅಂಗಡಿ', 'ಹೊಸ ಕೆಲಸ',
    'வியாபார', 'கடை', 'தொழில் தொட', 'புதிய வேலை',
  ],
  good_child: [
    'annaprasan', 'anna prasan', 'aksharabhyas', 'akshara', 'vidyarambh', 'school', 'first rice',
    'అన్నప్రాశన', 'అక్షరాభ్యాస', 'బడి', 'పాఠశాల', 'స్కూల్',
    'अन्नप्राशन', 'अक्षराभ्यास', 'विद्यारंभ', 'स्कूल',
    'ಅನ್ನಪ್ರಾಶನ', 'ಅಕ್ಷರಾಭ್ಯಾಸ', 'ಶಾಲೆ',
    'அன்னப்பிராசன', 'அட்சராப்பியாச', 'வித்யாரம்ப', 'பள்ளி',
  ],
  house_facing: [
    'facing', 'face', 'vastu', 'vaastu', 'direction', 'door', 'entrance', 'house', 'home', 'griha', 'mukham',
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
const ORDER: ToolId[] = ['good_house', 'good_vehicle', 'good_business', 'good_child', 'house_facing', 'match', 'lagnam_now', 'day_for_me', 'panchang_today', 'my_basics'];

export type Route = { kind: 'tool'; tool: ToolId } | { kind: 'never' } | { kind: 'unknown' };

export function routeQuestion(text: string): Route {
  const q = ` ${text.toLowerCase().replace(/\s+/g, ' ')} `;
  if (NEVER.some((w) => q.includes(w))) return { kind: 'never' };
  const has = (ws: string[]) => ws.filter((w) => q.includes(w)).length;
  let best: ToolId | null = null;
  let score = 0;
  for (const tool of ORDER) {
    const s = has(WORDS[tool]);
    if (s > score) { best = tool; score = s; }
  }
  if (!best) return { kind: 'unknown' };
  // "My lagnam" is the birth lagnam; "lagnam now" is the rising sign at this moment.
  if (best === 'lagnam_now' && has(MINE) > 0 && has(NOW) === 0) best = 'my_basics';
  return { kind: 'tool', tool: best };
}
