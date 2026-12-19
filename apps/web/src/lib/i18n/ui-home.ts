import type { Locale } from './index';

/** Home page and footer text. Translations are first drafts and need a native reader's check before launch. */
export type HomeDict = {
  headline: string;
  lead: string;
  dial: { heading: string; full: string; waking: string; failed: string; dayOver: string; beforeSunrise: string; label: string };
  readings: string;
  cards: Record<'today' | 'chart' | 'panchangam' | 'goodDays' | 'compatibility' | 'ask', string>;
  chart: { title: string; lead: string; sample: string };
  how: { title: string; steps: { title: string; text: string }[] };
  method: { title: string; lead: string; items: { title: string; text: string }[] };
  privacy: { title: string; points: string[] };
  close: { title: string; text: string };
  footer: { readings: string; account: string; legal: string; contact: string };
};

const en: HomeDict = {
  headline: 'Your Telugu jatakam, explained clearly',
  lead: 'See your birth chart, your dasas and what today holds, worked out by the Andhra Parashari method, with the reason shown for every answer.',
  dial: {
    heading: "Today's panchangam", full: 'See the full panchangam', waking: "Working out today's panchangam…",
    failed: "Today's panchangam could not be loaded here.", dayOver: 'The sun has set', beforeSunrise: 'Before sunrise',
    label: 'The day from sunrise to sunset. Red marks times to avoid, green marks good times.',
  },
  readings: 'What would you like to know?',
  cards: {
    today: 'How the day sits with your birth star, and the hours to avoid.',
    chart: 'Your rasi, navamsa and dasamsa charts, with every planet placed.',
    panchangam: 'Tithi, star, Rahu kalam and good times for any city and date.',
    goodDays: 'The coming days that suit you, with the good hours in each.',
    compatibility: 'All 8 kootas and Kuja dosham for two people, with the score explained.',
    ask: 'Tap a question about your star, your day or your house facing.',
  },
  chart: {
    title: 'What your chart shows',
    lead: 'The chart is drawn the South Indian way: the signs stay fixed and your planets take their places.',
    sample: 'Sample chart, not a real person',
  },
  how: {
    title: 'How it works',
    steps: [
      { title: 'Enter the birth details', text: 'Date, time and place of birth. The time zone is found for you.' },
      { title: 'The chart is calculated', text: 'Planet positions, houses, dasas and yogas are worked out in seconds.' },
      { title: 'Read it with the reasons', text: 'Each result shows the star, sign or rule it came from.' },
    ],
  },
  method: {
    title: 'The method, and where it comes from',
    lead: 'The same details always give the same answer, so you can check it with your own astrologer.',
    items: [
      { title: 'Lahiri ayanamsa', text: 'The Government of India standard, used by the Rashtriya Panchang.' },
      { title: 'Swiss Ephemeris', text: 'The planet positions come from this widely used astronomy library.' },
      { title: 'Whole-sign houses', text: 'Counted from the lagnam, as in the Andhra Parashari tradition.' },
      { title: 'Vimshottari dasa', text: 'Maha, antar and pratyantara periods, with their dates.' },
    ],
  },
  privacy: {
    title: 'Your birth details stay yours',
    points: [
      'Without an account, your details are used only to work out the chart. They are not stored on our server.',
      'Profiles you save are encrypted.',
      'You can download or delete everything at any time.',
    ],
  },
  close: { title: 'Start with your birth chart', text: 'You can see your chart without an account. Create one to save it for yourself and your family.' },
  footer: { readings: 'Readings', account: 'Account', legal: 'Legal', contact: 'Contact' },
};

