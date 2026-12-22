/**
 * Page labels for Predictions (decision D31). The predictions themselves come from the engine in English for now;
 * the other languages follow once each has a reviewed library. A native reader should check these labels.
 */
import type { Locale } from './index';

type PredictionsDict = { title: string; lead: string; generate: string; cardText: string; loading: string; details: string; back: string; notice: string; englishOnly: string;
  /** Ask page (D32): link to it, sample questions, and the fixed replies that are not predictions. */
  askLink: string; samples: string[]; others: string; help: string };

const en: PredictionsDict = {
  title: 'Your Predictions',
  lead: 'Worked out from the planets in your own birth chart and your running dasas.',
  generate: 'Generate predictions',
  cardText: 'See what your chart says about career, money, love, family, health habits and more, with dates.',
  loading: 'Reading your chart. This can take up to a minute.',
  details: 'View more details',
  back: 'All areas',
  notice: 'Predictions are not always true. They come from traditional astrology rules, not proven facts. Please check before you rely on them, and do not base health, money, legal or relationship decisions on them alone.',
  englishOnly: '',
  askLink: 'Have a doubt? Ask about your predictions, or check a past event',
  samples: ['When will I get married?', 'Which career suits me?', 'How will money be next year?', 'Did I change jobs in 2022?', 'Will I settle abroad?'],
  others: 'A chart cannot show what another person feels, does or will decide, so this is not predicted. An open talk with them will tell you more.',
  help: 'I am sorry you are going through this. Please do not face it alone: talk to someone you trust now. In India you can call Tele-MANAS on 14416, free, day or night. If you are in danger, call 112 or your local emergency number.',
};
const te: PredictionsDict = {
  title: 'మీ ఫలితాలు',
  lead: 'మీ జన్మ కుండలిలోని గ్రహాలు, ప్రస్తుత దశల ఆధారంగా లెక్కించినవి.',
  generate: 'ఫలితాలు చూడండి',
  cardText: 'ఉద్యోగం, ధనం, ప్రేమ, కుటుంబం, ఆరోగ్య అలవాట్లు మొదలైన వాటి గురించి మీ కుండలి ఏమి చెబుతుందో తేదీలతో చూడండి.',
  loading: 'మీ కుండలిని చదువుతున్నాం. ఒక నిమిషం వరకు పట్టవచ్చు.',
  details: 'మరిన్ని వివరాలు',
  back: 'అన్ని విషయాలు',
  notice: 'ఫలితాలు ఎల్లప్పుడూ నిజం కావు. ఇవి సంప్రదాయ జ్యోతిష నియమాల నుండి వచ్చినవి, నిరూపితమైన వాస్తవాలు కావు. నమ్మే ముందు సరిచూసుకోండి. ఆరోగ్యం, డబ్బు, చట్టం లేదా సంబంధాల నిర్ణయాలను వీటిపై మాత్రమే ఆధారపడి తీసుకోకండి.',
  englishOnly: 'ఫలితాలు ప్రస్తుతం ఇంగ్లీషులో మాత్రమే ఉన్నాయి.',
  askLink: 'సందేహం ఉందా? మీ ఫలితాల గురించి అడగండి, లేదా గతంలో జరిగినది సరిచూడండి',
  samples: ['నాకు పెళ్లి ఎప్పుడు అవుతుంది?', 'నాకు ఏ ఉద్యోగం సరిపోతుంది?', 'వచ్చే సంవత్సరం డబ్బు ఎలా ఉంటుంది?', '2022లో నా ఉద్యోగం ఎలా ఉంది?', 'నేను విదేశాల్లో స్థిరపడతానా?'],
  others: 'మరొకరి మనసులో ఏముందో, వారు ఏమి చేస్తారో జాతకం చెప్పలేదు. వారితో మనసు విప్పి మాట్లాడటం మంచిది.',
  help: 'మీరు ఇలా బాధపడుతున్నందుకు విచారిస్తున్నాం. ఒంటరిగా ఉండకండి, మీరు నమ్మే వారితో ఇప్పుడే మాట్లాడండి. భారతదేశంలో Tele-MANAS 14416కు ఉచితంగా ఎప్పుడైనా కాల్ చేయవచ్చు. ప్రమాదంలో ఉంటే 112కు కాల్ చేయండి.',
};
const hi: PredictionsDict = {
  title: 'आपका फलादेश',
  lead: 'आपकी जन्म कुंडली के ग्रहों और चल रही दशाओं से निकाला गया।',
  generate: 'फलादेश देखें',
  cardText: 'करियर, धन, प्रेम, परिवार, स्वास्थ्य की आदतों आदि के बारे में आपकी कुंडली क्या कहती है, तारीखों के साथ देखें।',
  loading: 'आपकी कुंडली पढ़ी जा रही है। इसमें एक मिनट तक लग सकता है।',
  details: 'और विवरण देखें',
  back: 'सभी विषय',
  notice: 'भविष्यवाणियाँ हमेशा सच नहीं होतीं। ये पारंपरिक ज्योतिष नियमों से आती हैं, सिद्ध तथ्य नहीं हैं। भरोसा करने से पहले जाँच लें, और स्वास्थ्य, धन, कानूनी या रिश्तों के फ़ैसले केवल इनके आधार पर न लें।',
  englishOnly: 'फलादेश अभी केवल अंग्रेज़ी में है।',
  askLink: 'कोई सवाल है? अपने फलादेश के बारे में पूछें, या बीती घटना जाँचें',
  samples: ['मेरी शादी कब होगी?', 'मेरे लिए कौन सी नौकरी सही है?', 'अगले साल पैसा कैसा रहेगा?', '2022 में मेरा करियर कैसा था?', 'क्या मैं विदेश में बसूँगा?'],
  others: 'कुंडली यह नहीं बता सकती कि कोई दूसरा व्यक्ति क्या महसूस करता है या क्या करेगा। उनसे खुलकर बात करना बेहतर है।',
  help: 'हमें दुख है कि आप इस दौर से गुज़र रहे हैं। अकेले न रहें, अभी किसी भरोसेमंद व्यक्ति से बात करें। भारत में Tele-MANAS 14416 पर कभी भी मुफ़्त कॉल करें। ख़तरे में हों तो 112 पर कॉल करें।',
};
const kn: PredictionsDict = {
  title: 'ನಿಮ್ಮ ಫಲಗಳು',
  lead: 'ನಿಮ್ಮ ಜನ್ಮ ಕುಂಡಲಿಯ ಗ್ರಹಗಳು ಮತ್ತು ನಡೆಯುತ್ತಿರುವ ದಶೆಗಳಿಂದ ಲೆಕ್ಕ ಹಾಕಲಾಗಿದೆ.',
  generate: 'ಫಲಗಳನ್ನು ನೋಡಿ',
  cardText: 'ಉದ್ಯೋಗ, ಹಣ, ಪ್ರೀತಿ, ಕುಟುಂಬ, ಆರೋಗ್ಯದ ಅಭ್ಯಾಸಗಳು ಇತ್ಯಾದಿಗಳ ಬಗ್ಗೆ ನಿಮ್ಮ ಕುಂಡಲಿ ಏನು ಹೇಳುತ್ತದೆ ಎಂದು ದಿನಾಂಕಗಳೊಂದಿಗೆ ನೋಡಿ.',
  loading: 'ನಿಮ್ಮ ಕುಂಡಲಿಯನ್ನು ಓದಲಾಗುತ್ತಿದೆ. ಒಂದು ನಿಮಿಷದವರೆಗೆ ಬೇಕಾಗಬಹುದು.',
  details: 'ಹೆಚ್ಚಿನ ವಿವರಗಳು',
  back: 'ಎಲ್ಲಾ ವಿಷಯಗಳು',
  notice: 'ಫಲಗಳು ಯಾವಾಗಲೂ ನಿಜವಾಗುವುದಿಲ್ಲ. ಇವು ಸಾಂಪ್ರದಾಯಿಕ ಜ್ಯೋತಿಷ್ಯ ನಿಯಮಗಳಿಂದ ಬಂದವು, ಸಾಬೀತಾದ ಸತ್ಯಗಳಲ್ಲ. ನಂಬುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ. ಆರೋಗ್ಯ, ಹಣ, ಕಾನೂನು ಅಥವಾ ಸಂಬಂಧಗಳ ನಿರ್ಧಾರಗಳನ್ನು ಇವುಗಳ ಮೇಲೆ ಮಾತ್ರ ಅವಲಂಬಿಸಬೇಡಿ.',
  englishOnly: 'ಫಲಗಳು ಸದ್ಯಕ್ಕೆ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮಾತ್ರ ಇವೆ.',
  askLink: 'ಸಂದೇಹವಿದೆಯೇ? ನಿಮ್ಮ ಫಲಗಳ ಬಗ್ಗೆ ಕೇಳಿ, ಅಥವಾ ಹಿಂದಿನ ಘಟನೆಯನ್ನು ಪರಿಶೀಲಿಸಿ',
  samples: ['ನನ್ನ ಮದುವೆ ಯಾವಾಗ?', 'ನನಗೆ ಯಾವ ಕೆಲಸ ಸೂಕ್ತ?', 'ಮುಂದಿನ ವರ್ಷ ಹಣ ಹೇಗಿರುತ್ತದೆ?', '2022ರಲ್ಲಿ ನನ್ನ ಉದ್ಯೋಗ ಹೇಗಿತ್ತು?', 'ನಾನು ವಿದೇಶದಲ್ಲಿ ನೆಲೆಸುತ್ತೇನೆಯೇ?'],
  others: 'ಇನ್ನೊಬ್ಬರ ಮನಸ್ಸಿನಲ್ಲಿ ಏನಿದೆ, ಅವರು ಏನು ಮಾಡುತ್ತಾರೆ ಎಂದು ಜಾತಕ ಹೇಳಲಾಗದು. ಅವರೊಂದಿಗೆ ಮುಕ್ತವಾಗಿ ಮಾತನಾಡುವುದು ಒಳ್ಳೆಯದು.',
  help: 'ನೀವು ಹೀಗೆ ನೋವು ಅನುಭವಿಸುತ್ತಿರುವುದಕ್ಕೆ ವಿಷಾದಿಸುತ್ತೇವೆ. ಒಬ್ಬರೇ ಇರಬೇಡಿ, ನೀವು ನಂಬುವವರೊಂದಿಗೆ ಈಗಲೇ ಮಾತನಾಡಿ. ಭಾರತದಲ್ಲಿ Tele-MANAS 14416ಗೆ ಯಾವಾಗ ಬೇಕಾದರೂ ಉಚಿತವಾಗಿ ಕರೆ ಮಾಡಿ. ಅಪಾಯದಲ್ಲಿದ್ದರೆ 112ಗೆ ಕರೆ ಮಾಡಿ.',
};
const ta: PredictionsDict = {
  title: 'உங்கள் பலன்கள்',
  lead: 'உங்கள் ஜாதகத்தில் உள்ள கிரகங்கள் மற்றும் நடப்பு தசைகளிலிருந்து கணக்கிடப்பட்டவை.',
  generate: 'பலன்களைப் பார்க்க',
  cardText: 'வேலை, பணம், காதல், குடும்பம், ஆரோக்கியப் பழக்கங்கள் போன்றவை பற்றி உங்கள் ஜாதகம் சொல்வதைத் தேதிகளுடன் பாருங்கள்.',
  loading: 'உங்கள் ஜாதகம் படிக்கப்படுகிறது. ஒரு நிமிடம் வரை ஆகலாம்.',
  details: 'மேலும் விவரங்கள்',
  back: 'அனைத்தும்',
  notice: 'பலன்கள் எப்போதும் உண்மையாகாது. இவை பாரம்பரிய ஜோதிட விதிகளிலிருந்து வந்தவை, நிரூபிக்கப்பட்ட உண்மைகள் அல்ல. நம்பும் முன் சரிபார்க்கவும். ஆரோக்கியம், பணம், சட்டம் அல்லது உறவு பற்றிய முடிவுகளை இவற்றை மட்டும் வைத்து எடுக்க வேண்டாம்.',
  englishOnly: 'பலன்கள் தற்போது ஆங்கிலத்தில் மட்டுமே உள்ளன.',
  askLink: 'சந்தேகமா? உங்கள் பலன்களைப் பற்றிக் கேளுங்கள், அல்லது கடந்த நிகழ்வைச் சரிபாருங்கள்',
  samples: ['எனக்கு திருமணம் எப்போது?', 'எனக்கு எந்த வேலை பொருந்தும்?', 'அடுத்த ஆண்டு பணம் எப்படி இருக்கும்?', '2022ல் என் வேலை எப்படி இருந்தது?', 'நான் வெளிநாட்டில் குடியேறுவேனா?'],
  others: 'மற்றொருவர் மனதில் என்ன இருக்கிறது, என்ன செய்வார் என்பதை ஜாதகம் சொல்ல முடியாது. அவருடன் மனம்விட்டுப் பேசுவது நல்லது.',
  help: 'நீங்கள் இப்படி வேதனைப்படுவதற்கு வருந்துகிறோம். தனியாக இருக்க வேண்டாம், நம்பிக்கையான ஒருவருடன் இப்போதே பேசுங்கள். இந்தியாவில் Tele-MANAS 14416ஐ எப்போதும் இலவசமாக அழைக்கலாம். ஆபத்தில் இருந்தால் 112ஐ அழையுங்கள்.',
};

export const PREDICTIONS: Record<Locale, PredictionsDict> = { en, te, hi, kn, ta };
