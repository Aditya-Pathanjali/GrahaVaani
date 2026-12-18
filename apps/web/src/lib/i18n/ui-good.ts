/**
 * Text of the "Your Good Days" page and its Ask answers (decision D29, personal mode) in the five
 * site languages. Shortlist wording only (requirements §8): it never promises an outcome and
 * always sends the final muhurtam to the family's purohit.
 * Written from standard usage; a native reader should check each language.
 */
import type { Activity } from '@/lib/muhurtam-types';
import type { Locale } from './index';

export type ActivityKey = Activity | 'any';

type GoodDict = {
  title: string;
  subtitle: string;
  lead: string;
  forLabel: string;
  activities: Record<ActivityKey, string>;
  placeLabel: string;
  rangeLabel: string;
  rangeDays: (n: number) => string;
  note: string;
  checkedTitle: string;
  checks: string[];
  found: (n: number, days: number) => string;
  none: string;
  sortBest: string;
  sortDate: string;
  goodHours: string;
  bonus: string;
  atMiddle: string;
  leftOut: string;
  reasons: Record<string, string>;
  eclipses: string;
  eclipse: (body: 'solar' | 'lunar', when: string) => string;
  working: string;
  enterBirth: string;
  ask: { lead: (n: number, days: number) => string; none: (days: number) => string; note: string };
};

const en: GoodDict = {
  title: 'Your Good Days',
  subtitle: 'Vyaktigata shubha dinalu: days that are favourable for you personally',
  lead: 'Find the coming days that suit you, from your birth star and rasi, with the good hours of each day.',
  forLabel: 'Good days for',
  activities: {
    any: 'Any new beginning',
    vehicle: 'Buying a vehicle',
    property: 'Buying land or property',
    gruhapravesam: 'Gruhapravesam',
    house_shift: 'Moving to a new house',
    business_start: 'Starting a business or new work',
    annaprasana: 'Annaprasana',
    aksharabhyasam: 'Aksharabhyasam',
    school_start: 'First day of school',
  },
  placeLabel: 'Where it will happen',
  rangeLabel: 'Look ahead',
  rangeDays: (n) => `${n} days`,
  note: 'These dates are favourable for you personally, from your birth star and rasi. The rules for a specific event (such as the stars and lagnams for a vehicle or gruhapravesam) are not applied yet. Please confirm the final muhurtam with your purohit.',
  checkedTitle: 'Every day below has passed these checks',
  checks: [
    'Tarabalam: the day’s star is favourable from your birth star',
    'Chandrabalam: the Moon is well placed from your rasi (no Chandrashtamam)',
    'Shuddhi: no Guru or Shukra moudhyam, no eclipse',
    'Rahu kalam, Yamagandam, Gulika kalam, Durmuhurtam and Varjyam are left out of the hours',
    'Daytime hours only, at least 48 minutes long',
  ],
  found: (n, days) => `${n} good ${n === 1 ? 'day' : 'days'} in the next ${days} days`,
  none: 'No day in this range passes all the checks. Try a longer range.',
  sortBest: 'Best first',
  sortDate: 'By date',
  goodHours: 'Good hours',
  bonus: 'Includes Amrita kalam or Abhijit',
  atMiddle: 'In the middle of these hours',
  leftOut: 'Days left out, and why',
  reasons: {
    tarabalam: 'Tarabalam not favourable',
    chandrabalam: 'Chandrabalam not favourable or Chandrashtamam',
    guru_moudhyam: 'Guru moudhyam (Jupiter too close to the Sun)',
    shukra_moudhyam: 'Shukra moudhyam (Venus too close to the Sun)',
    eclipse: 'Eclipse day',
    no_common_window: 'No good hours left once the periods to avoid are taken out',
    other: 'Other checks',
  },
  eclipses: 'Eclipses in this range',
  eclipse: (b, when) => `${b === 'solar' ? 'Solar' : 'Lunar'} eclipse, ${when}`,
  working: 'Finding your good days…',
  enterBirth: 'Enter the birth details first.',
  ask: {
    lead: (n, days) => `${n} personally good ${n === 1 ? 'day' : 'days'} in the next ${days} days. The next ones:`,
    none: (days) => `No day in the next ${days} days passes all the personal checks.`,
    note: 'Personal checks only (Tarabalam, Chandrabalam, no moudhyam or eclipse, periods to avoid taken out). Confirm the final muhurtam with your purohit.',
  },
};

