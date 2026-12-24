/**
 * Text of the Contact page in the five site languages.
 * Written from standard usage; a native reader should check each language.
 */
import type { Locale } from './index';

export const TOPICS = ['question', 'wrong', 'account', 'suggestion', 'other'] as const;
export type Topic = (typeof TOPICS)[number];

type ContactDict = {
  link: string;
  title: string;
  lead: string;
  name: string;
  optional: string;
  email: string;
  emailHint: string;
  topic: string;
  topics: Record<Topic, string>;
  message: string;
  messageHint: string;
  privacy: string;
  send: string;
  sending: string;
  sent: string;
  sendAnother: string;
  closed: string;
  failed: string;
  tooShort: string;
  badEmail: string;
  slow: string;
  before: string;
  beforeItems: string[];
};

const en: ContactDict = {
  link: 'Contact',
  title: 'Contact us',
  lead: 'Questions, a calculation that looks wrong, account help or ideas: write to us and we will reply by email.',
  name: 'Your name',
  optional: '(optional)',
  email: 'Your email',
  emailHint: 'We use it only to reply to you.',
  topic: 'About',
  topics: {
    question: 'A question about a reading',
    wrong: 'A time or value looks wrong',
    account: 'Help with my account',
    suggestion: 'A suggestion',
    other: 'Something else',
  },
  message: 'Message',
  messageHint: 'If a value looks wrong, tell us the page, the date and the city. Please do not include anyone’s birth details unless we need them to check a calculation.',
  privacy: 'Only the Astromihira team reads your message. If it is kept on this site, it is encrypted and removed after about six months.',
  send: 'Send message',
  sending: 'Sending…',
  sent: 'Thank you. Your message has been sent; we will reply by email.',
  sendAnother: 'Send another message',
  closed: 'The contact form is not open yet on this test site. Please try again later.',
  failed: 'The message could not be sent just now. Please try again in a while.',
  tooShort: 'Please write a little more (at least 10 characters).',
  badEmail: 'Please enter a valid email address so we can reply.',
  slow: 'Too many messages for now. Please try again in a while.',
  before: 'Before you write',
  beforeItems: [
    'Times are for the city you choose, from sunrise to the next sunrise.',
    'Sunrise is the upper edge of the Sun with refraction, so printed panchangams can differ by a few minutes.',
    'Readings show chart indications only. For important decisions, consult your purohit or a qualified astrologer.',
  ],
};

const te: ContactDict = {
  link: 'సంప్రదించండి',
  title: 'మమ్మల్ని సంప్రదించండి',
  lead: 'ప్రశ్నలు, తప్పుగా కనిపించే లెక్క, ఖాతా సహాయం లేదా సూచనలు: మాకు రాయండి, ఇమెయిల్ ద్వారా జవాబిస్తాం.',
  name: 'మీ పేరు',
  optional: '(ఐచ్ఛికం)',
  email: 'మీ ఇమెయిల్',
  emailHint: 'మీకు జవాబివ్వడానికి మాత్రమే వాడతాం.',
  topic: 'విషయం',
  topics: {
    question: 'ఒక ఫలితం గురించి ప్రశ్న',
    wrong: 'ఒక సమయం లేదా విలువ తప్పుగా ఉంది',
    account: 'నా ఖాతాకు సహాయం',
    suggestion: 'ఒక సూచన',
    other: 'ఇంకేదైనా',
  },
  message: 'సందేశం',
  messageHint: 'ఏదైనా విలువ తప్పుగా ఉంటే, పేజీ, తేదీ, ఊరు చెప్పండి. లెక్క తనిఖీకి అవసరమైతే తప్ప ఎవరి జనన వివరాలూ రాయకండి.',
  privacy: 'మీ సందేశాన్ని ఆస్ట్రోమిహిర బృందం మాత్రమే చదువుతుంది. ఈ సైట్‌లో ఉంచితే, ఎన్‌క్రిప్ట్ చేసి సుమారు ఆరు నెలల తర్వాత తొలగిస్తాం.',
  send: 'సందేశం పంపండి',
  sending: 'పంపుతోంది…',
  sent: 'ధన్యవాదాలు. మీ సందేశం పంపబడింది; ఇమెయిల్ ద్వారా జవాబిస్తాం.',
  sendAnother: 'మరో సందేశం పంపండి',
  closed: 'ఈ పరీక్షా సైట్‌లో సంప్రదింపు ఫారం ఇంకా తెరవలేదు. తర్వాత ప్రయత్నించండి.',
  failed: 'ఇప్పుడు సందేశం పంపలేకపోయాం. కాసేపటి తర్వాత మళ్ళీ ప్రయత్నించండి.',
  tooShort: 'దయచేసి కొంచెం ఎక్కువ రాయండి (కనీసం 10 అక్షరాలు).',
  badEmail: 'జవాబివ్వడానికి సరైన ఇమెయిల్ చిరునామా ఇవ్వండి.',
  slow: 'ఇప్పటికి చాలా సందేశాలు వచ్చాయి. కాసేపటి తర్వాత ప్రయత్నించండి.',
  before: 'రాసే ముందు',
  beforeItems: [
    'సమయాలు మీరు ఎంచుకున్న ఊరికి, సూర్యోదయం నుండి మరుసటి సూర్యోదయం వరకు.',
    'సూర్యోదయం సూర్యుని పై అంచు, వక్రీభవనంతో; కాబట్టి ముద్రిత పంచాంగాలతో కొన్ని నిమిషాలు తేడా ఉండవచ్చు.',
    'ఫలితాలు జాతక సూచనలు మాత్రమే. ముఖ్య నిర్ణయాలకు మీ పురోహితుడిని లేదా అర్హ జ్యోతిష్కుడిని సంప్రదించండి.',
  ],
};