const te: HomeDict = {
  headline: 'మీ జాతకం, స్పష్టమైన వివరణతో',
  lead: 'మీ జన్మ చక్రం, దశలు, ఈ రోజు ఎలా ఉందో చూడండి. ఆంధ్ర పరాశరి పద్ధతిలో, ప్రతి జవాబుకు కారణంతో సహా.',
  dial: {
    heading: 'నేటి పంచాంగం', full: 'పూర్తి పంచాంగం చూడండి', waking: 'నేటి పంచాంగం లెక్కిస్తున్నాం…',
    failed: 'నేటి పంచాంగం ఇక్కడ చూపలేకపోయాం.', dayOver: 'సూర్యాస్తమయం అయింది', beforeSunrise: 'సూర్యోదయానికి ముందు',
    label: 'సూర్యోదయం నుంచి సూర్యాస్తమయం వరకు. ఎరుపు వర్జించాల్సిన సమయాలు, ఆకుపచ్చ మంచి సమయాలు.',
  },
  readings: 'మీరు ఏమి తెలుసుకోవాలనుకుంటున్నారు?',
  cards: {
    today: 'ఈ రోజు మీ జన్మ నక్షత్రానికి ఎలా ఉందో, వర్జించాల్సిన సమయాలు.',
    chart: 'రాశి, నవాంశ, దశాంశ చక్రాలు, ప్రతి గ్రహ స్థానంతో.',
    panchangam: 'ఏ ఊరికైనా, ఏ తేదీకైనా తిథి, నక్షత్రం, రాహుకాలం, మంచి సమయాలు.',
    goodDays: 'మీకు అనుకూలమైన రాబోయే రోజులు, వాటిలో మంచి సమయాలు.',
    compatibility: 'ఇద్దరికి 8 కూటాలు, కుజ దోషం, పాయింట్ల వివరణతో.',
    ask: 'మీ నక్షత్రం, మీ రోజు, ఇంటి దిక్కు గురించి ప్రశ్న ఎంచుకోండి.',
  },
  chart: {
    title: 'మీ చక్రంలో ఏముంటుంది',
    lead: 'దక్షిణ భారత పద్ధతిలో చక్రం: రాశులు స్థిరంగా ఉంటాయి, మీ గ్రహాలు వాటి స్థానాల్లో కనిపిస్తాయి.',
    sample: 'నమూనా చక్రం, నిజమైన వ్యక్తిది కాదు',
  },
  how: {
    title: 'ఇది ఎలా పనిచేస్తుంది',
    steps: [
      { title: 'జన్మ వివరాలు ఇవ్వండి', text: 'పుట్టిన తేదీ, సమయం, ఊరు. టైమ్ జోన్ మేమే గుర్తిస్తాం.' },
      { title: 'చక్రం లెక్కిస్తాం', text: 'గ్రహ స్థానాలు, భావాలు, దశలు, యోగాలు క్షణాల్లో సిద్ధం.' },
      { title: 'కారణాలతో చదవండి', text: 'ప్రతి ఫలితం ఏ నక్షత్రం, రాశి లేదా నియమం నుంచి వచ్చిందో కనిపిస్తుంది.' },
    ],
  },
  method: {
    title: 'పద్ధతి, దాని ఆధారాలు',
    lead: 'అవే వివరాలకు ఎప్పుడూ అదే జవాబు వస్తుంది. మీ జ్యోతిష్యుడితో సరిచూసుకోవచ్చు.',
    items: [
      { title: 'లాహిరి అయనాంశ', text: 'భారత ప్రభుత్వ ప్రమాణం; రాష్ట్రీయ పంచాంగం వాడేది ఇదే.' },
      { title: 'స్విస్ ఎఫెమెరిస్', text: 'గ్రహ స్థానాలు విస్తృతంగా వాడే ఈ ఖగోళ లైబ్రరీ నుంచి వస్తాయి.' },
      { title: 'రాశి భావాలు', text: 'ఆంధ్ర పరాశరి సంప్రదాయంలో లగ్నం నుంచి లెక్కిస్తాం.' },
      { title: 'వింశోత్తరి దశ', text: 'మహాదశ, అంతర్దశ, ప్రత్యంతర కాలాలు, తేదీలతో.' },
    ],
  },
  privacy: {
    title: 'మీ జన్మ వివరాలు మీవే',
    points: [
      'ఖాతా లేకపోతే, మీ వివరాలు చక్రం లెక్కించడానికి మాత్రమే వాడతాం. మా సర్వర్‌లో నిల్వ చేయం.',
      'మీరు భద్రపరచిన ప్రొఫైల్‌లు ఎన్‌క్రిప్ట్ అవుతాయి.',
      'ఎప్పుడైనా అన్నీ డౌన్‌లోడ్ చేసుకోవచ్చు లేదా తొలగించవచ్చు.',
    ],
  },
  close: { title: 'మీ జన్మ చక్రంతో మొదలుపెట్టండి', text: 'ఖాతా లేకుండానే చక్రం చూడవచ్చు. మీకు, మీ కుటుంబానికి భద్రపరచడానికి ఖాతా తెరవండి.' },
  footer: { readings: 'ఫలితాలు', account: 'ఖాతా', legal: 'నిబంధనలు', contact: 'సంప్రదించండి' },
};

