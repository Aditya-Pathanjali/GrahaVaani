/**
 * Text of the "Ask GrahaVaani" page (decision D21) in the five site languages.
 * Names (stars, rasis, tithis…) come in already translated; these are the sentences around them.
 * Written from standard usage; a native reader should check each language.
 */
import type { Direction, Quality, Verdict } from '@/lib/today-types';
import type { ToolId } from '@/lib/ask/tools';
import type { Locale } from './index';

type AskDict = {
  title: string;
  lead: string;
  cityLabel: string;
  placeholder: string;
  askButton: string;
  tryThese: string;
  questions: Record<ToolId, string>;
  forWhom: (name: string) => string;
  forYou: string;
  pickCity: string;
  working: string;
  openPage: string;
  thinking: string;
  needBirth: string;
  unknown: string;
  never: string;
  noAiNote: string;
  failed: string;
  offline: string;
  dir: Record<Direction, string>;
  verdict: Record<Verdict, string>;
  quality: Record<Quality, string>;
  facing: { answer: (dir: string) => string; why: (rasi: string, dir: string, group: string) => string; note: string };
  basics: {
    star: (nak: string, pada: number) => string; rasi: (r: string) => string; lagna: (r: string) => string;
    dasa: (maha: string, antar: string, until: string) => string;
  };
  day: {
    verdict: (v: string) => string; tara: (name: string, q: string) => string;
    chandra: (house: number, q: string) => string; chandrashtamam: string; avoid: (rahu: string, yama: string) => string;
  };
  panch: {
    head: (vara: string, date: string, city: string) => string; tithi: (t: string, until: string) => string;
    star: (n: string, until: string) => string; yoga: (y: string, until: string) => string;
    sun: (rise: string, set: string) => string; rahu: (span: string) => string; yama: (span: string) => string;
    abhijit: (span: string) => string;
  };
  lagnam: { now: (l: string, until: string) => string; next: (l: string, from: string) => string; none: string; city: (c: string) => string };
  match: string;
};

const en: AskDict = {
  title: 'Ask GrahaVaani',
  lead: 'Ask about your house facing, your star and rasi, your day, the panchangam or the lagnam. Every answer shows how it was worked out.',
  cityLabel: 'Your city (for today’s timings)',
  placeholder: 'Type a question, e.g. Which facing house suits me?',
  askButton: 'Ask',
  tryThese: 'Tap a question',
  questions: {
    house_facing: 'Which house facing suits me?',
    my_basics: 'What are my star, rasi, lagnam and dasa?',
    day_for_me: 'Is today good for me?',
    panchang_today: 'What is today’s panchangam?',
    lagnam_now: 'Which lagnam is running now?',
    match: 'Do two horoscopes match?',
    good_vehicle: 'When is a good day to buy a vehicle?',
    good_house: 'Good days for gruhapravesam or moving house?',
    good_business: 'When should I start a business or new work?',
    good_child: 'Good days for annaprasana or aksharabhyasam?',
  },
  forWhom: (n) => `For ${n}`,
  forYou: 'For you',
  pickCity: 'Please choose your city above first.',
  working: 'How it was worked out',
  openPage: 'Open the full page',
  thinking: 'Working it out…',
  needBirth: 'This question needs birth details. Enter them once and the answer appears here.',
  unknown: 'I can’t answer that yet. These are the questions I can answer now:',
  never: 'GrahaVaani does not predict death, lifespan, illness, accidents or divorce. Please ask about something else.',
  failed: 'Sorry, the answer could not be worked out just now. Please try again in a moment.',
  offline: 'Could not reach GrahaVaani. Check your connection and try again.',
  noAiNote: 'Answers come straight from the GrahaVaani engine, with fixed wording. No AI is used on this page.',
  dir: { East: 'East', South: 'South', West: 'West', North: 'North' },
  verdict: { good: 'a good day', mixed: 'a mixed day', careful: 'a day to go carefully' },
  quality: { good: 'good', bad: 'not good', neutral: 'mixed', weak: 'weak' },
  facing: {
    answer: (d) => `A ${d}-facing house is favourable for you.`,
    why: (r, d, g) => `Your janma rasi is ${r}. By the common Telugu rule, ${g} take ${d}.`,
    note: 'This is the birth-chart rule only. A Vastu expert also checks the plot, the measurements and the layout.',
  },
  basics: {
    star: (n, p) => `Birth star: ${n}, pada ${p}`,
    rasi: (r) => `Janma rasi (Moon sign): ${r}`,
    lagna: (r) => `Lagnam: ${r}`,
    dasa: (m, a, u) => `Running: ${m} dasa, ${a} bhukti, until ${u}`,
  },
  day: {
    verdict: (v) => `Today is ${v} for you.`,
    tara: (n, q) => `Tarabalam: ${n} tara, ${q}`,
    chandra: (h, q) => `Chandrabalam: Moon in house ${h} from your rasi, ${q}`,
    chandrashtamam: 'Chandrashtamam today: keep big starts for another day.',
    avoid: (r, y) => `Avoid Rahu kalam ${r} and Yamagandam ${y}.`,
  },
  panch: {
    head: (v, d, c) => `${v}, ${d} · ${c}`,
    tithi: (t, u) => `Tithi: ${t} until ${u}`,
    star: (n, u) => `Star: ${n} until ${u}`,
    yoga: (y, u) => `Yogam: ${y} until ${u}`,
    sun: (r, s) => `Sunrise ${r} · Sunset ${s}`,
    rahu: (s) => `Rahu kalam: ${s}`,
    yama: (s) => `Yamagandam: ${s}`,
    abhijit: (s) => `Abhijit muhurtam: ${s}`,
  },
  lagnam: {
    now: (l, u) => `${l} lagnam is running now, until ${u}.`,
    next: (l, f) => `Next: ${l} from ${f}.`,
    none: 'Lagnam times are not available for this city.',
    city: (c) => `For ${c}.`,
  },
  match: 'Marriage matching needs both people’s birth details. Open Marriage Match to compare two horoscopes (Ashtakoota, Kuja dosham and more).',
};