const te: GoodDict = {
  title: 'మీ మంచి రోజులు',
  subtitle: 'వ్యక్తిగత శుభ దినాలు: మీకు వ్యక్తిగతంగా అనుకూలమైన రోజులు',
  lead: 'మీ జన్మ నక్షత్రం, రాశి ప్రకారం రాబోయే అనుకూల రోజులు, ఒక్కో రోజు మంచి సమయాలతో.',
  forLabel: 'దేనికి',
  activities: {
    any: 'ఏదైనా శుభారంభం',
    vehicle: 'వాహనం కొనడం',
    property: 'భూమి / ఆస్తి కొనడం',
    gruhapravesam: 'గృహప్రవేశం',
    house_shift: 'కొత్త ఇంటికి మారడం',
    business_start: 'వ్యాపారం / కొత్త పని ప్రారంభం',
    annaprasana: 'అన్నప్రాశన',
    aksharabhyasam: 'అక్షరాభ్యాసం',
    school_start: 'బడిలో మొదటి రోజు',
  },
  placeLabel: 'ఎక్కడ జరుగుతుంది',
  rangeLabel: 'ఎన్ని రోజులు చూడాలి',
  rangeDays: (n) => `${n} రోజులు`,
  note: 'ఈ తేదీలు మీ జన్మ నక్షత్రం, రాశి ప్రకారం మీకు వ్యక్తిగతంగా అనుకూలమైనవి. ఒక్కో కార్యానికి ఉండే ప్రత్యేక నియమాలు (వాహనం, గృహప్రవేశం మొదలైన వాటికి నక్షత్రాలు, లగ్నాలు) ఇంకా చేర్చలేదు. చివరి ముహూర్తాన్ని మీ పురోహితులతో నిర్ధారించుకోండి.',
  checkedTitle: 'కింది ప్రతి రోజూ ఈ పరీక్షలు దాటింది',
  checks: [
    'తారాబలం: ఆ రోజు నక్షత్రం మీ జన్మ నక్షత్రం నుండి అనుకూలం',
    'చంద్రబలం: చంద్రుడు మీ రాశి నుండి మంచి స్థానంలో (చంద్రాష్టమం లేదు)',
    'శుద్ధి: గురు, శుక్ర మౌఢ్యం లేదు, గ్రహణం లేదు',
    'రాహుకాలం, యమగండం, గుళిక కాలం, దుర్ముహూర్తం, వర్జ్యం సమయాలు తీసివేశాం',
    'పగటి సమయాలు మాత్రమే, కనీసం 48 నిమిషాలు',
  ],
  found: (n, days) => `రాబోయే ${days} రోజుల్లో ${n} మంచి రోజులు`,
  none: 'ఈ వ్యవధిలో ఏ రోజూ అన్ని పరీక్షలు దాటలేదు. ఎక్కువ రోజులు ఎంచుకోండి.',
  sortBest: 'ఉత్తమమైనవి ముందు',
  sortDate: 'తేదీ వారీగా',
  goodHours: 'మంచి సమయాలు',
  bonus: 'అమృత కాలం లేదా అభిజిత్ కలిసి ఉంది',
  atMiddle: 'ఈ సమయం మధ్యలో',
  leftOut: 'వదిలేసిన రోజులు, కారణాలు',
  reasons: {
    tarabalam: 'తారాబలం అనుకూలం కాదు',
    chandrabalam: 'చంద్రబలం అనుకూలం కాదు లేదా చంద్రాష్టమం',
    guru_moudhyam: 'గురు మౌఢ్యం (గురుడు సూర్యునికి చాలా దగ్గర)',
    shukra_moudhyam: 'శుక్ర మౌఢ్యం (శుక్రుడు సూర్యునికి చాలా దగ్గర)',
    eclipse: 'గ్రహణం రోజు',
    no_common_window: 'వర్జ్య సమయాలు తీసేశాక మంచి సమయం మిగలలేదు',
    other: 'ఇతర పరీక్షలు',
  },
  eclipses: 'ఈ వ్యవధిలో గ్రహణాలు',
  eclipse: (b, when) => `${b === 'solar' ? 'సూర్య' : 'చంద్ర'} గ్రహణం, ${when}`,
  working: 'మీ మంచి రోజులు చూస్తున్నాం…',
  enterBirth: 'ముందుగా జనన వివరాలు ఇవ్వండి.',
  ask: {
    lead: (n, days) => `రాబోయే ${days} రోజుల్లో మీకు వ్యక్తిగతంగా ${n} మంచి రోజులు. దగ్గరలోనివి:`,
    none: (days) => `రాబోయే ${days} రోజుల్లో ఏ రోజూ వ్యక్తిగత పరీక్షలన్నీ దాటలేదు.`,
    note: 'వ్యక్తిగత పరీక్షలు మాత్రమే (తారాబలం, చంద్రబలం, మౌఢ్యం / గ్రహణం లేవు, వర్జ్య సమయాలు తీసివేశాం). చివరి ముహూర్తాన్ని మీ పురోహితులతో నిర్ధారించుకోండి.',
  },
};