const hi: HomeDict = {
  headline: 'आपकी कुंडली, साफ़ शब्दों में',
  lead: 'अपनी जन्म कुंडली, दशाएँ और आज का दिन देखें। आंध्र पाराशरी पद्धति से, हर उत्तर के कारण के साथ।',
  dial: {
    heading: 'आज का पंचांग', full: 'पूरा पंचांग देखें', waking: 'आज का पंचांग तैयार हो रहा है…',
    failed: 'आज का पंचांग यहाँ नहीं दिख सका।', dayOver: 'सूर्यास्त हो चुका है', beforeSunrise: 'सूर्योदय से पहले',
    label: 'सूर्योदय से सूर्यास्त तक का दिन। लाल रंग वर्जित समय, हरा रंग शुभ समय दिखाता है।',
  },
  readings: 'आप क्या जानना चाहेंगे?',
  cards: {
    today: 'आज का दिन आपके जन्म नक्षत्र के लिए कैसा है, और किन घंटों से बचें।',
    chart: 'राशि, नवांश और दशांश कुंडली, हर ग्रह की स्थिति के साथ।',
    panchangam: 'किसी भी शहर और तारीख़ की तिथि, नक्षत्र, राहु काल और शुभ समय।',
    goodDays: 'आपके अनुकूल आने वाले दिन और उनके शुभ घंटे।',
    compatibility: 'दो लोगों के 8 कूट और मंगल दोष, अंकों की व्याख्या के साथ।',
    ask: 'अपने नक्षत्र, दिन या घर की दिशा के बारे में प्रश्न चुनें।',
  },
  chart: {
    title: 'आपकी कुंडली में क्या दिखता है',
    lead: 'कुंडली दक्षिण भारतीय शैली में बनती है: राशियाँ स्थिर रहती हैं और ग्रह अपने स्थान लेते हैं।',
    sample: 'नमूना कुंडली, किसी वास्तविक व्यक्ति की नहीं',
  },
  how: {
    title: 'यह कैसे काम करता है',
    steps: [
      { title: 'जन्म विवरण भरें', text: 'जन्म की तारीख़, समय और स्थान। समय क्षेत्र हम ख़ुद पहचान लेते हैं।' },
      { title: 'कुंडली की गणना होती है', text: 'ग्रह स्थिति, भाव, दशाएँ और योग कुछ ही क्षणों में तैयार।' },
      { title: 'कारण के साथ पढ़ें', text: 'हर फल के साथ दिखता है कि वह किस नक्षत्र, राशि या नियम से आया।' },
    ],
  },
  method: {
    title: 'पद्धति और उसके आधार',
    lead: 'एक ही विवरण पर हमेशा एक ही उत्तर मिलता है, इसलिए आप इसे अपने ज्योतिषी से जाँच सकते हैं।',
    items: [
      { title: 'लाहिरी अयनांश', text: 'भारत सरकार का मानक, जिसे राष्ट्रीय पंचांग भी अपनाता है।' },
      { title: 'स्विस एफ़ेमेरिस', text: 'ग्रहों की स्थिति इस प्रचलित खगोल लाइब्रेरी से आती है।' },
      { title: 'राशि आधारित भाव', text: 'आंध्र पाराशरी परंपरा के अनुसार लग्न से गिने जाते हैं।' },
      { title: 'विंशोत्तरी दशा', text: 'महादशा, अंतर्दशा और प्रत्यंतर, तिथियों के साथ।' },
    ],
  },
  privacy: {
    title: 'आपका जन्म विवरण आपका ही रहता है',
    points: [
      'बिना खाते के, आपका विवरण केवल कुंडली की गणना में काम आता है। वह हमारे सर्वर पर नहीं रखा जाता।',
      'सहेजी गई प्रोफ़ाइल एन्क्रिप्ट रहती हैं।',
      'आप कभी भी सब कुछ डाउनलोड कर सकते हैं या मिटा सकते हैं।',
    ],
  },
  close: { title: 'अपनी जन्म कुंडली से शुरू करें', text: 'कुंडली बिना खाते के देख सकते हैं। अपने और परिवार के लिए सहेजने हेतु खाता बनाएँ।' },
  footer: { readings: 'फलादेश', account: 'खाता', legal: 'क़ानूनी', contact: 'संपर्क' },
};

