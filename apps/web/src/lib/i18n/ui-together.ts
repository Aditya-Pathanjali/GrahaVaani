/**
 * Text of the "Good Days Together" page (owner request 2026-12-20): days that are good for two to
 * four people at the same time, strict for everyone. Shortlist wording only (requirements §8).
 * Written from standard usage; a native reader should check each language.
 */
import type { Locale } from './index';

type TogetherDict = {
  tabOne: string;
  tabMany: string;
  title: string;
  lead: string;
  rule: string;
  note: string;
  person: (n: number) => string;
  nameLabel: string;
  dateLabel: string;
  birthPlace: string;
  add: string;
  remove: string;
  find: string;
  incomplete: (who: string) => string;
  taras: string;
  failedFor: (reason: string, who: string) => string;
  starOf: (who: string, star: string, rasi: string) => string;
  saveLink: string;
  saved: string;
  needName: string;
  needGender: string;
  saveFailed: string;
};

const en: TogetherDict = {
  tabOne: 'For one person',
  tabMany: 'For two or more people',
  title: 'Good Days Together',
  lead: 'Days that are good for everyone at the same time, for example a couple buying a vehicle that both will drive.',
  rule: 'Strict rule: an hour is shown only when Tarabalam and Chandrabalam are good for every person at that hour. One bad tara (Vipat, Pratyak, Naidhana) or a Chandrashtamam for anyone leaves the hour out.',
  note: 'These dates are favourable for every person entered, from each one\'s birth star and rasi. The rules for a specific event are not applied yet. Please confirm the final muhurtam with your purohit.',
  person: (n) => `Person ${n}`,
  nameLabel: 'Name (optional)',
  dateLabel: 'Date of birth',
  birthPlace: 'Place of birth',
  add: 'Add a person',
  remove: 'Remove',
  find: 'Find good days',
  incomplete: (who) => `Fill in the date, time and place of birth for ${who}.`,
  taras: 'Tara',
  failedFor: (reason, who) => `${reason} (${who})`,
  starOf: (who, star, rasi) => `${who}: ${star}, ${rasi}`,
  saveLink: 'Save to my profiles',
  saved: 'Saved to your profiles.',
  needName: 'Enter a name first, then save.',
  needGender: 'Choose a gender.',
  saveFailed: 'Could not save. Please try again.',
};

const te: TogetherDict = {
  tabOne: 'ఒక్కరికి',
  tabMany: 'ఇద్దరు లేదా ఎక్కువ మందికి',
  title: 'అందరికీ మంచి రోజులు',
  lead: 'ఒకేసారి అందరికీ అనుకూలమైన రోజులు, ఉదాహరణకు దంపతులు ఇద్దరూ నడిపే వాహనం కొనడానికి.',
  rule: 'కఠిన నియమం: ఒక సమయంలో ప్రతి ఒక్కరికీ తారాబలం, చంద్రబలం రెండూ మంచివిగా ఉంటేనే ఆ సమయం చూపిస్తాం. ఎవరికైనా చెడు తార (విపత్, ప్రత్యక్, నైధన) లేదా చంద్రాష్టమం ఉంటే ఆ సమయం వదిలేస్తాం.',
  note: 'ఈ తేదీలు ఇచ్చిన ప్రతి ఒక్కరికీ, వారి జన్మ నక్షత్రం, రాశి ప్రకారం అనుకూలమైనవి. ఒక్కో కార్యానికి ఉండే ప్రత్యేక నియమాలు ఇంకా చేర్చలేదు. చివరి ముహూర్తాన్ని మీ పురోహితులతో నిర్ధారించుకోండి.',
  person: (n) => `వ్యక్తి ${n}`,
  nameLabel: 'పేరు (ఐచ్ఛికం)',
  dateLabel: 'పుట్టిన తేదీ',
  birthPlace: 'పుట్టిన ఊరు',
  add: 'మరో వ్యక్తిని చేర్చండి',
  remove: 'తీసివేయండి',
  find: 'మంచి రోజులు చూడండి',
  incomplete: (who) => `${who} పుట్టిన తేదీ, సమయం, ఊరు నింపండి.`,
  taras: 'తార',
  failedFor: (reason, who) => `${reason} (${who})`,
  starOf: (who, star, rasi) => `${who}: ${star}, ${rasi}`,
  saveLink: 'నా ప్రొఫైల్స్‌లో దాచండి',
  saved: 'మీ ప్రొఫైల్స్‌లో దాచాం.',
  needName: 'ముందు పేరు నింపి, తర్వాత దాచండి.',
  needGender: 'లింగం ఎంచుకోండి.',
  saveFailed: 'దాచలేకపోయాం. మళ్ళీ ప్రయత్నించండి.',
};

