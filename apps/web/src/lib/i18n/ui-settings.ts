/**
 * Text of the Settings page (decision D27) in the five site languages.
 * First drafts: a native reader should check them (as for D17).
 */
import type { Locale } from './index';

export type SettingsText = {
  nav: string;
  title: string;
  lead: string;
  keptAccount: string;
  keptBrowser: string;
  saved: string;
  times: string;
  showIn: string;
  placeOwn: string;
  device: (zone: string) => string;
  other: string;
  zone: string;
  zoneHint: string;
  nowThere: (time: string) => string;
  format: string;
  h12: string;
  h24: string;
  home: string;
  homeHint: string;
  homeDefault: string;
  styleAuto: string;
  look: string;
  textSize: string;
  sizes: { normal: string; large: string; xlarge: string };
  reset: string;
  resetDone: string;
  shownIn: (zone: string, offset: string) => string;
  change: string;
};

const en: SettingsText = {
  nav: 'Settings',
  title: 'Settings',
  lead: 'How times, places and text are shown. Nothing here changes a calculation.',
  keptAccount: 'Saved to your account, so they follow you to other devices.',
  keptBrowser: 'Saved in this browser. Sign in to keep them on every device.',
  saved: 'Saved',
  times: 'Times',
  showIn: 'Show times in',
  placeOwn: "Each place's own time (as printed panchangams do)",
  device: (z) => `This device's time zone (${z})`,
  other: 'Another time zone…',
  zone: 'Time zone',
  zoneHint: 'Living abroad? Example: born in India, living in the UK. Pick Europe/London here and Rahu kalam, Abhijit and every other time for an Indian city are shown in UK time. For the panchangam of where you live (sunrise there is different), set your home city to London below.',
  nowThere: (time) => `It is ${time} there now.`,
  format: 'Clock',
  h12: '12-hour (2:45 PM)',
  h24: '24-hour (14:45)',
  home: 'Home city',
  homeHint: 'Used by Daily Panchangam, Your Day Today and Ask. Changing the city on those pages changes it here too.',
  homeDefault: 'Not set: Hyderabad for the panchangam, the birth city for readings.',
  styleAuto: 'Usual for my language',
  look: 'Reading comfort',
  textSize: 'Text size',
  sizes: { normal: 'Normal', large: 'Large', xlarge: 'Extra large' },
  reset: 'Reset to defaults',
  resetDone: 'Settings reset.',
  shownIn: (z, o) => `Times shown in ${z}${o ? ` (${o})` : ''}.`,
  change: 'Change',
};

const hi: SettingsText = {
  nav: 'सेटिंग्स',
  title: 'सेटिंग्स',
  lead: 'समय, स्थान और अक्षर कैसे दिखें। इससे कोई गणना नहीं बदलती।',
  keptAccount: 'आपके खाते में सहेजी गईं, इसलिए दूसरे उपकरणों पर भी मिलेंगी।',
  keptBrowser: 'इस ब्राउज़र में सहेजी गईं। हर उपकरण पर रखने के लिए साइन इन करें।',
  saved: 'सहेजा गया',
  times: 'समय',
  showIn: 'समय दिखाएँ',
  placeOwn: 'हर स्थान का अपना समय (जैसे छपे पंचांग में)',
  device: (z) => `इस उपकरण का समय क्षेत्र (${z})`,
  other: 'दूसरा समय क्षेत्र…',
  zone: 'समय क्षेत्र',
  zoneHint: 'विदेश में रहते हैं? उदाहरण: भारत में जन्म, यूके में निवास। यहाँ Europe/London चुनें, तो भारतीय शहर का राहु काल, अभिजित आदि सभी समय यूके के समय में दिखेंगे। जहाँ आप रहते हैं वहाँ के पंचांग के लिए (वहाँ सूर्योदय अलग है) नीचे घर का शहर London रखें।',
  nowThere: (time) => `वहाँ अभी ${time} बजे हैं।`,
  format: 'घड़ी',
  h12: '12 घंटे (2:45 PM)',
  h24: '24 घंटे (14:45)',
  home: 'घर का शहर',
  homeHint: 'दैनिक पंचांग, आपका आज का दिन और प्रश्न में इस्तेमाल होता है। उन पेजों पर शहर बदलने से यहाँ भी बदलता है।',
  homeDefault: 'तय नहीं: पंचांग के लिए हैदराबाद, फल के लिए जन्म का शहर।',
  styleAuto: 'मेरी भाषा के अनुसार',
  look: 'पढ़ने में आसानी',
  textSize: 'अक्षरों का आकार',
  sizes: { normal: 'सामान्य', large: 'बड़ा', xlarge: 'बहुत बड़ा' },
  reset: 'शुरुआती सेटिंग्स पर लौटें',
  resetDone: 'सेटिंग्स रीसेट हो गईं।',
  shownIn: (z, o) => `समय ${z}${o ? ` (${o})` : ''} में दिखाए गए हैं।`,
  change: 'बदलें',
};

