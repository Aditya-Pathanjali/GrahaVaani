/**
 * Short privacy reassurances (owner request 2026-12-20): a line on every birth-details form and the
 * sign-up form, and a one-time banner. Each says only what the code does (see lib/legal.ts).
 * Written from standard usage; a native reader should check each language.
 */
import type { Locale } from './index';

type PrivacyDict = {
  /** Forms that only calculate (details not saved on the server). */
  form: string;
  /** The profile form (details saved, encrypted). */
  saved: string;
  /** The sign-up form. */
  signup: string;
  banner: string;
  ok: string;
  policy: string;
};

const en: PrivacyDict = {
  form: 'Your birth details are private. We use them only to calculate your readings, and we never sell or share them.',
  saved: 'Saved birth details are encrypted and only you can see them. We never sell or share them, and you can download or delete them at any time.',
  signup: 'Your account is private: your password is stored only as a secure hash, saved birth details are encrypted, and we never sell or share your data.',
  banner: 'Your privacy matters. Birth details you enter are used only for your readings, encrypted when saved, and never sold or shared.',
  ok: 'OK',
  policy: 'Privacy Policy',
};

const te: PrivacyDict = {
  form: 'మీ జన్మ వివరాలు గోప్యంగా ఉంటాయి. వాటిని మీ ఫలితాలు లెక్కించడానికి మాత్రమే వాడుతాం, ఎవరికీ అమ్మము, పంచుకోము.',
  saved: 'దాచిన జన్మ వివరాలు ఎన్‌క్రిప్ట్ చేసి ఉంటాయి, మీరు మాత్రమే చూడగలరు. వాటిని ఎవరికీ అమ్మము, పంచుకోము. ఎప్పుడైనా డౌన్‌లోడ్ చేయవచ్చు లేదా తొలగించవచ్చు.',
  signup: 'మీ ఖాతా గోప్యంగా ఉంటుంది: పాస్‌వర్డ్‌ను సురక్షిత హాష్‌గా మాత్రమే దాచుతాం, జన్మ వివరాలు ఎన్‌క్రిప్ట్ చేస్తాం, మీ సమాచారాన్ని ఎవరికీ అమ్మము, పంచుకోము.',
  banner: 'మీ గోప్యత మాకు ముఖ్యం. మీరు ఇచ్చే జన్మ వివరాలు మీ ఫలితాలకు మాత్రమే వాడుతాం, దాచినప్పుడు ఎన్‌క్రిప్ట్ చేస్తాం, ఎవరికీ అమ్మము, పంచుకోము.',
  ok: 'సరే',
  policy: 'గోప్యతా విధానం',
};

const hi: PrivacyDict = {
  form: 'आपका जन्म विवरण निजी है। हम इसे केवल आपकी गणना के लिए उपयोग करते हैं, और इसे कभी बेचते या साझा नहीं करते।',
  saved: 'सहेजा गया जन्म विवरण एन्क्रिप्टेड है और केवल आप देख सकते हैं। हम इसे कभी बेचते या साझा नहीं करते, और आप इसे कभी भी डाउनलोड या हटा सकते हैं।',
  signup: 'आपका खाता निजी है: पासवर्ड केवल सुरक्षित हैश के रूप में रखा जाता है, सहेजा गया जन्म विवरण एन्क्रिप्टेड है, और हम आपकी जानकारी कभी बेचते या साझा नहीं करते।',
  banner: 'आपकी निजता हमारे लिए ज़रूरी है। आपका जन्म विवरण केवल आपकी गणना के लिए उपयोग होता है, सहेजने पर एन्क्रिप्ट होता है, और कभी बेचा या साझा नहीं किया जाता।',
  ok: 'ठीक है',
  policy: 'गोपनीयता नीति',
};

