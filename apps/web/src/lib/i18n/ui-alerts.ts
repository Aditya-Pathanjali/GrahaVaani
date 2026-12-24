/**
 * Text of the Today page alerts (reminders before times to avoid and when the day changes) in the
 * five site languages. Written from standard usage; a native reader should check each language.
 */
import type { Locale } from './index';

type AlertsDict = {
  title: string;
  lead: string;
  turnOn: string;
  howEarly: string;
  minutes: (n: number) => string;
  kindBad: string;
  kindChange: string;
  quiet: string;
  blocked: string;
  unsupported: string;
  next: (what: string, at: string, alertAt: string) => string;
  noneLeft: string;
  test: string;
  testTitle: string;
  testBody: string;
  comingUp: string;
  badTitle: (what: string, mins: number) => string;
  badBody: (what: string, span: string) => string;
  changeTitle: (verdict: string, at: string) => string;
  changeBody: (tara: string, count: number) => string;
  dayChange: string;
};

const en: AlertsDict = {
  title: 'Alerts',
  lead: 'A reminder before a time to avoid starts, and when the day turns good or bad with the Moon’s star. Works while this page is open in a tab, even in the background.',
  turnOn: 'Alert me',
  howEarly: 'How early',
  minutes: (n) => `${n} minutes before`,
  kindBad: 'Times to avoid (Rahu kalam, Yamagandam, Gulika, Durmuhurtam, Varjyam)',
  kindChange: 'When the day changes (Tarabalam)',
  quiet: 'No alerts between 10 PM and 6 AM.',
  blocked: 'Notifications are blocked for this site. Allow them in your browser’s site settings; until then reminders show only on this page.',
  unsupported: 'This browser cannot show notifications, so reminders show only on this page.',
  next: (what, at, alertAt) => `Next: ${what} at ${at} (reminder at ${alertAt})`,
  noneLeft: 'No more alerts for this day.',
  test: 'Send a test alert',
  testTitle: 'Astromihira alerts are on',
  testBody: 'Your reminders will look like this.',
  comingUp: 'Coming up',
  badTitle: (what, mins) => `${what} in ${mins} min`,
  badBody: (what, span) => `${what}: ${span}. Avoid starting important work.`,
  changeTitle: (verdict, at) => `From ${at}: ${verdict}`,
  changeBody: (tara, count) => `Tarabalam becomes ${tara}, the ${count}${count % 10 === 1 && count !== 11 ? 'st' : count % 10 === 2 && count !== 12 ? 'nd' : count % 10 === 3 && count !== 13 ? 'rd' : 'th'} star from yours.`,
  dayChange: 'Day changes',
};

const te: AlertsDict = {
  title: 'హెచ్చరికలు',
  lead: 'వర్జ్య సమయం మొదలయ్యే ముందు, చంద్ర నక్షత్రం మారి రోజు మంచిగా లేదా చెడుగా మారినప్పుడు గుర్తు చేస్తాం. ఈ పేజీ ఒక ట్యాబ్‌లో తెరిచి ఉన్నంతవరకు (వెనుక ఉన్నా) పనిచేస్తుంది.',
  turnOn: 'నాకు గుర్తు చేయండి',
  howEarly: 'ఎంత ముందుగా',
  minutes: (n) => `${n} నిమిషాల ముందు`,
  kindBad: 'వర్జ్య సమయాలు (రాహు కాలం, యమగండం, గుళిక, దుర్ముహూర్తం, వర్జ్యం)',
  kindChange: 'రోజు మారినప్పుడు (తారాబలం)',
  quiet: 'రాత్రి 10 నుండి ఉదయం 6 వరకు హెచ్చరికలు ఉండవు.',
  blocked: 'ఈ సైట్‌కు నోటిఫికేషన్లు నిరోధించబడ్డాయి. బ్రౌజర్ సైట్ సెట్టింగ్స్‌లో అనుమతించండి; అప్పటివరకు గుర్తింపులు ఈ పేజీలోనే కనిపిస్తాయి.',
  unsupported: 'ఈ బ్రౌజర్ నోటిఫికేషన్లు చూపలేదు, కాబట్టి గుర్తింపులు ఈ పేజీలోనే కనిపిస్తాయి.',
  next: (what, at, alertAt) => `తదుపరి: ${at}కి ${what} (${alertAt}కి గుర్తింపు)`,
  noneLeft: 'ఈ రోజుకు ఇక హెచ్చరికలు లేవు.',
  test: 'పరీక్ష హెచ్చరిక పంపండి',
  testTitle: 'ఆస్ట్రోమిహిర హెచ్చరికలు ఆన్‌లో ఉన్నాయి',
  testBody: 'మీ గుర్తింపులు ఇలా కనిపిస్తాయి.',
  comingUp: 'రాబోతోంది',
  badTitle: (what, mins) => `${mins} నిమిషాల్లో ${what}`,
  badBody: (what, span) => `${what}: ${span}. ముఖ్యమైన పనులు మొదలుపెట్టకండి.`,
  changeTitle: (verdict, at) => `${at} నుండి: ${verdict}`,
  changeBody: (tara, count) => `తారాబలం ${tara} అవుతుంది, మీ నక్షత్రం నుండి ${count}వ నక్షత్రం.`,
  dayChange: 'రోజు మార్పులు',
};