const te: SettingsText = {
  nav: 'సెట్టింగ్‌లు',
  title: 'సెట్టింగ్‌లు',
  lead: 'సమయాలు, ప్రదేశాలు, అక్షరాలు ఎలా కనిపించాలో. దీనివల్ల ఏ లెక్కా మారదు.',
  keptAccount: 'మీ ఖాతాలో సేవ్ అయ్యాయి, కాబట్టి ఇతర పరికరాల్లోనూ ఉంటాయి.',
  keptBrowser: 'ఈ బ్రౌజర్‌లో సేవ్ అయ్యాయి. ప్రతి పరికరంలో ఉండాలంటే సైన్ ఇన్ చేయండి.',
  saved: 'సేవ్ అయింది',
  times: 'సమయాలు',
  showIn: 'సమయాలు చూపించండి',
  placeOwn: 'ప్రతి ప్రదేశం సొంత సమయం (ముద్రిత పంచాంగాల్లాగా)',
  device: (z) => `ఈ పరికరం సమయ మండలం (${z})`,
  other: 'మరో సమయ మండలం…',
  zone: 'సమయ మండలం',
  zoneHint: 'విదేశంలో ఉంటున్నారా? ఉదాహరణ: భారతదేశంలో పుట్టి, యూకేలో ఉంటున్నారు. ఇక్కడ Europe/London ఎంచుకుంటే, భారతీయ నగరం రాహుకాలం, అభిజిత్ వంటి అన్ని సమయాలు యూకే సమయంలో కనిపిస్తాయి. మీరు ఉంటున్న చోటి పంచాంగం కోసం (అక్కడ సూర్యోదయం వేరు) కింద ఇంటి నగరం London పెట్టండి.',
  nowThere: (time) => `అక్కడ ఇప్పుడు ${time}.`,
  format: 'గడియారం',
  h12: '12 గంటలు (2:45 PM)',
  h24: '24 గంటలు (14:45)',
  home: 'ఇంటి నగరం',
  homeHint: 'దైనిక పంచాంగం, మీ ఈ రోజు, ప్రశ్న పేజీల్లో వాడతాం. ఆ పేజీల్లో నగరం మారిస్తే ఇక్కడా మారుతుంది.',
  homeDefault: 'పెట్టలేదు: పంచాంగానికి హైదరాబాద్, ఫలాలకు జన్మ నగరం.',
  styleAuto: 'నా భాషకు సాధారణమైనది',
  look: 'చదవడానికి సౌకర్యం',
  textSize: 'అక్షరాల పరిమాణం',
  sizes: { normal: 'సాధారణం', large: 'పెద్దది', xlarge: 'చాలా పెద్దది' },
  reset: 'మొదటి సెట్టింగ్‌లకు మార్చండి',
  resetDone: 'సెట్టింగ్‌లు రీసెట్ అయ్యాయి.',
  shownIn: (z, o) => `సమయాలు ${z}${o ? ` (${o})` : ''} లో చూపబడ్డాయి.`,
  change: 'మార్చండి',
};