const kn: PrivacyDict = {
  form: 'ನಿಮ್ಮ ಜನ್ಮ ವಿವರಗಳು ಖಾಸಗಿ. ಅವುಗಳನ್ನು ನಿಮ್ಮ ಫಲಿತಾಂಶಗಳ ಲೆಕ್ಕಕ್ಕೆ ಮಾತ್ರ ಬಳಸುತ್ತೇವೆ, ಎಂದೂ ಮಾರುವುದಿಲ್ಲ ಅಥವಾ ಹಂಚಿಕೊಳ್ಳುವುದಿಲ್ಲ.',
  saved: 'ಉಳಿಸಿದ ಜನ್ಮ ವಿವರಗಳು ಎನ್‌ಕ್ರಿಪ್ಟ್ ಆಗಿವೆ, ನೀವು ಮಾತ್ರ ನೋಡಬಹುದು. ನಾವು ಅವುಗಳನ್ನು ಮಾರುವುದಿಲ್ಲ ಅಥವಾ ಹಂಚಿಕೊಳ್ಳುವುದಿಲ್ಲ, ಯಾವಾಗ ಬೇಕಾದರೂ ಡೌನ್‌ಲೋಡ್ ಮಾಡಬಹುದು ಅಥವಾ ಅಳಿಸಬಹುದು.',
  signup: 'ನಿಮ್ಮ ಖಾತೆ ಖಾಸಗಿ: ಪಾಸ್‌ವರ್ಡ್ ಅನ್ನು ಸುರಕ್ಷಿತ ಹ್ಯಾಶ್ ಆಗಿ ಮಾತ್ರ ಇಡುತ್ತೇವೆ, ಉಳಿಸಿದ ಜನ್ಮ ವಿವರಗಳು ಎನ್‌ಕ್ರಿಪ್ಟ್ ಆಗಿವೆ, ನಿಮ್ಮ ಮಾಹಿತಿಯನ್ನು ಎಂದೂ ಮಾರುವುದಿಲ್ಲ ಅಥವಾ ಹಂಚಿಕೊಳ್ಳುವುದಿಲ್ಲ.',
  banner: 'ನಿಮ್ಮ ಖಾಸಗಿತನ ನಮಗೆ ಮುಖ್ಯ. ನೀವು ನೀಡುವ ಜನ್ಮ ವಿವರಗಳನ್ನು ನಿಮ್ಮ ಫಲಿತಾಂಶಗಳಿಗೆ ಮಾತ್ರ ಬಳಸುತ್ತೇವೆ, ಉಳಿಸಿದಾಗ ಎನ್‌ಕ್ರಿಪ್ಟ್ ಮಾಡುತ್ತೇವೆ, ಎಂದೂ ಮಾರುವುದಿಲ್ಲ ಅಥವಾ ಹಂಚಿಕೊಳ್ಳುವುದಿಲ್ಲ.',
  ok: 'ಸರಿ',
  policy: 'ಗೌಪ್ಯತಾ ನೀತಿ',
};

const ta: PrivacyDict = {
  form: 'உங்கள் பிறப்பு விவரங்கள் தனிப்பட்டவை. அவற்றை உங்கள் கணிப்புகளுக்கு மட்டுமே பயன்படுத்துகிறோம்; ஒருபோதும் விற்பதோ பகிர்வதோ இல்லை.',
  saved: 'சேமித்த பிறப்பு விவரங்கள் மறையாக்கம் செய்யப்பட்டுள்ளன, நீங்கள் மட்டுமே பார்க்க முடியும். அவற்றை விற்பதோ பகிர்வதோ இல்லை; எப்போது வேண்டுமானாலும் பதிவிறக்கலாம் அல்லது நீக்கலாம்.',
  signup: 'உங்கள் கணக்கு தனிப்பட்டது: கடவுச்சொல் பாதுகாப்பான ஹாஷ் ஆக மட்டுமே சேமிக்கப்படுகிறது, சேமித்த பிறப்பு விவரங்கள் மறையாக்கம் செய்யப்படுகின்றன, உங்கள் தகவலை ஒருபோதும் விற்பதோ பகிர்வதோ இல்லை.',
  banner: 'உங்கள் தனியுரிமை எங்களுக்கு முக்கியம். நீங்கள் தரும் பிறப்பு விவரங்கள் உங்கள் கணிப்புகளுக்கு மட்டுமே, சேமிக்கும்போது மறையாக்கம் செய்யப்படும், ஒருபோதும் விற்கப்படவோ பகிரப்படவோ மாட்டாது.',
  ok: 'சரி',
  policy: 'தனியுரிமைக் கொள்கை',
};

export const PRIVACY_NOTE: Record<Locale, PrivacyDict> = { en, te, hi, kn, ta };