const hi: ContactDict = {
  link: 'संपर्क',
  title: 'हमसे संपर्क करें',
  lead: 'प्रश्न, कोई गणना जो गलत लगे, खाते में मदद या सुझाव: हमें लिखें, हम ईमेल से उत्तर देंगे।',
  name: 'आपका नाम',
  optional: '(वैकल्पिक)',
  email: 'आपका ईमेल',
  emailHint: 'केवल आपको उत्तर देने के लिए।',
  topic: 'विषय',
  topics: {
    question: 'किसी फल के बारे में प्रश्न',
    wrong: 'कोई समय या मान गलत लगता है',
    account: 'मेरे खाते में मदद',
    suggestion: 'एक सुझाव',
    other: 'कुछ और',
  },
  message: 'संदेश',
  messageHint: 'यदि कोई मान गलत लगे, तो पेज, तारीख और शहर बताएँ। जब तक गणना जाँचने के लिए ज़रूरी न हो, किसी का जन्म विवरण न लिखें।',
  privacy: 'आपका संदेश केवल एस्ट्रोमिहिर टीम पढ़ती है। इस साइट पर रखा जाए तो वह एन्क्रिप्ट रहता है और लगभग छह महीने बाद हटा दिया जाता है।',
  send: 'संदेश भेजें',
  sending: 'भेजा जा रहा है…',
  sent: 'धन्यवाद। आपका संदेश भेज दिया गया है; हम ईमेल से उत्तर देंगे।',
  sendAnother: 'एक और संदेश भेजें',
  closed: 'इस परीक्षण साइट पर संपर्क फ़ॉर्म अभी खुला नहीं है। कृपया बाद में प्रयास करें।',
  failed: 'संदेश अभी नहीं भेजा जा सका। थोड़ी देर बाद फिर प्रयास करें।',
  tooShort: 'कृपया थोड़ा और लिखें (कम से कम 10 अक्षर)।',
  badEmail: 'उत्तर के लिए सही ईमेल पता दें।',
  slow: 'अभी बहुत संदेश आ चुके हैं। थोड़ी देर बाद प्रयास करें।',
  before: 'लिखने से पहले',
  beforeItems: [
    'समय आपके चुने शहर के लिए हैं, सूर्योदय से अगले सूर्योदय तक।',
    'सूर्योदय सूर्य का ऊपरी किनारा है, अपवर्तन सहित; इसलिए छपे पंचांगों से कुछ मिनट का अंतर हो सकता है।',
    'फल केवल कुंडली के संकेत हैं। महत्वपूर्ण निर्णयों के लिए अपने पुरोहित या योग्य ज्योतिषी से सलाह लें।',
  ],
};