const te: AskDict = {
  title: 'గ్రహవాణిని అడగండి',
  lead: 'మీ ఇంటి ముఖం, నక్షత్రం, రాశి, ఈ రోజు ఫలం, పంచాంగం లేదా లగ్నం గురించి అడగండి. ప్రతి సమాధానం ఎలా లెక్కించామో చూపిస్తుంది.',
  cityLabel: 'మీ ఊరు (ఈ రోజు సమయాల కోసం)',
  placeholder: 'ప్రశ్న రాయండి, ఉదా: నా ఇంటికి ఏ ముఖం మంచిది?',
  askButton: 'అడగండి',
  tryThese: 'ఒక ప్రశ్నను నొక్కండి',
  questions: {
    house_facing: 'నా ఇంటికి ఏ ముఖం మంచిది?',
    my_basics: 'నా నక్షత్రం, రాశి, లగ్నం, దశ ఏమిటి?',
    day_for_me: 'ఈ రోజు నాకు బాగుందా?',
    panchang_today: 'ఈ రోజు పంచాంగం ఏమిటి?',
    lagnam_now: 'ఇప్పుడు ఏ లగ్నం నడుస్తోంది?',
    match: 'రెండు జాతకాలు కలుస్తాయా?',
    good_vehicle: 'వాహనం కొనడానికి మంచి రోజు ఎప్పుడు?',
    good_house: 'గృహప్రవేశం / ఇల్లు మారడానికి మంచి రోజులు?',
    good_business: 'వ్యాపారం / కొత్త పని ఎప్పుడు ప్రారంభించాలి?',
    good_child: 'అన్నప్రాశన / అక్షరాభ్యాసానికి మంచి రోజులు?',
  },
  forWhom: (n) => `${n} కోసం`,
  forYou: 'మీ కోసం',
  pickCity: 'ముందుగా పైన మీ ఊరు ఎంచుకోండి.',
  working: 'ఎలా లెక్కించాం',
  openPage: 'పూర్తి పేజీ తెరవండి',
  thinking: 'లెక్కిస్తున్నాం…',
  needBirth: 'ఈ ప్రశ్నకు జన్మ వివరాలు కావాలి. ఒకసారి నింపండి, సమాధానం ఇక్కడే వస్తుంది.',
  unknown: 'దీనికి ఇంకా సమాధానం ఇవ్వలేను. ప్రస్తుతం ఇవి అడగవచ్చు:',
  never: 'గ్రహవాణి మరణం, ఆయుష్షు, రోగం, ప్రమాదం, విడాకుల గురించి చెప్పదు. దయచేసి వేరే విషయం అడగండి.',
  failed: 'క్షమించండి, ఇప్పుడు సమాధానం లెక్కించలేకపోయాం. కాసేపటి తర్వాత మళ్ళీ ప్రయత్నించండి.',
  offline: 'గ్రహవాణిని చేరుకోలేకపోయాం. మీ ఇంటర్నెట్ చూసి మళ్ళీ ప్రయత్నించండి.',
  noAiNote: 'సమాధానాలు నేరుగా గ్రహవాణి లెక్కల నుండి, స్థిరమైన మాటలతో వస్తాయి. ఈ పేజీలో AI వాడలేదు.',
  dir: { East: 'తూర్పు', South: 'దక్షిణ', West: 'పడమర', North: 'ఉత్తర' },
  verdict: { good: 'మంచి రోజు', mixed: 'మిశ్రమ రోజు', careful: 'జాగ్రత్తగా ఉండాల్సిన రోజు' },
  quality: { good: 'శుభం', bad: 'అశుభం', neutral: 'మిశ్రమం', weak: 'బలహీనం' },
  facing: {
    answer: (d) => `మీకు ${d} ముఖం ఇల్లు అనుకూలం.`,
    why: (r, d, g) => `మీ జన్మ రాశి ${r}. సాధారణ తెలుగు నియమం ప్రకారం ${g} రాశులకు ${d} దిక్కు.`,
    note: 'ఇది జాతకం ప్రకారం నియమం మాత్రమే. స్థలం, కొలతలు, నిర్మాణం వాస్తు నిపుణులు చూస్తారు.',
  },
  basics: {
    star: (n, p) => `జన్మ నక్షత్రం: ${n}, ${p}వ పాదం`,
    rasi: (r) => `జన్మ రాశి (చంద్ర రాశి): ${r}`,
    lagna: (r) => `లగ్నం: ${r}`,
    dasa: (m, a, u) => `నడుస్తున్నది: ${m} మహాదశ, ${a} భుక్తి, ${u} వరకు`,
  },
  day: {
    verdict: (v) => `ఈ రోజు మీకు ${v}.`,
    tara: (n, q) => `తారాబలం: ${n} తార, ${q}`,
    chandra: (h, q) => `చంద్రబలం: మీ రాశి నుండి ${h}వ స్థానంలో చంద్రుడు, ${q}`,
    chandrashtamam: 'ఈ రోజు చంద్రాష్టమం: పెద్ద పనుల ప్రారంభం వేరే రోజుకు ఉంచండి.',
    avoid: (r, y) => `రాహు కాలం ${r}, యమగండం ${y} వదిలేయండి.`,
  },
  panch: {
    head: (v, d, c) => `${v}, ${d} · ${c}`,
    tithi: (t, u) => `తిథి: ${t} ${u} వరకు`,
    star: (n, u) => `నక్షత్రం: ${n} ${u} వరకు`,
    yoga: (y, u) => `యోగం: ${y} ${u} వరకు`,
    sun: (r, s) => `సూర్యోదయం ${r} · సూర్యాస్తమయం ${s}`,
    rahu: (s) => `రాహు కాలం: ${s}`,
    yama: (s) => `యమగండం: ${s}`,
    abhijit: (s) => `అభిజిత్ ముహూర్తం: ${s}`,
  },
  lagnam: {
    now: (l, u) => `ఇప్పుడు ${l} లగ్నం నడుస్తోంది, ${u} వరకు.`,
    next: (l, f) => `తర్వాత: ${f} నుండి ${l}.`,
    none: 'ఈ ఊరికి లగ్న సమయాలు అందుబాటులో లేవు.',
    city: (c) => `${c} కోసం.`,
  },
  match: 'వివాహ పొంతనకు ఇద్దరి జన్మ వివరాలు కావాలి. రెండు జాతకాలు పోల్చడానికి వివాహ పొంతన పేజీ తెరవండి (అష్టకూటాలు, కుజ దోషం మొదలైనవి).',
};