const kn: HomeDict = {
  headline: 'ನಿಮ್ಮ ಜಾತಕ, ಸ್ಪಷ್ಟ ವಿವರಣೆಯೊಂದಿಗೆ',
  lead: 'ನಿಮ್ಮ ಜನ್ಮ ಕುಂಡಲಿ, ದಶೆಗಳು ಮತ್ತು ಇಂದಿನ ದಿನವನ್ನು ನೋಡಿ. ಆಂಧ್ರ ಪರಾಶರಿ ಪದ್ಧತಿಯಲ್ಲಿ, ಪ್ರತಿ ಉತ್ತರಕ್ಕೂ ಕಾರಣದೊಂದಿಗೆ.',
  dial: {
    heading: 'ಇಂದಿನ ಪಂಚಾಂಗ', full: 'ಪೂರ್ಣ ಪಂಚಾಂಗ ನೋಡಿ', waking: 'ಇಂದಿನ ಪಂಚಾಂಗ ಲೆಕ್ಕಿಸಲಾಗುತ್ತಿದೆ…',
    failed: 'ಇಂದಿನ ಪಂಚಾಂಗವನ್ನು ಇಲ್ಲಿ ತೋರಿಸಲಾಗಲಿಲ್ಲ.', dayOver: 'ಸೂರ್ಯಾಸ್ತವಾಗಿದೆ', beforeSunrise: 'ಸೂರ್ಯೋದಯಕ್ಕೆ ಮುನ್ನ',
    label: 'ಸೂರ್ಯೋದಯದಿಂದ ಸೂರ್ಯಾಸ್ತದವರೆಗೆ. ಕೆಂಪು ತಪ್ಪಿಸಬೇಕಾದ ಸಮಯ, ಹಸಿರು ಒಳ್ಳೆಯ ಸಮಯ.',
  },
  readings: 'ನೀವು ಏನನ್ನು ತಿಳಿಯಲು ಬಯಸುತ್ತೀರಿ?',
  cards: {
    today: 'ಇಂದು ನಿಮ್ಮ ಜನ್ಮ ನಕ್ಷತ್ರಕ್ಕೆ ಹೇಗಿದೆ, ಮತ್ತು ತಪ್ಪಿಸಬೇಕಾದ ಸಮಯ.',
    chart: 'ರಾಶಿ, ನವಾಂಶ, ದಶಾಂಶ ಕುಂಡಲಿಗಳು, ಪ್ರತಿ ಗ್ರಹದ ಸ್ಥಾನದೊಂದಿಗೆ.',
    panchangam: 'ಯಾವುದೇ ಊರು ಮತ್ತು ದಿನಾಂಕಕ್ಕೆ ತಿಥಿ, ನಕ್ಷತ್ರ, ರಾಹುಕಾಲ, ಒಳ್ಳೆಯ ಸಮಯ.',
    goodDays: 'ನಿಮಗೆ ಹೊಂದುವ ಮುಂದಿನ ದಿನಗಳು ಮತ್ತು ಅವುಗಳ ಒಳ್ಳೆಯ ಸಮಯ.',
    compatibility: 'ಇಬ್ಬರಿಗೆ 8 ಕೂಟಗಳು ಮತ್ತು ಕುಜ ದೋಷ, ಅಂಕಗಳ ವಿವರಣೆಯೊಂದಿಗೆ.',
    ask: 'ನಿಮ್ಮ ನಕ್ಷತ್ರ, ದಿನ ಅಥವಾ ಮನೆಯ ದಿಕ್ಕಿನ ಬಗ್ಗೆ ಪ್ರಶ್ನೆ ಆರಿಸಿ.',
  },
  chart: {
    title: 'ನಿಮ್ಮ ಕುಂಡಲಿಯಲ್ಲಿ ಏನಿರುತ್ತದೆ',
    lead: 'ದಕ್ಷಿಣ ಭಾರತೀಯ ಶೈಲಿಯ ಕುಂಡಲಿ: ರಾಶಿಗಳು ಸ್ಥಿರ, ನಿಮ್ಮ ಗ್ರಹಗಳು ತಮ್ಮ ಸ್ಥಾನಗಳಲ್ಲಿ ಕಾಣುತ್ತವೆ.',
    sample: 'ಮಾದರಿ ಕುಂಡಲಿ, ನಿಜವಾದ ವ್ಯಕ್ತಿಯದ್ದಲ್ಲ',
  },
  how: {
    title: 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
    steps: [
      { title: 'ಜನ್ಮ ವಿವರ ನೀಡಿ', text: 'ಹುಟ್ಟಿದ ದಿನಾಂಕ, ಸಮಯ, ಊರು. ಸಮಯ ವಲಯವನ್ನು ನಾವೇ ಗುರುತಿಸುತ್ತೇವೆ.' },
      { title: 'ಕುಂಡಲಿ ಲೆಕ್ಕವಾಗುತ್ತದೆ', text: 'ಗ್ರಹ ಸ್ಥಾನಗಳು, ಭಾವಗಳು, ದಶೆಗಳು, ಯೋಗಗಳು ಕ್ಷಣಗಳಲ್ಲಿ ಸಿದ್ಧ.' },
      { title: 'ಕಾರಣದೊಂದಿಗೆ ಓದಿ', text: 'ಪ್ರತಿ ಫಲವೂ ಯಾವ ನಕ್ಷತ್ರ, ರಾಶಿ ಅಥವಾ ನಿಯಮದಿಂದ ಬಂತು ಎಂದು ಕಾಣುತ್ತದೆ.' },
    ],
  },
  method: {
    title: 'ಪದ್ಧತಿ ಮತ್ತು ಅದರ ಆಧಾರ',
    lead: 'ಅದೇ ವಿವರಗಳಿಗೆ ಯಾವಾಗಲೂ ಅದೇ ಉತ್ತರ ಬರುತ್ತದೆ. ನಿಮ್ಮ ಜ್ಯೋತಿಷಿಯೊಂದಿಗೆ ಪರಿಶೀಲಿಸಬಹುದು.',
    items: [
      { title: 'ಲಾಹಿರಿ ಅಯನಾಂಶ', text: 'ಭಾರತ ಸರ್ಕಾರದ ಮಾನದಂಡ; ರಾಷ್ಟ್ರೀಯ ಪಂಚಾಂಗ ಬಳಸುವುದು ಇದನ್ನೇ.' },
      { title: 'ಸ್ವಿಸ್ ಎಫೆಮೆರಿಸ್', text: 'ಗ್ರಹ ಸ್ಥಾನಗಳು ವ್ಯಾಪಕವಾಗಿ ಬಳಸುವ ಈ ಖಗೋಳ ಲೈಬ್ರರಿಯಿಂದ ಬರುತ್ತವೆ.' },
      { title: 'ರಾಶಿ ಭಾವಗಳು', text: 'ಆಂಧ್ರ ಪರಾಶರಿ ಸಂಪ್ರದಾಯದಂತೆ ಲಗ್ನದಿಂದ ಎಣಿಕೆ.' },
      { title: 'ವಿಂಶೋತ್ತರಿ ದಶೆ', text: 'ಮಹಾದಶೆ, ಅಂತರ್ದಶೆ, ಪ್ರತ್ಯಂತರ ಅವಧಿಗಳು, ದಿನಾಂಕಗಳೊಂದಿಗೆ.' },
    ],
  },
  privacy: {
    title: 'ನಿಮ್ಮ ಜನ್ಮ ವಿವರಗಳು ನಿಮ್ಮವೇ',
    points: [
      'ಖಾತೆ ಇಲ್ಲದಿದ್ದರೆ, ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಕುಂಡಲಿ ಲೆಕ್ಕಕ್ಕೆ ಮಾತ್ರ ಬಳಸುತ್ತೇವೆ. ನಮ್ಮ ಸರ್ವರ್‌ನಲ್ಲಿ ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ.',
      'ನೀವು ಉಳಿಸಿದ ಪ್ರೊಫೈಲ್‌ಗಳು ಎನ್‌ಕ್ರಿಪ್ಟ್ ಆಗಿರುತ್ತವೆ.',
      'ಯಾವಾಗ ಬೇಕಾದರೂ ಎಲ್ಲವನ್ನೂ ಡೌನ್‌ಲೋಡ್ ಮಾಡಬಹುದು ಅಥವಾ ಅಳಿಸಬಹುದು.',
    ],
  },
  close: { title: 'ನಿಮ್ಮ ಜನ್ಮ ಕುಂಡಲಿಯಿಂದ ಆರಂಭಿಸಿ', text: 'ಖಾತೆ ಇಲ್ಲದೆಯೂ ಕುಂಡಲಿ ನೋಡಬಹುದು. ನಿಮಗೂ ಕುಟುಂಬಕ್ಕೂ ಉಳಿಸಲು ಖಾತೆ ತೆರೆಯಿರಿ.' },
  footer: { readings: 'ಫಲಗಳು', account: 'ಖಾತೆ', legal: 'ಕಾನೂನು', contact: 'ಸಂಪರ್ಕ' },
};