const kn: ContactDict = {
  link: 'ಸಂಪರ್ಕ',
  title: 'ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ',
  lead: 'ಪ್ರಶ್ನೆಗಳು, ತಪ್ಪಾಗಿ ಕಾಣುವ ಲೆಕ್ಕ, ಖಾತೆ ಸಹಾಯ ಅಥವಾ ಸಲಹೆಗಳು: ನಮಗೆ ಬರೆಯಿರಿ, ಇಮೇಲ್ ಮೂಲಕ ಉತ್ತರಿಸುತ್ತೇವೆ.',
  name: 'ನಿಮ್ಮ ಹೆಸರು',
  optional: '(ಐಚ್ಛಿಕ)',
  email: 'ನಿಮ್ಮ ಇಮೇಲ್',
  emailHint: 'ನಿಮಗೆ ಉತ್ತರಿಸಲು ಮಾತ್ರ ಬಳಸುತ್ತೇವೆ.',
  topic: 'ವಿಷಯ',
  topics: {
    question: 'ಒಂದು ಫಲದ ಬಗ್ಗೆ ಪ್ರಶ್ನೆ',
    wrong: 'ಒಂದು ಸಮಯ ಅಥವಾ ಮೌಲ್ಯ ತಪ್ಪಾಗಿದೆ',
    account: 'ನನ್ನ ಖಾತೆಗೆ ಸಹಾಯ',
    suggestion: 'ಒಂದು ಸಲಹೆ',
    other: 'ಬೇರೆ ಏನಾದರೂ',
  },
  message: 'ಸಂದೇಶ',
  messageHint: 'ಯಾವುದಾದರೂ ಮೌಲ್ಯ ತಪ್ಪಾಗಿದ್ದರೆ, ಪುಟ, ದಿನಾಂಕ ಮತ್ತು ಊರು ತಿಳಿಸಿ. ಲೆಕ್ಕ ಪರಿಶೀಲನೆಗೆ ಅಗತ್ಯವಿಲ್ಲದಿದ್ದರೆ ಯಾರ ಜನ್ಮ ವಿವರಗಳನ್ನೂ ಬರೆಯಬೇಡಿ.',
  privacy: 'ನಿಮ್ಮ ಸಂದೇಶವನ್ನು ಆಸ್ಟ್ರೋಮಿಹಿರ ತಂಡ ಮಾತ್ರ ಓದುತ್ತದೆ. ಈ ಸೈಟ್‌ನಲ್ಲಿ ಇಟ್ಟರೆ, ಎನ್‌ಕ್ರಿಪ್ಟ್ ಮಾಡಿ ಸುಮಾರು ಆರು ತಿಂಗಳ ನಂತರ ಅಳಿಸುತ್ತೇವೆ.',
  send: 'ಸಂದೇಶ ಕಳುಹಿಸಿ',
  sending: 'ಕಳುಹಿಸುತ್ತಿದೆ…',
  sent: 'ಧನ್ಯವಾದ. ನಿಮ್ಮ ಸಂದೇಶ ಕಳುಹಿಸಲಾಗಿದೆ; ಇಮೇಲ್ ಮೂಲಕ ಉತ್ತರಿಸುತ್ತೇವೆ.',
  sendAnother: 'ಇನ್ನೊಂದು ಸಂದೇಶ ಕಳುಹಿಸಿ',
  closed: 'ಈ ಪರೀಕ್ಷಾ ಸೈಟ್‌ನಲ್ಲಿ ಸಂಪರ್ಕ ಫಾರ್ಮ್ ಇನ್ನೂ ತೆರೆದಿಲ್ಲ. ನಂತರ ಪ್ರಯತ್ನಿಸಿ.',
  failed: 'ಈಗ ಸಂದೇಶ ಕಳುಹಿಸಲಾಗಲಿಲ್ಲ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  tooShort: 'ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಹೆಚ್ಚು ಬರೆಯಿರಿ (ಕನಿಷ್ಠ 10 ಅಕ್ಷರಗಳು).',
  badEmail: 'ಉತ್ತರಿಸಲು ಸರಿಯಾದ ಇಮೇಲ್ ವಿಳಾಸ ನೀಡಿ.',
  slow: 'ಈಗ ಹಲವು ಸಂದೇಶಗಳು ಬಂದಿವೆ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಪ್ರಯತ್ನಿಸಿ.',
  before: 'ಬರೆಯುವ ಮೊದಲು',
  beforeItems: [
    'ಸಮಯಗಳು ನೀವು ಆರಿಸಿದ ಊರಿಗೆ, ಸೂರ್ಯೋದಯದಿಂದ ಮರುದಿನದ ಸೂರ್ಯೋದಯದವರೆಗೆ.',
    'ಸೂರ್ಯೋದಯ ಸೂರ್ಯನ ಮೇಲಿನ ಅಂಚು, ವಕ್ರೀಭವನ ಸಹಿತ; ಆದ್ದರಿಂದ ಮುದ್ರಿತ ಪಂಚಾಂಗಗಳೊಂದಿಗೆ ಕೆಲವು ನಿಮಿಷ ವ್ಯತ್ಯಾಸ ಇರಬಹುದು.',
    'ಫಲಗಳು ಜಾತಕದ ಸೂಚನೆಗಳು ಮಾತ್ರ. ಮುಖ್ಯ ನಿರ್ಧಾರಗಳಿಗೆ ನಿಮ್ಮ ಪುರೋಹಿತರನ್ನು ಅಥವಾ ಅರ್ಹ ಜ್ಯೋತಿಷಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.',
  ],
};