const hi: AlertsDict = {
  title: 'सूचनाएँ',
  lead: 'वर्जित समय शुरू होने से पहले, और चंद्र नक्षत्र बदलने से दिन अच्छा या बुरा होने पर याद दिलाएँगे। यह तब तक काम करता है जब तक यह पेज किसी टैब में खुला है, पीछे होने पर भी।',
  turnOn: 'मुझे याद दिलाएँ',
  howEarly: 'कितना पहले',
  minutes: (n) => `${n} मिनट पहले`,
  kindBad: 'वर्जित समय (राहु काल, यमगंड, गुलिक, दुर्मुहूर्त, वर्ज्य)',
  kindChange: 'जब दिन बदले (ताराबल)',
  quiet: 'रात 10 बजे से सुबह 6 बजे तक कोई सूचना नहीं।',
  blocked: 'इस साइट के लिए सूचनाएँ बंद हैं। ब्राउज़र की साइट सेटिंग में अनुमति दें; तब तक याद केवल इसी पेज पर दिखेगी।',
  unsupported: 'यह ब्राउज़र सूचनाएँ नहीं दिखा सकता, इसलिए याद केवल इसी पेज पर दिखेगी।',
  next: (what, at, alertAt) => `अगली: ${at} पर ${what} (${alertAt} पर याद)`,
  noneLeft: 'इस दिन के लिए और कोई सूचना नहीं।',
  test: 'परीक्षण सूचना भेजें',
  testTitle: 'एस्ट्रोमिहिर सूचनाएँ चालू हैं',
  testBody: 'आपकी याद ऐसी दिखेगी।',
  comingUp: 'आने वाला',
  badTitle: (what, mins) => `${mins} मिनट में ${what}`,
  badBody: (what, span) => `${what}: ${span}। कोई महत्वपूर्ण काम शुरू न करें।`,
  changeTitle: (verdict, at) => `${at} से: ${verdict}`,
  changeBody: (tara, count) => `ताराबल ${tara} हो जाता है, आपके नक्षत्र से ${count}वाँ नक्षत्र।`,
  dayChange: 'दिन के बदलाव',
};

const kn: AlertsDict = {
  title: 'ಎಚ್ಚರಿಕೆಗಳು',
  lead: 'ವರ್ಜ್ಯ ಸಮಯ ಆರಂಭವಾಗುವ ಮೊದಲು, ಮತ್ತು ಚಂದ್ರ ನಕ್ಷತ್ರ ಬದಲಾಗಿ ದಿನ ಒಳ್ಳೆಯದು ಅಥವಾ ಕೆಟ್ಟದಾದಾಗ ನೆನಪಿಸುತ್ತೇವೆ. ಈ ಪುಟ ಟ್ಯಾಬ್‌ನಲ್ಲಿ ತೆರೆದಿರುವವರೆಗೆ (ಹಿಂದೆ ಇದ್ದರೂ) ಕೆಲಸ ಮಾಡುತ್ತದೆ.',
  turnOn: 'ನನಗೆ ನೆನಪಿಸಿ',
  howEarly: 'ಎಷ್ಟು ಮೊದಲು',
  minutes: (n) => `${n} ನಿಮಿಷ ಮೊದಲು`,
  kindBad: 'ವರ್ಜ್ಯ ಸಮಯಗಳು (ರಾಹು ಕಾಲ, ಯಮಗಂಡ, ಗುಳಿಕ, ದುರ್ಮುಹೂರ್ತ, ವರ್ಜ್ಯ)',
  kindChange: 'ದಿನ ಬದಲಾದಾಗ (ತಾರಾಬಲ)',
  quiet: 'ರಾತ್ರಿ 10 ರಿಂದ ಬೆಳಿಗ್ಗೆ 6 ರವರೆಗೆ ಎಚ್ಚರಿಕೆಗಳಿಲ್ಲ.',
  blocked: 'ಈ ಸೈಟ್‌ಗೆ ಅಧಿಸೂಚನೆಗಳು ತಡೆಯಲ್ಪಟ್ಟಿವೆ. ಬ್ರೌಸರ್ ಸೈಟ್ ಸೆಟ್ಟಿಂಗ್‌ನಲ್ಲಿ ಅನುಮತಿಸಿ; ಅಲ್ಲಿಯವರೆಗೆ ನೆನಪುಗಳು ಈ ಪುಟದಲ್ಲೇ ಕಾಣುತ್ತವೆ.',
  unsupported: 'ಈ ಬ್ರೌಸರ್ ಅಧಿಸೂಚನೆ ತೋರಿಸಲಾಗದು, ಆದ್ದರಿಂದ ನೆನಪುಗಳು ಈ ಪುಟದಲ್ಲೇ ಕಾಣುತ್ತವೆ.',
  next: (what, at, alertAt) => `ಮುಂದಿನದು: ${at}ಕ್ಕೆ ${what} (${alertAt}ಕ್ಕೆ ನೆನಪು)`,
  noneLeft: 'ಈ ದಿನಕ್ಕೆ ಇನ್ನು ಎಚ್ಚರಿಕೆಗಳಿಲ್ಲ.',
  test: 'ಪರೀಕ್ಷಾ ಎಚ್ಚರಿಕೆ ಕಳುಹಿಸಿ',
  testTitle: 'ಆಸ್ಟ್ರೋಮಿಹಿರ ಎಚ್ಚರಿಕೆಗಳು ಆನ್ ಆಗಿವೆ',
  testBody: 'ನಿಮ್ಮ ನೆನಪುಗಳು ಹೀಗೆ ಕಾಣುತ್ತವೆ.',
  comingUp: 'ಬರಲಿದೆ',
  badTitle: (what, mins) => `${mins} ನಿಮಿಷದಲ್ಲಿ ${what}`,
  badBody: (what, span) => `${what}: ${span}. ಮುಖ್ಯ ಕೆಲಸ ಆರಂಭಿಸಬೇಡಿ.`,
  changeTitle: (verdict, at) => `${at} ರಿಂದ: ${verdict}`,
  changeBody: (tara, count) => `ತಾರಾಬಲ ${tara} ಆಗುತ್ತದೆ, ನಿಮ್ಮ ನಕ್ಷತ್ರದಿಂದ ${count}ನೇ ನಕ್ಷತ್ರ.`,
  dayChange: 'ದಿನದ ಬದಲಾವಣೆಗಳು',
};