const hi: AskDict = {
  title: 'ग्रहवाणी से पूछें',
  lead: 'अपने घर की दिशा, नक्षत्र और राशि, आज का दिन, पंचांग या लग्न के बारे में पूछें। हर उत्तर दिखाता है कि वह कैसे निकाला गया।',
  cityLabel: 'आपका शहर (आज के समय के लिए)',
  placeholder: 'प्रश्न लिखें, जैसे: मेरे घर का मुख किस दिशा में शुभ है?',
  askButton: 'पूछें',
  tryThese: 'एक प्रश्न चुनें',
  questions: {
    house_facing: 'मेरे घर का मुख किस दिशा में शुभ है?',
    my_basics: 'मेरा नक्षत्र, राशि, लग्न और दशा क्या है?',
    day_for_me: 'क्या आज का दिन मेरे लिए अच्छा है?',
    panchang_today: 'आज का पंचांग क्या है?',
    lagnam_now: 'अभी कौन सा लग्न चल रहा है?',
    match: 'क्या दो कुंडलियाँ मिलती हैं?',
    good_vehicle: 'वाहन खरीदने का शुभ दिन कब है?',
    good_house: 'गृह प्रवेश या घर बदलने के शुभ दिन?',
    good_business: 'व्यापार या नया काम कब शुरू करूँ?',
    good_child: 'अन्नप्राशन या अक्षराभ्यास के शुभ दिन?',
  },
  forWhom: (n) => `${n} के लिए`,
  forYou: 'आपके लिए',
  pickCity: 'पहले ऊपर अपना शहर चुनें।',
  working: 'कैसे निकाला गया',
  openPage: 'पूरा पेज खोलें',
  thinking: 'गणना हो रही है…',
  needBirth: 'इस प्रश्न के लिए जन्म विवरण चाहिए। एक बार भरें, उत्तर यहीं दिखेगा।',
  unknown: 'इसका उत्तर अभी नहीं दे सकता। अभी ये प्रश्न पूछे जा सकते हैं:',
  never: 'ग्रहवाणी मृत्यु, आयु, बीमारी, दुर्घटना या तलाक की भविष्यवाणी नहीं करता। कृपया कुछ और पूछें।',
  failed: 'क्षमा करें, अभी उत्तर नहीं निकल सका। थोड़ी देर बाद फिर कोशिश करें।',
  offline: 'ग्रहवाणी तक नहीं पहुँच सके। अपना कनेक्शन देखकर फिर कोशिश करें।',
  noAiNote: 'उत्तर सीधे ग्रहवाणी की गणना से, तय शब्दों में आते हैं। इस पेज पर AI का उपयोग नहीं होता।',
  dir: { East: 'पूर्व', South: 'दक्षिण', West: 'पश्चिम', North: 'उत्तर' },
  verdict: { good: 'अच्छा दिन', mixed: 'मिला-जुला दिन', careful: 'सावधानी का दिन' },
  quality: { good: 'शुभ', bad: 'अशुभ', neutral: 'मिला-जुला', weak: 'कमज़ोर' },
  facing: {
    answer: (d) => `आपके लिए ${d} मुखी घर शुभ है।`,
    why: (r, d, g) => `आपकी जन्म राशि ${r} है। प्रचलित नियम के अनुसार ${g} राशियों की दिशा ${d} है।`,
    note: 'यह केवल जन्म कुंडली का नियम है। ज़मीन, माप और बनावट वास्तु विशेषज्ञ देखते हैं।',
  },
  basics: {
    star: (n, p) => `जन्म नक्षत्र: ${n}, ${p} चरण`,
    rasi: (r) => `जन्म राशि (चंद्र राशि): ${r}`,
    lagna: (r) => `लग्न: ${r}`,
    dasa: (m, a, u) => `चल रही: ${m} महादशा, ${a} अंतर्दशा, ${u} तक`,
  },
  day: {
    verdict: (v) => `आज आपके लिए ${v} है।`,
    tara: (n, q) => `ताराबल: ${n} तारा, ${q}`,
    chandra: (h, q) => `चंद्रबल: आपकी राशि से ${h}वें भाव में चंद्रमा, ${q}`,
    chandrashtamam: 'आज चंद्राष्टम है: बड़े काम किसी और दिन शुरू करें।',
    avoid: (r, y) => `राहु काल ${r} और यमगंड ${y} से बचें।`,
  },
  panch: {
    head: (v, d, c) => `${v}, ${d} · ${c}`,
    tithi: (t, u) => `तिथि: ${t} ${u} तक`,
    star: (n, u) => `नक्षत्र: ${n} ${u} तक`,
    yoga: (y, u) => `योग: ${y} ${u} तक`,
    sun: (r, s) => `सूर्योदय ${r} · सूर्यास्त ${s}`,
    rahu: (s) => `राहु काल: ${s}`,
    yama: (s) => `यमगंड: ${s}`,
    abhijit: (s) => `अभिजित मुहूर्त: ${s}`,
  },
  lagnam: {
    now: (l, u) => `अभी ${l} लग्न चल रहा है, ${u} तक।`,
    next: (l, f) => `अगला: ${f} से ${l}।`,
    none: 'इस शहर के लिए लग्न समय उपलब्ध नहीं हैं।',
    city: (c) => `${c} के लिए।`,
  },
  match: 'कुंडली मिलान के लिए दोनों के जन्म विवरण चाहिए। दो कुंडलियाँ मिलाने के लिए विवाह मिलान पेज खोलें (अष्टकूट, मंगल दोष आदि)।',
};