const ta: ContactDict = {
  link: 'தொடர்பு',
  title: 'எங்களைத் தொடர்புகொள்ளுங்கள்',
  lead: 'கேள்விகள், தவறாகத் தோன்றும் கணக்கு, கணக்கு உதவி அல்லது யோசனைகள்: எங்களுக்கு எழுதுங்கள், மின்னஞ்சலில் பதில் அளிப்போம்.',
  name: 'உங்கள் பெயர்',
  optional: '(விருப்பம்)',
  email: 'உங்கள் மின்னஞ்சல்',
  emailHint: 'உங்களுக்குப் பதில் அளிக்க மட்டுமே பயன்படுத்துவோம்.',
  topic: 'பொருள்',
  topics: {
    question: 'ஒரு பலன் பற்றிய கேள்வி',
    wrong: 'ஒரு நேரம் அல்லது மதிப்பு தவறாகத் தெரிகிறது',
    account: 'என் கணக்குக்கு உதவி',
    suggestion: 'ஒரு யோசனை',
    other: 'வேறு ஏதாவது',
  },
  message: 'செய்தி',
  messageHint: 'ஏதேனும் மதிப்பு தவறாகத் தெரிந்தால், பக்கம், தேதி, ஊர் சொல்லுங்கள். கணக்கைச் சரிபார்க்கத் தேவைப்பட்டால் தவிர யாருடைய பிறப்பு விவரங்களையும் எழுத வேண்டாம்.',
  privacy: 'உங்கள் செய்தியை ஆஸ்ட்ரோமிஹிரா குழு மட்டுமே படிக்கும். இந்தத் தளத்தில் வைக்கப்பட்டால், மறையாக்கம் செய்யப்பட்டு சுமார் ஆறு மாதங்களுக்குப் பிறகு நீக்கப்படும்.',
  send: 'செய்தி அனுப்பு',
  sending: 'அனுப்புகிறது…',
  sent: 'நன்றி. உங்கள் செய்தி அனுப்பப்பட்டது; மின்னஞ்சலில் பதில் அளிப்போம்.',
  sendAnother: 'இன்னொரு செய்தி அனுப்பு',
  closed: 'இந்தச் சோதனைத் தளத்தில் தொடர்பு படிவம் இன்னும் திறக்கப்படவில்லை. பிறகு முயலுங்கள்.',
  failed: 'இப்போது செய்தியை அனுப்ப முடியவில்லை. சிறிது நேரம் கழித்து மீண்டும் முயலுங்கள்.',
  tooShort: 'இன்னும் கொஞ்சம் எழுதுங்கள் (குறைந்தது 10 எழுத்துகள்).',
  badEmail: 'பதில் அளிக்க சரியான மின்னஞ்சல் முகவரியைத் தாருங்கள்.',
  slow: 'இப்போது நிறைய செய்திகள் வந்துள்ளன. சிறிது நேரம் கழித்து முயலுங்கள்.',
  before: 'எழுதும் முன்',
  beforeItems: [
    'நேரங்கள் நீங்கள் தேர்ந்தெடுத்த ஊருக்கு, சூரிய உதயம் முதல் அடுத்த சூரிய உதயம் வரை.',
    'சூரிய உதயம் சூரியனின் மேல் விளிம்பு, ஒளிவிலகலுடன்; எனவே அச்சிட்ட பஞ்சாங்கங்களுடன் சில நிமிட வேறுபாடு இருக்கலாம்.',
    'பலன்கள் ஜாதகக் குறிப்புகள் மட்டுமே. முக்கிய முடிவுகளுக்கு உங்கள் புரோகிதரையோ தகுதியான ஜோதிடரையோ அணுகுங்கள்.',
  ],
};

export const CONTACT: Record<Locale, ContactDict> = { en, te, hi, kn, ta };