const hi: GoodDict = {
  title: 'आपके शुभ दिन',
  subtitle: 'व्यक्तिगत शुभ दिन: वे दिन जो आपके लिए व्यक्तिगत रूप से अनुकूल हैं',
  lead: 'आपके जन्म नक्षत्र और राशि से आने वाले अनुकूल दिन, हर दिन के शुभ समय के साथ।',
  forLabel: 'किस काम के लिए',
  activities: {
    any: 'कोई भी शुभ आरंभ',
    vehicle: 'वाहन खरीदना',
    property: 'ज़मीन / संपत्ति खरीदना',
    gruhapravesam: 'गृह प्रवेश',
    house_shift: 'नए घर में जाना',
    business_start: 'व्यापार / नया काम शुरू करना',
    annaprasana: 'अन्नप्राशन',
    aksharabhyasam: 'अक्षराभ्यास',
    school_start: 'स्कूल का पहला दिन',
  },
  placeLabel: 'कहाँ होगा',
  rangeLabel: 'कितने दिन आगे देखें',
  rangeDays: (n) => `${n} दिन`,
  note: 'ये तिथियाँ आपके जन्म नक्षत्र और राशि के अनुसार आपके लिए व्यक्तिगत रूप से अनुकूल हैं। किसी विशेष कार्य के नियम (जैसे वाहन या गृह प्रवेश के नक्षत्र और लग्न) अभी लागू नहीं किए गए हैं। अंतिम मुहूर्त अपने पुरोहित से पक्का करें।',
  checkedTitle: 'नीचे का हर दिन ये जाँचें पार कर चुका है',
  checks: [
    'तारा बल: उस दिन का नक्षत्र आपके जन्म नक्षत्र से अनुकूल है',
    'चंद्र बल: चंद्रमा आपकी राशि से अच्छे स्थान पर है (चंद्राष्टम नहीं)',
    'शुद्धि: गुरु या शुक्र अस्त नहीं, ग्रहण नहीं',
    'राहु काल, यमगंड, गुलिक काल, दुर्मुहूर्त और वर्ज्य के समय हटा दिए गए हैं',
    'केवल दिन के समय, कम से कम 48 मिनट',
  ],
  found: (n, days) => `अगले ${days} दिनों में ${n} शुभ दिन`,
  none: 'इस अवधि में कोई दिन सभी जाँचें पार नहीं करता। लंबी अवधि चुनें।',
  sortBest: 'सबसे अच्छे पहले',
  sortDate: 'तारीख के क्रम में',
  goodHours: 'शुभ समय',
  bonus: 'अमृत काल या अभिजित शामिल',
  atMiddle: 'इस समय के बीच में',
  leftOut: 'छोड़े गए दिन, और कारण',
  reasons: {
    tarabalam: 'तारा बल अनुकूल नहीं',
    chandrabalam: 'चंद्र बल अनुकूल नहीं या चंद्राष्टम',
    guru_moudhyam: 'गुरु अस्त (बृहस्पति सूर्य के बहुत पास)',
    shukra_moudhyam: 'शुक्र अस्त (शुक्र सूर्य के बहुत पास)',
    eclipse: 'ग्रहण का दिन',
    no_common_window: 'वर्जित समय हटाने के बाद कोई शुभ समय नहीं बचा',
    other: 'अन्य जाँचें',
  },
  eclipses: 'इस अवधि के ग्रहण',
  eclipse: (b, when) => `${b === 'solar' ? 'सूर्य' : 'चंद्र'} ग्रहण, ${when}`,
  working: 'आपके शुभ दिन देखे जा रहे हैं…',
  enterBirth: 'पहले जन्म विवरण दें।',
  ask: {
    lead: (n, days) => `अगले ${days} दिनों में आपके लिए ${n} व्यक्तिगत शुभ दिन। सबसे पास वाले:`,
    none: (days) => `अगले ${days} दिनों में कोई दिन सभी व्यक्तिगत जाँचें पार नहीं करता।`,
    note: 'केवल व्यक्तिगत जाँचें (तारा बल, चंद्र बल, अस्त / ग्रहण नहीं, वर्जित समय हटाए गए)। अंतिम मुहूर्त अपने पुरोहित से पक्का करें।',
  },
};