const kn: AskDict = {
  title: 'ಗ್ರಹವಾಣಿಯನ್ನು ಕೇಳಿ',
  lead: 'ನಿಮ್ಮ ಮನೆಯ ಮುಖ, ನಕ್ಷತ್ರ ಮತ್ತು ರಾಶಿ, ಇಂದಿನ ದಿನ, ಪಂಚಾಂಗ ಅಥವಾ ಲಗ್ನದ ಬಗ್ಗೆ ಕೇಳಿ. ಪ್ರತಿ ಉತ್ತರ ಹೇಗೆ ಲೆಕ್ಕಿಸಲಾಯಿತು ಎಂದು ತೋರಿಸುತ್ತದೆ.',
  cityLabel: 'ನಿಮ್ಮ ಊರು (ಇಂದಿನ ಸಮಯಗಳಿಗಾಗಿ)',
  placeholder: 'ಪ್ರಶ್ನೆ ಬರೆಯಿರಿ, ಉದಾ: ನನ್ನ ಮನೆಗೆ ಯಾವ ಮುಖ ಒಳ್ಳೆಯದು?',
  askButton: 'ಕೇಳಿ',
  tryThese: 'ಒಂದು ಪ್ರಶ್ನೆ ಒತ್ತಿ',
  questions: {
    house_facing: 'ನನ್ನ ಮನೆಗೆ ಯಾವ ಮುಖ ಒಳ್ಳೆಯದು?',
    my_basics: 'ನನ್ನ ನಕ್ಷತ್ರ, ರಾಶಿ, ಲಗ್ನ ಮತ್ತು ದಶೆ ಯಾವುದು?',
    day_for_me: 'ಇಂದು ನನಗೆ ಒಳ್ಳೆಯ ದಿನವೇ?',
    panchang_today: 'ಇಂದಿನ ಪಂಚಾಂಗ ಏನು?',
    lagnam_now: 'ಈಗ ಯಾವ ಲಗ್ನ ನಡೆಯುತ್ತಿದೆ?',
    match: 'ಎರಡು ಜಾತಕಗಳು ಹೊಂದುತ್ತವೆಯೇ?',
    good_vehicle: 'ವಾಹನ ಖರೀದಿಗೆ ಶುಭ ದಿನ ಯಾವಾಗ?',
    good_house: 'ಗೃಹಪ್ರವೇಶ / ಮನೆ ಬದಲಾವಣೆಗೆ ಶುಭ ದಿನಗಳು?',
    good_business: 'ವ್ಯಾಪಾರ / ಹೊಸ ಕೆಲಸ ಯಾವಾಗ ಆರಂಭಿಸಬೇಕು?',
    good_child: 'ಅನ್ನಪ್ರಾಶನ / ಅಕ್ಷರಾಭ್ಯಾಸಕ್ಕೆ ಶುಭ ದಿನಗಳು?',
  },
  forWhom: (n) => `${n} ಅವರಿಗಾಗಿ`,
  forYou: 'ನಿಮಗಾಗಿ',
  pickCity: 'ಮೊದಲು ಮೇಲೆ ನಿಮ್ಮ ಊರು ಆರಿಸಿ.',
  working: 'ಹೇಗೆ ಲೆಕ್ಕಿಸಲಾಯಿತು',
  openPage: 'ಪೂರ್ಣ ಪುಟ ತೆರೆಯಿರಿ',
  thinking: 'ಲೆಕ್ಕ ಹಾಕುತ್ತಿದ್ದೇವೆ…',
  needBirth: 'ಈ ಪ್ರಶ್ನೆಗೆ ಜನ್ಮ ವಿವರಗಳು ಬೇಕು. ಒಮ್ಮೆ ತುಂಬಿ, ಉತ್ತರ ಇಲ್ಲೇ ಬರುತ್ತದೆ.',
  unknown: 'ಇದಕ್ಕೆ ಇನ್ನೂ ಉತ್ತರ ನೀಡಲಾಗದು. ಈಗ ಈ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಬಹುದು:',
  never: 'ಗ್ರಹವಾಣಿ ಸಾವು, ಆಯುಷ್ಯ, ರೋಗ, ಅಪಘಾತ ಅಥವಾ ವಿಚ್ಛೇದನದ ಬಗ್ಗೆ ಹೇಳುವುದಿಲ್ಲ. ದಯವಿಟ್ಟು ಬೇರೆ ವಿಷಯ ಕೇಳಿ.',
  failed: 'ಕ್ಷಮಿಸಿ, ಈಗ ಉತ್ತರ ಲೆಕ್ಕಿಸಲಾಗಲಿಲ್ಲ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  offline: 'ಗ್ರಹವಾಣಿಯನ್ನು ತಲುಪಲಾಗಲಿಲ್ಲ. ನಿಮ್ಮ ಸಂಪರ್ಕ ನೋಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  noAiNote: 'ಉತ್ತರಗಳು ನೇರವಾಗಿ ಗ್ರಹವಾಣಿ ಲೆಕ್ಕಾಚಾರದಿಂದ, ನಿಗದಿತ ಪದಗಳಲ್ಲಿ ಬರುತ್ತವೆ. ಈ ಪುಟದಲ್ಲಿ AI ಬಳಸಿಲ್ಲ.',
  dir: { East: 'ಪೂರ್ವ', South: 'ದಕ್ಷಿಣ', West: 'ಪಶ್ಚಿಮ', North: 'ಉತ್ತರ' },
  verdict: { good: 'ಒಳ್ಳೆಯ ದಿನ', mixed: 'ಮಿಶ್ರ ದಿನ', careful: 'ಎಚ್ಚರಿಕೆಯ ದಿನ' },
  quality: { good: 'ಶುಭ', bad: 'ಅಶುಭ', neutral: 'ಮಿಶ್ರ', weak: 'ದುರ್ಬಲ' },
  facing: {
    answer: (d) => `ನಿಮಗೆ ${d} ಮುಖದ ಮನೆ ಅನುಕೂಲ.`,
    why: (r, d, g) => `ನಿಮ್ಮ ಜನ್ಮ ರಾಶಿ ${r}. ಸಾಮಾನ್ಯ ನಿಯಮದಂತೆ ${g} ರಾಶಿಗಳಿಗೆ ${d} ದಿಕ್ಕು.`,
    note: 'ಇದು ಜಾತಕದ ನಿಯಮ ಮಾತ್ರ. ನಿವೇಶನ, ಅಳತೆ ಮತ್ತು ವಿನ್ಯಾಸವನ್ನು ವಾಸ್ತು ತಜ್ಞರು ನೋಡುತ್ತಾರೆ.',
  },
  basics: {
    star: (n, p) => `ಜನ್ಮ ನಕ್ಷತ್ರ: ${n}, ${p}ನೇ ಪಾದ`,
    rasi: (r) => `ಜನ್ಮ ರಾಶಿ (ಚಂದ್ರ ರಾಶಿ): ${r}`,
    lagna: (r) => `ಲಗ್ನ: ${r}`,
    dasa: (m, a, u) => `ನಡೆಯುತ್ತಿರುವುದು: ${m} ಮಹಾದಶೆ, ${a} ಭುಕ್ತಿ, ${u} ವರೆಗೆ`,
  },
  day: {
    verdict: (v) => `ಇಂದು ನಿಮಗೆ ${v}.`,
    tara: (n, q) => `ತಾರಾಬಲ: ${n} ತಾರೆ, ${q}`,
    chandra: (h, q) => `ಚಂದ್ರಬಲ: ನಿಮ್ಮ ರಾಶಿಯಿಂದ ${h}ನೇ ಮನೆಯಲ್ಲಿ ಚಂದ್ರ, ${q}`,
    chandrashtamam: 'ಇಂದು ಚಂದ್ರಾಷ್ಟಮ: ದೊಡ್ಡ ಕೆಲಸಗಳ ಆರಂಭ ಬೇರೆ ದಿನಕ್ಕೆ ಇಡಿ.',
    avoid: (r, y) => `ರಾಹು ಕಾಲ ${r} ಮತ್ತು ಯಮಗಂಡ ${y} ತಪ್ಪಿಸಿ.`,
  },
  panch: {
    head: (v, d, c) => `${v}, ${d} · ${c}`,
    tithi: (t, u) => `ತಿಥಿ: ${t} ${u} ವರೆಗೆ`,
    star: (n, u) => `ನಕ್ಷತ್ರ: ${n} ${u} ವರೆಗೆ`,
    yoga: (y, u) => `ಯೋಗ: ${y} ${u} ವರೆಗೆ`,
    sun: (r, s) => `ಸೂರ್ಯೋದಯ ${r} · ಸೂರ್ಯಾಸ್ತ ${s}`,
    rahu: (s) => `ರಾಹು ಕಾಲ: ${s}`,
    yama: (s) => `ಯಮಗಂಡ: ${s}`,
    abhijit: (s) => `ಅಭಿಜಿತ್ ಮುಹೂರ್ತ: ${s}`,
  },
  lagnam: {
    now: (l, u) => `ಈಗ ${l} ಲಗ್ನ ನಡೆಯುತ್ತಿದೆ, ${u} ವರೆಗೆ.`,
    next: (l, f) => `ಮುಂದೆ: ${f} ರಿಂದ ${l}.`,
    none: 'ಈ ಊರಿಗೆ ಲಗ್ನ ಸಮಯಗಳು ಲಭ್ಯವಿಲ್ಲ.',
    city: (c) => `${c} ಗಾಗಿ.`,
  },
  match: 'ಜಾತಕ ಹೊಂದಾಣಿಕೆಗೆ ಇಬ್ಬರ ಜನ್ಮ ವಿವರಗಳು ಬೇಕು. ಎರಡು ಜಾತಕಗಳನ್ನು ಹೋಲಿಸಲು ವಿವಾಹ ಹೊಂದಾಣಿಕೆ ಪುಟ ತೆರೆಯಿರಿ (ಅಷ್ಟಕೂಟ, ಕುಜ ದೋಷ ಇತ್ಯಾದಿ).',
};