const hi: TogetherDict = {
  tabOne: 'एक व्यक्ति के लिए',
  tabMany: 'दो या अधिक लोगों के लिए',
  title: 'सबके लिए शुभ दिन',
  lead: 'वे दिन जो एक ही समय सबके लिए अनुकूल हों, जैसे पति-पत्नी ऐसा वाहन खरीदें जिसे दोनों चलाएँगे।',
  rule: 'सख्त नियम: कोई समय तभी दिखाया जाता है जब उस समय हर व्यक्ति का ताराबल और चंद्रबल दोनों अच्छे हों। किसी एक की भी बुरी तारा (विपत, प्रत्यक, नैधन) या चंद्राष्टम हो तो वह समय छोड़ दिया जाता है।',
  note: 'ये तिथियाँ दिए गए हर व्यक्ति के लिए, उनके जन्म नक्षत्र और राशि के अनुसार अनुकूल हैं। किसी विशेष कार्य के नियम अभी लागू नहीं किए गए हैं। अंतिम मुहूर्त अपने पुरोहित से पक्का करें।',
  person: (n) => `व्यक्ति ${n}`,
  nameLabel: 'नाम (वैकल्पिक)',
  dateLabel: 'जन्म तिथि',
  birthPlace: 'जन्म स्थान',
  add: 'एक व्यक्ति जोड़ें',
  remove: 'हटाएँ',
  find: 'शुभ दिन खोजें',
  incomplete: (who) => `${who} की जन्म तिथि, समय और स्थान भरें।`,
  taras: 'तारा',
  failedFor: (reason, who) => `${reason} (${who})`,
  starOf: (who, star, rasi) => `${who}: ${star}, ${rasi}`,
  saveLink: 'मेरी प्रोफ़ाइल में सहेजें',
  saved: 'आपकी प्रोफ़ाइल में सहेज लिया।',
  needName: 'पहले नाम भरें, फिर सहेजें।',
  needGender: 'लिंग चुनें।',
  saveFailed: 'सहेज नहीं सके। फिर से कोशिश करें।',
};

const kn: TogetherDict = {
  tabOne: 'ಒಬ್ಬರಿಗೆ',
  tabMany: 'ಇಬ್ಬರು ಅಥವಾ ಹೆಚ್ಚು ಜನರಿಗೆ',
  title: 'ಎಲ್ಲರಿಗೂ ಶುಭ ದಿನಗಳು',
  lead: 'ಒಂದೇ ಸಮಯದಲ್ಲಿ ಎಲ್ಲರಿಗೂ ಅನುಕೂಲವಾದ ದಿನಗಳು, ಉದಾಹರಣೆಗೆ ದಂಪತಿ ಇಬ್ಬರೂ ಓಡಿಸುವ ವಾಹನ ಕೊಳ್ಳಲು.',
  rule: 'ಕಟ್ಟುನಿಟ್ಟಿನ ನಿಯಮ: ಒಂದು ಸಮಯದಲ್ಲಿ ಪ್ರತಿಯೊಬ್ಬರಿಗೂ ತಾರಾಬಲ ಮತ್ತು ಚಂದ್ರಬಲ ಎರಡೂ ಉತ್ತಮವಾಗಿದ್ದರೆ ಮಾತ್ರ ಆ ಸಮಯ ತೋರಿಸುತ್ತೇವೆ. ಯಾರಿಗಾದರೂ ಕೆಟ್ಟ ತಾರೆ (ವಿಪತ್, ಪ್ರತ್ಯಕ್, ನೈಧನ) ಅಥವಾ ಚಂದ್ರಾಷ್ಟಮ ಇದ್ದರೆ ಆ ಸಮಯ ಬಿಡುತ್ತೇವೆ.',
  note: 'ಈ ದಿನಾಂಕಗಳು ನೀಡಿದ ಪ್ರತಿಯೊಬ್ಬರಿಗೂ, ಅವರ ಜನ್ಮ ನಕ್ಷತ್ರ ಮತ್ತು ರಾಶಿಯ ಪ್ರಕಾರ ಅನುಕೂಲವಾದವು. ನಿರ್ದಿಷ್ಟ ಕಾರ್ಯದ ನಿಯಮಗಳನ್ನು ಇನ್ನೂ ಸೇರಿಸಿಲ್ಲ. ಅಂತಿಮ ಮುಹೂರ್ತವನ್ನು ನಿಮ್ಮ ಪುರೋಹಿತರಿಂದ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
  person: (n) => `ವ್ಯಕ್ತಿ ${n}`,
  nameLabel: 'ಹೆಸರು (ಐಚ್ಛಿಕ)',
  dateLabel: 'ಹುಟ್ಟಿದ ದಿನಾಂಕ',
  birthPlace: 'ಹುಟ್ಟಿದ ಊರು',
  add: 'ಇನ್ನೊಬ್ಬರನ್ನು ಸೇರಿಸಿ',
  remove: 'ತೆಗೆದುಹಾಕಿ',
  find: 'ಶುಭ ದಿನಗಳನ್ನು ಹುಡುಕಿ',
  incomplete: (who) => `${who} ಅವರ ಹುಟ್ಟಿದ ದಿನಾಂಕ, ಸಮಯ ಮತ್ತು ಊರು ತುಂಬಿ.`,
  taras: 'ತಾರೆ',
  failedFor: (reason, who) => `${reason} (${who})`,
  starOf: (who, star, rasi) => `${who}: ${star}, ${rasi}`,
  saveLink: 'ನನ್ನ ಪ್ರೊಫೈಲ್‌ಗಳಲ್ಲಿ ಉಳಿಸಿ',
  saved: 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ಗಳಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.',
  needName: 'ಮೊದಲು ಹೆಸರು ತುಂಬಿ, ನಂತರ ಉಳಿಸಿ.',
  needGender: 'ಲಿಂಗ ಆಯ್ಕೆಮಾಡಿ.',
  saveFailed: 'ಉಳಿಸಲು ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
};