const kn: SettingsText = {
  nav: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
  title: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
  lead: 'ಸಮಯ, ಸ್ಥಳ ಮತ್ತು ಅಕ್ಷರಗಳು ಹೇಗೆ ಕಾಣಬೇಕು. ಇದರಿಂದ ಯಾವ ಲೆಕ್ಕವೂ ಬದಲಾಗದು.',
  keptAccount: 'ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ, ಆದ್ದರಿಂದ ಇತರ ಸಾಧನಗಳಲ್ಲೂ ಸಿಗುತ್ತವೆ.',
  keptBrowser: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ. ಎಲ್ಲ ಸಾಧನಗಳಲ್ಲಿ ಇರಿಸಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.',
  saved: 'ಉಳಿಸಲಾಗಿದೆ',
  times: 'ಸಮಯ',
  showIn: 'ಸಮಯವನ್ನು ತೋರಿಸಿ',
  placeOwn: 'ಪ್ರತಿ ಸ್ಥಳದ ಸ್ವಂತ ಸಮಯ (ಮುದ್ರಿತ ಪಂಚಾಂಗಗಳಂತೆ)',
  device: (z) => `ಈ ಸಾಧನದ ಸಮಯ ವಲಯ (${z})`,
  other: 'ಇನ್ನೊಂದು ಸಮಯ ವಲಯ…',
  zone: 'ಸಮಯ ವಲಯ',
  zoneHint: 'ವಿದೇಶದಲ್ಲಿದ್ದೀರಾ? ಉದಾಹರಣೆ: ಭಾರತದಲ್ಲಿ ಜನನ, ಯುಕೆಯಲ್ಲಿ ವಾಸ. ಇಲ್ಲಿ Europe/London ಆರಿಸಿದರೆ ಭಾರತೀಯ ನಗರದ ರಾಹುಕಾಲ, ಅಭಿಜಿತ್ ಮುಂತಾದ ಎಲ್ಲ ಸಮಯಗಳು ಯುಕೆ ಸಮಯದಲ್ಲಿ ಕಾಣುತ್ತವೆ. ನೀವು ವಾಸಿಸುವ ಸ್ಥಳದ ಪಂಚಾಂಗಕ್ಕಾಗಿ (ಅಲ್ಲಿ ಸೂರ್ಯೋದಯ ಬೇರೆ) ಕೆಳಗೆ ಮನೆಯ ನಗರವನ್ನು London ಮಾಡಿ.',
  nowThere: (time) => `ಅಲ್ಲಿ ಈಗ ${time}.`,
  format: 'ಗಡಿಯಾರ',
  h12: '12 ಗಂಟೆ (2:45 PM)',
  h24: '24 ಗಂಟೆ (14:45)',
  home: 'ಮನೆಯ ನಗರ',
  homeHint: 'ದೈನಿಕ ಪಂಚಾಂಗ, ನಿಮ್ಮ ಇಂದಿನ ದಿನ ಮತ್ತು ಪ್ರಶ್ನೆ ಪುಟಗಳಲ್ಲಿ ಬಳಸಲಾಗುತ್ತದೆ. ಅಲ್ಲಿ ನಗರ ಬದಲಿಸಿದರೆ ಇಲ್ಲೂ ಬದಲಾಗುತ್ತದೆ.',
  homeDefault: 'ಹೊಂದಿಸಿಲ್ಲ: ಪಂಚಾಂಗಕ್ಕೆ ಹೈದರಾಬಾದ್, ಫಲಗಳಿಗೆ ಜನ್ಮ ನಗರ.',
  styleAuto: 'ನನ್ನ ಭಾಷೆಗೆ ಸಾಮಾನ್ಯವಾದದ್ದು',
  look: 'ಓದಲು ಅನುಕೂಲ',
  textSize: 'ಅಕ್ಷರದ ಗಾತ್ರ',
  sizes: { normal: 'ಸಾಮಾನ್ಯ', large: 'ದೊಡ್ಡದು', xlarge: 'ತುಂಬಾ ದೊಡ್ಡದು' },
  reset: 'ಮೊದಲ ಸೆಟ್ಟಿಂಗ್‌ಗಳಿಗೆ ಮರಳಿ',
  resetDone: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಮರುಹೊಂದಿಸಲಾಗಿದೆ.',
  shownIn: (z, o) => `ಸಮಯಗಳನ್ನು ${z}${o ? ` (${o})` : ''} ನಲ್ಲಿ ತೋರಿಸಲಾಗಿದೆ.`,
  change: 'ಬದಲಿಸಿ',
};

