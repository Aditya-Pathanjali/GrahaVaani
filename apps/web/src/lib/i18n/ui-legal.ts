/**
 * Short texts around the Terms and Privacy pages in the five site languages. The full legal text is
 * in English (lib/legal.ts). A native reader should check each language.
 */
import type { Locale } from './index';

type LegalDict = {
  updated: string;
  short: string;
  /** Shown when the page language is not English. */
  fullInEnglish: string;
  privacy: string[];
  terms: string[];
  questions: string;
  /** Under the sign-up tick box; {terms} becomes the link. */
  signup: string;
};

export const LEGAL: Record<Locale, LegalDict> = {
  en: {
    updated: 'Last updated',
    short: 'In short',
    fullInEnglish: '',
    privacy: [
      'You can use every reading without an account. We do not save those birth details.',
      'If you save profiles, they are encrypted. You can download or delete them at any time.',
      'No ads, no trackers, and we never sell your information.',
    ],
    terms: [
      'Readings are for guidance and cultural interest, not professional advice.',
      'Save other people’s birth details only with their permission.',
      'Accounts are for people aged 18 or over.',
    ],
    questions: 'Questions? Contact us',
    signup: 'By creating an account you accept the {terms} and confirm that you are 18 or over.',
  },
  te: {
    updated: 'చివరిగా మార్చిన తేదీ',
    short: 'క్లుప్తంగా',
    fullInEnglish: 'పూర్తి పాఠం ప్రస్తుతం ఇంగ్లీషులో ఉంది.',
    privacy: [
      'ఖాతా లేకుండానే అన్ని ఫలితాలు చూడవచ్చు. ఆ జన్మ వివరాలను మేము దాచము.',
      'మీరు దాచిన ప్రొఫైళ్లు ఎన్‌క్రిప్ట్ చేయబడతాయి. వాటిని ఎప్పుడైనా డౌన్‌లోడ్ చేయవచ్చు లేదా తొలగించవచ్చు.',
      'ప్రకటనలు లేవు, ట్రాకర్లు లేవు. మీ సమాచారాన్ని ఎప్పుడూ అమ్మము.',
    ],
    terms: [
      'ఫలితాలు మార్గదర్శనం, సాంస్కృతిక ఆసక్తి కోసమే; వృత్తిపరమైన సలహా కాదు.',
      'ఇతరుల జన్మ వివరాలను వారి అనుమతితోనే దాచండి.',
      'ఖాతాలు 18 ఏళ్లు నిండిన వారికి మాత్రమే.',
    ],
    questions: 'ప్రశ్నలున్నాయా? మమ్మల్ని సంప్రదించండి',
    signup: 'ఖాతా తెరవడం ద్వారా మీరు {terms} అంగీకరిస్తున్నారు, మీకు 18 ఏళ్లు నిండాయని నిర్ధారిస్తున్నారు.',
  },
  hi: {
    updated: 'पिछला बदलाव',
    short: 'संक्षेप में',
    fullInEnglish: 'पूरा पाठ अभी अंग्रेज़ी में है।',
    privacy: [
      'आप बिना खाते के हर फल देख सकते हैं। वे जन्म विवरण हम सहेजते नहीं हैं।',
      'सहेजी गई प्रोफ़ाइल एन्क्रिप्ट की जाती हैं। आप उन्हें कभी भी डाउनलोड या हटा सकते हैं।',
      'न विज्ञापन, न ट्रैकर, और हम आपकी जानकारी कभी नहीं बेचते।',
    ],
    terms: [
      'फल मार्गदर्शन और सांस्कृतिक रुचि के लिए हैं, पेशेवर सलाह नहीं।',
      'दूसरों के जन्म विवरण केवल उनकी अनुमति से सहेजें।',
      'खाते केवल 18 वर्ष या उससे अधिक उम्र के लोगों के लिए हैं।',
    ],
    questions: 'कोई प्रश्न? हमसे संपर्क करें',
    signup: 'खाता बनाकर आप {terms} स्वीकार करते हैं और पुष्टि करते हैं कि आपकी उम्र 18 वर्ष या उससे अधिक है।',
  },
  kn: {
    updated: 'ಕೊನೆಯ ಬದಲಾವಣೆ',
    short: 'ಸಂಕ್ಷಿಪ್ತವಾಗಿ',
    fullInEnglish: 'ಪೂರ್ಣ ಪಠ್ಯ ಸದ್ಯಕ್ಕೆ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿದೆ.',
    privacy: [
      'ಖಾತೆ ಇಲ್ಲದೆಯೇ ಎಲ್ಲಾ ಫಲಗಳನ್ನು ನೋಡಬಹುದು. ಆ ಜನ್ಮ ವಿವರಗಳನ್ನು ನಾವು ಉಳಿಸುವುದಿಲ್ಲ.',
      'ನೀವು ಉಳಿಸಿದ ಪ್ರೊಫೈಲ್‌ಗಳನ್ನು ಎನ್‌ಕ್ರಿಪ್ಟ್ ಮಾಡಲಾಗುತ್ತದೆ. ಯಾವಾಗ ಬೇಕಾದರೂ ಡೌನ್‌ಲೋಡ್ ಮಾಡಬಹುದು ಅಥವಾ ಅಳಿಸಬಹುದು.',
      'ಜಾಹೀರಾತುಗಳಿಲ್ಲ, ಟ್ರ್ಯಾಕರ್‌ಗಳಿಲ್ಲ. ನಿಮ್ಮ ಮಾಹಿತಿಯನ್ನು ಎಂದಿಗೂ ಮಾರುವುದಿಲ್ಲ.',
    ],
    terms: [
      'ಫಲಗಳು ಮಾರ್ಗದರ್ಶನ ಮತ್ತು ಸಾಂಸ್ಕೃತಿಕ ಆಸಕ್ತಿಗಾಗಿ ಮಾತ್ರ; ವೃತ್ತಿಪರ ಸಲಹೆಯಲ್ಲ.',
      'ಇತರರ ಜನ್ಮ ವಿವರಗಳನ್ನು ಅವರ ಅನುಮತಿಯೊಂದಿಗೆ ಮಾತ್ರ ಉಳಿಸಿ.',
      'ಖಾತೆಗಳು 18 ವರ್ಷ ತುಂಬಿದವರಿಗೆ ಮಾತ್ರ.',
    ],
    questions: 'ಪ್ರಶ್ನೆಗಳಿವೆಯೇ? ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ',
    signup: 'ಖಾತೆ ತೆರೆಯುವ ಮೂಲಕ ನೀವು {terms} ಒಪ್ಪುತ್ತೀರಿ ಮತ್ತು ನಿಮಗೆ 18 ವರ್ಷ ತುಂಬಿದೆ ಎಂದು ಖಚಿತಪಡಿಸುತ್ತೀರಿ.',
  },
  ta: {
    updated: 'கடைசியாக மாற்றியது',
    short: 'சுருக்கமாக',
    fullInEnglish: 'முழு உரை தற்போது ஆங்கிலத்தில் உள்ளது.',
    privacy: [
      'கணக்கு இல்லாமலே எல்லாப் பலன்களையும் பார்க்கலாம். அந்தப் பிறப்பு விவரங்களை நாங்கள் சேமிப்பதில்லை.',
      'நீங்கள் சேமிக்கும் சுயவிவரங்கள் மறையாக்கம் செய்யப்படும். எப்போது வேண்டுமானாலும் பதிவிறக்கலாம் அல்லது நீக்கலாம்.',
      'விளம்பரங்கள் இல்லை, கண்காணிப்பு இல்லை. உங்கள் தகவலை ஒருபோதும் விற்கமாட்டோம்.',
    ],
    terms: [
      'பலன்கள் வழிகாட்டுதலுக்கும் பண்பாட்டு ஆர்வத்துக்கும் மட்டுமே; தொழில்முறை ஆலோசனை அல்ல.',
      'பிறரின் பிறப்பு விவரங்களை அவர்களின் அனுமதியுடன் மட்டுமே சேமிக்கவும்.',
      'கணக்குகள் 18 வயது நிரம்பியவர்களுக்கு மட்டுமே.',
    ],
    questions: 'கேள்விகள் உள்ளனவா? எங்களைத் தொடர்புகொள்ளுங்கள்',
    signup: 'கணக்கைத் தொடங்குவதன் மூலம் {terms} ஏற்கிறீர்கள், உங்களுக்கு 18 வயது நிரம்பியதை உறுதிப்படுத்துகிறீர்கள்.',
  },
};