const ta: TogetherDict = {
  tabOne: 'ஒருவருக்கு',
  tabMany: 'இருவர் அல்லது அதிகமானோருக்கு',
  title: 'அனைவருக்கும் நல்ல நாட்கள்',
  lead: 'ஒரே நேரத்தில் அனைவருக்கும் சாதகமான நாட்கள், உதாரணமாக தம்பதியர் இருவரும் ஓட்டும் வாகனம் வாங்க.',
  rule: 'கடுமையான விதி: ஒரு நேரத்தில் ஒவ்வொருவருக்கும் தாரா பலமும் சந்திர பலமும் நன்றாக இருந்தால் மட்டுமே அந்த நேரம் காட்டப்படும். யாருக்காவது கெட்ட தாரை (விபத், பிரத்யக், நைதன) அல்லது சந்திராஷ்டமம் இருந்தால் அந்த நேரம் விடப்படும்.',
  note: 'இந்தத் தேதிகள் கொடுக்கப்பட்ட ஒவ்வொருவருக்கும், அவரவர் ஜன்ம நட்சத்திரம், ராசிப்படி சாதகமானவை. குறிப்பிட்ட காரியத்திற்கான விதிகள் இன்னும் சேர்க்கப்படவில்லை. இறுதி முகூர்த்தத்தை உங்கள் புரோகிதரிடம் உறுதி செய்யுங்கள்.',
  person: (n) => `நபர் ${n}`,
  nameLabel: 'பெயர் (விருப்பம்)',
  dateLabel: 'பிறந்த தேதி',
  birthPlace: 'பிறந்த ஊர்',
  add: 'இன்னொருவரைச் சேர்க்கவும்',
  remove: 'நீக்கவும்',
  find: 'நல்ல நாட்களைத் தேடுங்கள்',
  incomplete: (who) => `${who} பிறந்த தேதி, நேரம், ஊர் நிரப்புங்கள்.`,
  taras: 'தாரை',
  failedFor: (reason, who) => `${reason} (${who})`,
  starOf: (who, star, rasi) => `${who}: ${star}, ${rasi}`,
  saveLink: 'என் சுயவிவரங்களில் சேமிக்கவும்',
  saved: 'உங்கள் சுயவிவரங்களில் சேமிக்கப்பட்டது.',
  needName: 'முதலில் பெயரை நிரப்பி, பிறகு சேமிக்கவும்.',
  needGender: 'பாலினத்தைத் தேர்ந்தெடுக்கவும்.',
  saveFailed: 'சேமிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
};

export const TOGETHER: Record<Locale, TogetherDict> = { en, te, hi, kn, ta };