const kn: GoodDict = {
  title: 'ನಿಮ್ಮ ಶುಭ ದಿನಗಳು',
  subtitle: 'ವೈಯಕ್ತಿಕ ಶುಭ ದಿನಗಳು: ನಿಮಗೆ ವೈಯಕ್ತಿಕವಾಗಿ ಅನುಕೂಲವಾದ ದಿನಗಳು',
  lead: 'ನಿಮ್ಮ ಜನ್ಮ ನಕ್ಷತ್ರ ಮತ್ತು ರಾಶಿಯ ಪ್ರಕಾರ ಮುಂಬರುವ ಅನುಕೂಲ ದಿನಗಳು, ಪ್ರತಿ ದಿನದ ಶುಭ ಸಮಯಗಳೊಂದಿಗೆ.',
  forLabel: 'ಯಾವುದಕ್ಕೆ',
  activities: {
    any: 'ಯಾವುದೇ ಶುಭಾರಂಭ',
    vehicle: 'ವಾಹನ ಖರೀದಿ',
    property: 'ಭೂಮಿ / ಆಸ್ತಿ ಖರೀದಿ',
    gruhapravesam: 'ಗೃಹಪ್ರವೇಶ',
    house_shift: 'ಹೊಸ ಮನೆಗೆ ಸ್ಥಳಾಂತರ',
    business_start: 'ವ್ಯಾಪಾರ / ಹೊಸ ಕೆಲಸ ಆರಂಭ',
    annaprasana: 'ಅನ್ನಪ್ರಾಶನ',
    aksharabhyasam: 'ಅಕ್ಷರಾಭ್ಯಾಸ',
    school_start: 'ಶಾಲೆಯ ಮೊದಲ ದಿನ',
  },
  placeLabel: 'ಎಲ್ಲಿ ನಡೆಯುತ್ತದೆ',
  rangeLabel: 'ಎಷ್ಟು ದಿನ ಮುಂದೆ ನೋಡಬೇಕು',
  rangeDays: (n) => `${n} ದಿನಗಳು`,
  note: 'ಈ ದಿನಾಂಕಗಳು ನಿಮ್ಮ ಜನ್ಮ ನಕ್ಷತ್ರ ಮತ್ತು ರಾಶಿಯ ಪ್ರಕಾರ ನಿಮಗೆ ವೈಯಕ್ತಿಕವಾಗಿ ಅನುಕೂಲವಾಗಿವೆ. ಪ್ರತಿ ಕಾರ್ಯದ ವಿಶೇಷ ನಿಯಮಗಳನ್ನು (ವಾಹನ, ಗೃಹಪ್ರವೇಶ ಮುಂತಾದವುಗಳ ನಕ್ಷತ್ರ, ಲಗ್ನ) ಇನ್ನೂ ಸೇರಿಸಿಲ್ಲ. ಅಂತಿಮ ಮುಹೂರ್ತವನ್ನು ನಿಮ್ಮ ಪುರೋಹಿತರೊಂದಿಗೆ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
  checkedTitle: 'ಕೆಳಗಿನ ಪ್ರತಿ ದಿನವೂ ಈ ಪರೀಕ್ಷೆಗಳನ್ನು ದಾಟಿದೆ',
  checks: [
    'ತಾರಾಬಲ: ಆ ದಿನದ ನಕ್ಷತ್ರ ನಿಮ್ಮ ಜನ್ಮ ನಕ್ಷತ್ರದಿಂದ ಅನುಕೂಲ',
    'ಚಂದ್ರಬಲ: ಚಂದ್ರ ನಿಮ್ಮ ರಾಶಿಯಿಂದ ಉತ್ತಮ ಸ್ಥಾನದಲ್ಲಿ (ಚಂದ್ರಾಷ್ಟಮ ಇಲ್ಲ)',
    'ಶುದ್ಧಿ: ಗುರು, ಶುಕ್ರ ಮೌಢ್ಯ ಇಲ್ಲ, ಗ್ರಹಣ ಇಲ್ಲ',
    'ರಾಹುಕಾಲ, ಯಮಗಂಡ, ಗುಳಿಕ ಕಾಲ, ದುರ್ಮುಹೂರ್ತ, ವರ್ಜ್ಯ ಸಮಯಗಳನ್ನು ತೆಗೆದುಹಾಕಲಾಗಿದೆ',
    'ಹಗಲಿನ ಸಮಯ ಮಾತ್ರ, ಕನಿಷ್ಠ 48 ನಿಮಿಷ',
  ],
  found: (n, days) => `ಮುಂದಿನ ${days} ದಿನಗಳಲ್ಲಿ ${n} ಶುಭ ದಿನಗಳು`,
  none: 'ಈ ಅವಧಿಯಲ್ಲಿ ಯಾವ ದಿನವೂ ಎಲ್ಲಾ ಪರೀಕ್ಷೆಗಳನ್ನು ದಾಟಿಲ್ಲ. ಹೆಚ್ಚು ದಿನಗಳನ್ನು ಆರಿಸಿ.',
  sortBest: 'ಉತ್ತಮವಾದವು ಮೊದಲು',
  sortDate: 'ದಿನಾಂಕದ ಪ್ರಕಾರ',
  goodHours: 'ಶುಭ ಸಮಯ',
  bonus: 'ಅಮೃತ ಕಾಲ ಅಥವಾ ಅಭಿಜಿತ್ ಸೇರಿದೆ',
  atMiddle: 'ಈ ಸಮಯದ ಮಧ್ಯದಲ್ಲಿ',
  leftOut: 'ಬಿಟ್ಟ ದಿನಗಳು, ಕಾರಣಗಳು',
  reasons: {
    tarabalam: 'ತಾರಾಬಲ ಅನುಕೂಲವಿಲ್ಲ',
    chandrabalam: 'ಚಂದ್ರಬಲ ಅನುಕೂಲವಿಲ್ಲ ಅಥವಾ ಚಂದ್ರಾಷ್ಟಮ',
    guru_moudhyam: 'ಗುರು ಮೌಢ್ಯ (ಗುರು ಸೂರ್ಯನಿಗೆ ತುಂಬಾ ಹತ್ತಿರ)',
    shukra_moudhyam: 'ಶುಕ್ರ ಮೌಢ್ಯ (ಶುಕ್ರ ಸೂರ್ಯನಿಗೆ ತುಂಬಾ ಹತ್ತಿರ)',
    eclipse: 'ಗ್ರಹಣದ ದಿನ',
    no_common_window: 'ವರ್ಜ್ಯ ಸಮಯಗಳನ್ನು ತೆಗೆದ ನಂತರ ಶುಭ ಸಮಯ ಉಳಿದಿಲ್ಲ',
    other: 'ಇತರ ಪರೀಕ್ಷೆಗಳು',
  },
  eclipses: 'ಈ ಅವಧಿಯ ಗ್ರಹಣಗಳು',
  eclipse: (b, when) => `${b === 'solar' ? 'ಸೂರ್ಯ' : 'ಚಂದ್ರ'} ಗ್ರಹಣ, ${when}`,
  working: 'ನಿಮ್ಮ ಶುಭ ದಿನಗಳನ್ನು ನೋಡುತ್ತಿದ್ದೇವೆ…',
  enterBirth: 'ಮೊದಲು ಜನನ ವಿವರಗಳನ್ನು ನೀಡಿ.',
  ask: {
    lead: (n, days) => `ಮುಂದಿನ ${days} ದಿನಗಳಲ್ಲಿ ನಿಮಗೆ ವೈಯಕ್ತಿಕವಾಗಿ ${n} ಶುಭ ದಿನಗಳು. ಹತ್ತಿರದವು:`,
    none: (days) => `ಮುಂದಿನ ${days} ದಿನಗಳಲ್ಲಿ ಯಾವ ದಿನವೂ ಎಲ್ಲಾ ವೈಯಕ್ತಿಕ ಪರೀಕ್ಷೆಗಳನ್ನು ದಾಟಿಲ್ಲ.`,
    note: 'ವೈಯಕ್ತಿಕ ಪರೀಕ್ಷೆಗಳು ಮಾತ್ರ (ತಾರಾಬಲ, ಚಂದ್ರಬಲ, ಮೌಢ್ಯ / ಗ್ರಹಣ ಇಲ್ಲ, ವರ್ಜ್ಯ ಸಮಯಗಳನ್ನು ತೆಗೆಯಲಾಗಿದೆ). ಅಂತಿಮ ಮುಹೂರ್ತವನ್ನು ನಿಮ್ಮ ಪುರೋಹಿತರೊಂದಿಗೆ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
  },
};