const ta: HomeDict = {
  headline: 'உங்கள் ஜாதகம், தெளிவான விளக்கத்துடன்',
  lead: 'உங்கள் ஜாதகக் கட்டம், தசைகள், இன்றைய நாள் ஆகியவற்றைப் பாருங்கள். ஆந்திர பராசரி முறையில், ஒவ்வொரு பதிலுக்கும் காரணத்துடன்.',
  dial: {
    heading: 'இன்றைய பஞ்சாங்கம்', full: 'முழு பஞ்சாங்கத்தைப் பார்க்க', waking: 'இன்றைய பஞ்சாங்கம் கணிக்கப்படுகிறது…',
    failed: 'இன்றைய பஞ்சாங்கத்தை இங்கே காட்ட முடியவில்லை.', dayOver: 'சூரியன் மறைந்துவிட்டது', beforeSunrise: 'சூரிய உதயத்துக்கு முன்',
    label: 'சூரிய உதயம் முதல் அஸ்தமனம் வரை. சிவப்பு தவிர்க்க வேண்டிய நேரம், பச்சை நல்ல நேரம்.',
  },
  readings: 'நீங்கள் எதை அறிய விரும்புகிறீர்கள்?',
  cards: {
    today: 'இன்று உங்கள் ஜென்ம நட்சத்திரத்துக்கு எப்படி, தவிர்க்க வேண்டிய நேரம் எது.',
    chart: 'ராசி, நவாம்சம், தசாம்சக் கட்டங்கள், ஒவ்வொரு கிரக நிலையுடன்.',
    panchangam: 'எந்த ஊருக்கும் தேதிக்கும் திதி, நட்சத்திரம், ராகு காலம், நல்ல நேரம்.',
    goodDays: 'உங்களுக்கு உகந்த வரும் நாட்களும் அவற்றின் நல்ல நேரமும்.',
    compatibility: 'இருவருக்கு 8 கூடங்கள், செவ்வாய் தோஷம், மதிப்பெண் விளக்கத்துடன்.',
    ask: 'உங்கள் நட்சத்திரம், நாள் அல்லது வீட்டின் திசை பற்றிய கேள்வியைத் தேர்ந்தெடுங்கள்.',
  },
  chart: {
    title: 'உங்கள் கட்டம் காட்டுவது என்ன',
    lead: 'தென்னிந்திய முறைக் கட்டம்: ராசிகள் நிலையானவை, உங்கள் கிரகங்கள் அவற்றின் இடங்களில் அமையும்.',
    sample: 'மாதிரிக் கட்டம், உண்மையான நபருடையது அல்ல',
  },
  how: {
    title: 'இது எப்படி இயங்குகிறது',
    steps: [
      { title: 'பிறப்பு விவரங்களைத் தரவும்', text: 'பிறந்த தேதி, நேரம், ஊர். நேர மண்டலத்தை நாங்களே கண்டறிவோம்.' },
      { title: 'கட்டம் கணிக்கப்படுகிறது', text: 'கிரக நிலைகள், பாவங்கள், தசைகள், யோகங்கள் நொடிகளில் தயார்.' },
      { title: 'காரணத்துடன் படிக்கவும்', text: 'ஒவ்வொரு பலனும் எந்த நட்சத்திரம், ராசி அல்லது விதியிலிருந்து வந்தது என்று தெரியும்.' },
    ],
  },
  method: {
    title: 'முறையும் அதன் ஆதாரமும்',
    lead: 'ஒரே விவரங்களுக்கு எப்போதும் ஒரே பதில் வரும். உங்கள் ஜோதிடரிடம் சரிபார்க்கலாம்.',
    items: [
      { title: 'லாஹிரி அயனாம்சம்', text: 'இந்திய அரசின் தரநிலை; ராஷ்ட்ரிய பஞ்சாங்கம் பயன்படுத்துவது இதுவே.' },
      { title: 'சுவிஸ் எபெமெரிஸ்', text: 'கிரக நிலைகள் பரவலாகப் பயன்படும் இந்த வானியல் நூலகத்திலிருந்து வருகின்றன.' },
      { title: 'முழு ராசி பாவங்கள்', text: 'ஆந்திர பராசரி மரபின்படி லக்னத்திலிருந்து எண்ணப்படும்.' },
      { title: 'விம்சோத்தரி தசை', text: 'மகா தசை, புக்தி, அந்தரம், தேதிகளுடன்.' },
    ],
  },
  privacy: {
    title: 'உங்கள் பிறப்பு விவரங்கள் உங்களுடையவை',
    points: [
      'கணக்கு இல்லாமல், உங்கள் விவரங்கள் கட்டம் கணிக்க மட்டுமே பயன்படும். எங்கள் சேவையகத்தில் சேமிக்கப்படாது.',
      'நீங்கள் சேமிக்கும் சுயவிவரங்கள் குறியாக்கம் செய்யப்படும்.',
      'எப்போது வேண்டுமானாலும் அனைத்தையும் பதிவிறக்கலாம் அல்லது நீக்கலாம்.',
    ],
  },
  close: { title: 'உங்கள் ஜாதகக் கட்டத்துடன் தொடங்குங்கள்', text: 'கணக்கு இல்லாமலே கட்டத்தைப் பார்க்கலாம். உங்களுக்கும் குடும்பத்துக்கும் சேமிக்க கணக்கு தொடங்குங்கள்.' },
  footer: { readings: 'பலன்கள்', account: 'கணக்கு', legal: 'சட்டம்', contact: 'தொடர்பு' },
};

export const HOME: Record<Locale, HomeDict> = { en, hi, te, kn, ta };