const ta: AlertsDict = {
  title: 'நினைவூட்டல்கள்',
  lead: 'தவிர்க்க வேண்டிய நேரம் தொடங்கும் முன்பும், சந்திர நட்சத்திரம் மாறி நாள் நல்லதாக அல்லது கெட்டதாக மாறும்போதும் நினைவூட்டுவோம். இந்தப் பக்கம் ஒரு தாவலில் திறந்திருக்கும் வரை (பின்னணியில் இருந்தாலும்) வேலை செய்யும்.',
  turnOn: 'எனக்கு நினைவூட்டு',
  howEarly: 'எவ்வளவு முன்பு',
  minutes: (n) => `${n} நிமிடம் முன்பு`,
  kindBad: 'தவிர்க்க வேண்டிய நேரங்கள் (ராகு காலம், எமகண்டம், குளிகை, துர்முகூர்த்தம், வர்ஜ்யம்)',
  kindChange: 'நாள் மாறும்போது (தாராபலம்)',
  quiet: 'இரவு 10 முதல் காலை 6 வரை நினைவூட்டல் இல்லை.',
  blocked: 'இந்தத் தளத்துக்கு அறிவிப்புகள் தடுக்கப்பட்டுள்ளன. உலாவியின் தள அமைப்பில் அனுமதியுங்கள்; அதுவரை நினைவூட்டல்கள் இந்தப் பக்கத்தில் மட்டும் தெரியும்.',
  unsupported: 'இந்த உலாவி அறிவிப்புகளைக் காட்டாது, எனவே நினைவூட்டல்கள் இந்தப் பக்கத்தில் மட்டும் தெரியும்.',
  next: (what, at, alertAt) => `அடுத்தது: ${at} மணிக்கு ${what} (${alertAt} மணிக்கு நினைவூட்டல்)`,
  noneLeft: 'இந்த நாளுக்கு இனி நினைவூட்டல் இல்லை.',
  test: 'சோதனை நினைவூட்டல் அனுப்பு',
  testTitle: 'ஆஸ்ட்ரோமிஹிரா நினைவூட்டல்கள் இயக்கத்தில்',
  testBody: 'உங்கள் நினைவூட்டல்கள் இப்படித் தெரியும்.',
  comingUp: 'வரவிருக்கிறது',
  badTitle: (what, mins) => `${mins} நிமிடத்தில் ${what}`,
  badBody: (what, span) => `${what}: ${span}. முக்கிய வேலைகளைத் தொடங்க வேண்டாம்.`,
  changeTitle: (verdict, at) => `${at} முதல்: ${verdict}`,
  changeBody: (tara, count) => `தாராபலம் ${tara} ஆகிறது, உங்கள் நட்சத்திரத்திலிருந்து ${count}-வது நட்சத்திரம்.`,
  dayChange: 'நாள் மாற்றங்கள்',
};

export const ALERTS: Record<Locale, AlertsDict> = { en, te, hi, kn, ta };