const ta: GoodDict = {
  title: 'உங்கள் நல்ல நாட்கள்',
  subtitle: 'தனிப்பட்ட சுப நாட்கள்: உங்களுக்குத் தனிப்பட்ட முறையில் சாதகமான நாட்கள்',
  lead: 'உங்கள் ஜென்ம நட்சத்திரம், ராசி அடிப்படையில் வரும் சாதகமான நாட்கள், ஒவ்வொரு நாளின் நல்ல நேரங்களுடன்.',
  forLabel: 'எதற்காக',
  activities: {
    any: 'எந்த நல்ல தொடக்கமும்',
    vehicle: 'வாகனம் வாங்குதல்',
    property: 'நிலம் / சொத்து வாங்குதல்',
    gruhapravesam: 'கிரகப்பிரவேசம்',
    house_shift: 'புதிய வீட்டுக்குக் குடிபெயர்தல்',
    business_start: 'வியாபாரம் / புதிய வேலை தொடக்கம்',
    annaprasana: 'அன்னப்பிராசனம்',
    aksharabhyasam: 'அட்சராப்பியாசம்',
    school_start: 'பள்ளியின் முதல் நாள்',
  },
  placeLabel: 'எங்கே நடக்கும்',
  rangeLabel: 'எத்தனை நாட்கள் முன்னால் பார்க்க',
  rangeDays: (n) => `${n} நாட்கள்`,
  note: 'இந்தத் தேதிகள் உங்கள் ஜென்ம நட்சத்திரம், ராசி அடிப்படையில் உங்களுக்குத் தனிப்பட்ட முறையில் சாதகமானவை. ஒவ்வொரு காரியத்துக்கான தனி விதிகள் (வாகனம், கிரகப்பிரவேசம் போன்றவற்றுக்கான நட்சத்திரங்கள், லக்னங்கள்) இன்னும் சேர்க்கப்படவில்லை. இறுதி முகூர்த்தத்தை உங்கள் புரோகிதரிடம் உறுதி செய்யுங்கள்.',
  checkedTitle: 'கீழே உள்ள ஒவ்வொரு நாளும் இந்தச் சோதனைகளைக் கடந்தது',
  checks: [
    'தாராபலம்: அன்றைய நட்சத்திரம் உங்கள் ஜென்ம நட்சத்திரத்திலிருந்து சாதகம்',
    'சந்திரபலம்: சந்திரன் உங்கள் ராசியிலிருந்து நல்ல இடத்தில் (சந்திராஷ்டமம் இல்லை)',
    'சுத்தி: குரு, சுக்கிர மௌட்யம் இல்லை, கிரகணம் இல்லை',
    'ராகு காலம், எமகண்டம், குளிகை, துர்முகூர்த்தம், வர்ஜ்யம் நேரங்கள் நீக்கப்பட்டன',
    'பகல் நேரம் மட்டும், குறைந்தது 48 நிமிடங்கள்',
  ],
  found: (n, days) => `அடுத்த ${days} நாட்களில் ${n} நல்ல நாட்கள்`,
  none: 'இந்தக் காலத்தில் எந்த நாளும் எல்லாச் சோதனைகளையும் கடக்கவில்லை. நீண்ட காலத்தைத் தேர்ந்தெடுக்கவும்.',
  sortBest: 'சிறந்தவை முதலில்',
  sortDate: 'தேதி வாரியாக',
  goodHours: 'நல்ல நேரம்',
  bonus: 'அமிர்த காலம் அல்லது அபிஜித் உள்ளது',
  atMiddle: 'இந்த நேரத்தின் நடுவில்',
  leftOut: 'விடப்பட்ட நாட்கள், காரணங்கள்',
  reasons: {
    tarabalam: 'தாராபலம் சாதகமில்லை',
    chandrabalam: 'சந்திரபலம் சாதகமில்லை அல்லது சந்திராஷ்டமம்',
    guru_moudhyam: 'குரு மௌட்யம் (குரு சூரியனுக்கு மிக அருகில்)',
    shukra_moudhyam: 'சுக்கிர மௌட்யம் (சுக்கிரன் சூரியனுக்கு மிக அருகில்)',
    eclipse: 'கிரகண நாள்',
    no_common_window: 'தவிர்க்க வேண்டிய நேரங்களை நீக்கிய பின் நல்ல நேரம் இல்லை',
    other: 'பிற சோதனைகள்',
  },
  eclipses: 'இந்தக் காலத்தில் கிரகணங்கள்',
  eclipse: (b, when) => `${b === 'solar' ? 'சூரிய' : 'சந்திர'} கிரகணம், ${when}`,
  working: 'உங்கள் நல்ல நாட்களைப் பார்க்கிறோம்…',
  enterBirth: 'முதலில் பிறப்பு விவரங்களைத் தரவும்.',
  ask: {
    lead: (n, days) => `அடுத்த ${days} நாட்களில் உங்களுக்குத் தனிப்பட்ட முறையில் ${n} நல்ல நாட்கள். அருகிலுள்ளவை:`,
    none: (days) => `அடுத்த ${days} நாட்களில் எந்த நாளும் எல்லாத் தனிப்பட்ட சோதனைகளையும் கடக்கவில்லை.`,
    note: 'தனிப்பட்ட சோதனைகள் மட்டும் (தாராபலம், சந்திரபலம், மௌட்யம் / கிரகணம் இல்லை, தவிர்க்க வேண்டிய நேரங்கள் நீக்கப்பட்டன). இறுதி முகூர்த்தத்தை உங்கள் புரோகிதரிடம் உறுதி செய்யுங்கள்.',
  },
};

export const GOOD: Record<Locale, GoodDict> = { en, te, hi, kn, ta };