const ta: SettingsText = {
  nav: 'அமைப்புகள்',
  title: 'அமைப்புகள்',
  lead: 'நேரம், இடம், எழுத்து எப்படித் தெரிய வேண்டும். இதனால் எந்தக் கணக்கும் மாறாது.',
  keptAccount: 'உங்கள் கணக்கில் சேமிக்கப்பட்டது, எனவே மற்ற சாதனங்களிலும் கிடைக்கும்.',
  keptBrowser: 'இந்த உலாவியில் சேமிக்கப்பட்டது. எல்லாச் சாதனங்களிலும் வைத்திருக்க உள்நுழையுங்கள்.',
  saved: 'சேமிக்கப்பட்டது',
  times: 'நேரம்',
  showIn: 'நேரத்தைக் காட்டு',
  placeOwn: 'ஒவ்வொரு இடத்தின் சொந்த நேரம் (அச்சிட்ட பஞ்சாங்கம் போல)',
  device: (z) => `இந்தச் சாதனத்தின் நேர மண்டலம் (${z})`,
  other: 'வேறு நேர மண்டலம்…',
  zone: 'நேர மண்டலம்',
  zoneHint: 'வெளிநாட்டில் வசிக்கிறீர்களா? உதாரணம்: இந்தியாவில் பிறந்து, பிரிட்டனில் வசிக்கிறார். இங்கே Europe/London தேர்ந்தெடுத்தால், இந்திய நகரின் ராகு காலம், அபிஜித் போன்ற எல்லா நேரங்களும் பிரிட்டன் நேரத்தில் தெரியும். நீங்கள் வசிக்கும் இடத்தின் பஞ்சாங்கத்துக்கு (அங்கே சூரிய உதயம் வேறு) கீழே வீட்டு நகரை London ஆக்குங்கள்.',
  nowThere: (time) => `அங்கே இப்போது ${time}.`,
  format: 'கடிகாரம்',
  h12: '12 மணி நேரம் (2:45 PM)',
  h24: '24 மணி நேரம் (14:45)',
  home: 'வீட்டு நகரம்',
  homeHint: 'தினசரி பஞ்சாங்கம், உங்கள் இன்றைய நாள், கேள்வி பக்கங்களில் பயன்படும். அங்கே நகரை மாற்றினால் இங்கும் மாறும்.',
  homeDefault: 'அமைக்கவில்லை: பஞ்சாங்கத்துக்கு ஹைதராபாத், பலன்களுக்குப் பிறந்த நகரம்.',
  styleAuto: 'என் மொழிக்கு வழக்கமானது',
  look: 'படிக்க வசதி',
  textSize: 'எழுத்து அளவு',
  sizes: { normal: 'சாதாரணம்', large: 'பெரியது', xlarge: 'மிகப் பெரியது' },
  reset: 'தொடக்க அமைப்புகளுக்குத் திரும்பு',
  resetDone: 'அமைப்புகள் மீட்டமைக்கப்பட்டன.',
  shownIn: (z, o) => `நேரங்கள் ${z}${o ? ` (${o})` : ''} இல் காட்டப்படுகின்றன.`,
  change: 'மாற்று',
};

export const SET: Record<Locale, SettingsText> = { en, hi, te, kn, ta };