const ta: AskDict = {
  title: 'கிரகவாணியிடம் கேளுங்கள்',
  lead: 'உங்கள் வீட்டின் திசை, நட்சத்திரம், ராசி, இன்றைய நாள், பஞ்சாங்கம் அல்லது லக்னம் பற்றிக் கேளுங்கள். ஒவ்வொரு பதிலும் எப்படிக் கணக்கிடப்பட்டது என்று காட்டும்.',
  cityLabel: 'உங்கள் ஊர் (இன்றைய நேரங்களுக்கு)',
  placeholder: 'கேள்வி எழுதுங்கள், எ.கா: என் வீட்டுக்கு எந்தத் திசை நல்லது?',
  askButton: 'கேள்',
  tryThese: 'ஒரு கேள்வியைத் தொடவும்',
  questions: {
    house_facing: 'என் வீட்டுக்கு எந்தத் திசை வாசல் நல்லது?',
    my_basics: 'என் நட்சத்திரம், ராசி, லக்னம், தசை என்ன?',
    day_for_me: 'இன்று எனக்கு நல்ல நாளா?',
    panchang_today: 'இன்றைய பஞ்சாங்கம் என்ன?',
    lagnam_now: 'இப்போது எந்த லக்னம் நடக்கிறது?',
    match: 'இரண்டு ஜாதகங்கள் பொருந்துமா?',
    good_vehicle: 'வாகனம் வாங்க நல்ல நாள் எப்போது?',
    good_house: 'கிரகப்பிரவேசம் / வீடு மாற நல்ல நாட்கள்?',
    good_business: 'வியாபாரம் / புதிய வேலை எப்போது தொடங்கலாம்?',
    good_child: 'அன்னப்பிராசனம் / அட்சராப்பியாசத்துக்கு நல்ல நாட்கள்?',
  },
  forWhom: (n) => `${n} க்காக`,
  forYou: 'உங்களுக்காக',
  pickCity: 'முதலில் மேலே உங்கள் ஊரைத் தேர்ந்தெடுக்கவும்.',
  working: 'எப்படிக் கணக்கிட்டோம்',
  openPage: 'முழுப் பக்கத்தைத் திற',
  thinking: 'கணக்கிடுகிறோம்…',
  needBirth: 'இந்தக் கேள்விக்கு பிறப்பு விவரங்கள் தேவை. ஒருமுறை நிரப்புங்கள், பதில் இங்கேயே வரும்.',
  unknown: 'இதற்கு இன்னும் பதில் தர இயலாது. இப்போது இவற்றைக் கேட்கலாம்:',
  never: 'கிரகவாணி மரணம், ஆயுள், நோய், விபத்து அல்லது விவாகரத்து பற்றிக் கணிப்பதில்லை. வேறு ஏதாவது கேளுங்கள்.',
  failed: 'மன்னிக்கவும், இப்போது பதிலைக் கணக்கிட முடியவில்லை. சிறிது நேரம் கழித்து மீண்டும் முயலவும்.',
  offline: 'கிரகவாணியை அடைய முடியவில்லை. இணைப்பைச் சரிபார்த்து மீண்டும் முயலவும்.',
  noAiNote: 'பதில்கள் நேரடியாக கிரகவாணி கணக்கீட்டிலிருந்து, நிலையான சொற்களில் வருகின்றன. இந்தப் பக்கத்தில் AI பயன்படுத்தப்படவில்லை.',
  dir: { East: 'கிழக்கு', South: 'தெற்கு', West: 'மேற்கு', North: 'வடக்கு' },
  verdict: { good: 'நல்ல நாள்', mixed: 'கலவையான நாள்', careful: 'கவனமாக இருக்க வேண்டிய நாள்' },
  quality: { good: 'நல்லது', bad: 'சாதகமில்லை', neutral: 'கலவை', weak: 'பலவீனம்' },
  facing: {
    answer: (d) => `உங்களுக்கு ${d} வாசல் வீடு சாதகம்.`,
    why: (r, d, g) => `உங்கள் ஜென்ம ராசி ${r}. பொதுவான விதிப்படி ${g} ராசிகளுக்கு ${d} திசை.`,
    note: 'இது ஜாதக விதி மட்டுமே. மனை, அளவுகள், அமைப்பை வாஸ்து நிபுணர் பார்ப்பார்.',
  },
  basics: {
    star: (n, p) => `ஜென்ம நட்சத்திரம்: ${n}, ${p}ஆம் பாதம்`,
    rasi: (r) => `ஜென்ம ராசி (சந்திர ராசி): ${r}`,
    lagna: (r) => `லக்னம்: ${r}`,
    dasa: (m, a, u) => `நடப்பது: ${m} மகா தசை, ${a} புக்தி, ${u} வரை`,
  },
  day: {
    verdict: (v) => `இன்று உங்களுக்கு ${v}.`,
    tara: (n, q) => `தாராபலம்: ${n} தாரை, ${q}`,
    chandra: (h, q) => `சந்திரபலம்: உங்கள் ராசியிலிருந்து ${h}ஆம் இடத்தில் சந்திரன், ${q}`,
    chandrashtamam: 'இன்று சந்திராஷ்டமம்: பெரிய தொடக்கங்களை வேறு நாளுக்கு வையுங்கள்.',
    avoid: (r, y) => `ராகு காலம் ${r}, எமகண்டம் ${y} தவிர்க்கவும்.`,
  },
  panch: {
    head: (v, d, c) => `${v}, ${d} · ${c}`,
    tithi: (t, u) => `திதி: ${t} ${u} வரை`,
    star: (n, u) => `நட்சத்திரம்: ${n} ${u} வரை`,
    yoga: (y, u) => `யோகம்: ${y} ${u} வரை`,
    sun: (r, s) => `சூரிய உதயம் ${r} · அஸ்தமனம் ${s}`,
    rahu: (s) => `ராகு காலம்: ${s}`,
    yama: (s) => `எமகண்டம்: ${s}`,
    abhijit: (s) => `அபிஜித் முகூர்த்தம்: ${s}`,
  },
  lagnam: {
    now: (l, u) => `இப்போது ${l} லக்னம் நடக்கிறது, ${u} வரை.`,
    next: (l, f) => `அடுத்து: ${f} முதல் ${l}.`,
    none: 'இந்த ஊருக்கு லக்ன நேரங்கள் இல்லை.',
    city: (c) => `${c} க்காக.`,
  },
  match: 'ஜாதகப் பொருத்தத்துக்கு இருவரின் பிறப்பு விவரங்களும் தேவை. இரண்டு ஜாதகங்களை ஒப்பிட திருமணப் பொருத்தம் பக்கத்தைத் திறக்கவும் (அஷ்டகூடம், செவ்வாய் தோஷம் முதலியன).',
};

export const ASK: Record<Locale, AskDict> = { en, hi, te, kn, ta };
