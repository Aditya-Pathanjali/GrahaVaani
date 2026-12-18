/**
 * Text for username sign-in (decision D25) and chart versions inside a profile (decision D26),
 * in the five site languages. First drafts: a native reader should check them (as for D17).
 */
import type { Locale } from './index';

export type LoginText = {
  username: string;
  usernameHint: string;
  loginId: string;
  noRecovery: string;
  forgotLead: string;
  forgotSent: string;
  welcomeReady: (username: string) => string;
  emailOff: string;
  charts: {
    title: string;
    lead: string;
    inUse: string;
    use: string;
    add: string;
    addTitle: (name: string) => string;
    label: string;
    labelPlaceholder: string;
    save: string;
    remove: string;
    confirmRemove: (label: string) => string;
    version: string;
    count: (n: number) => string;
    main: string;
  };
};

const en: LoginText = {
  username: 'Username',
  usernameHint: 'Optional. Leave it empty and we make one from your email. Letters, numbers, dot, dash and underscore.',
  loginId: 'Username or email',
  noRecovery: 'We do not send emails yet, so a forgotten password cannot be reset. Keep it somewhere safe.',
  forgotLead: 'Enter your username or email. We will email a link to choose a new password.',
  forgotSent: 'If an account matches, a reset link is on its way to the email saved on it. It works for 1 hour. Check your spam folder too.',
  welcomeReady: (u) => `✓ Your account is ready. Your username is ${u}; you can also sign in with your email.`,
  emailOff: 'Email links are switched off on this site. Sign in with your username and password.',
  charts: {
    title: 'Chart versions',
    lead: 'Keep more than one chart for this person, for example with another birth time, and switch between them.',
    inUse: 'In use',
    use: 'Use this one',
    add: 'Add another chart',
    addTitle: (name) => `Another chart for ${name}`,
    label: 'Name of this chart',
    labelPlaceholder: 'e.g. Time from the hospital record',
    save: 'Save chart',
    remove: 'Remove',
    confirmRemove: (label) => `Remove the chart "${label}"? This cannot be undone.`,
    version: 'Chart',
    count: (n) => (n === 1 ? '1 chart' : `${n} charts`),
    main: 'Main chart',
  },
};

const hi: LoginText = {
  username: 'यूज़रनेम',
  usernameHint: 'वैकल्पिक। खाली छोड़ें तो हम आपके ईमेल से एक बना देंगे। अक्षर, अंक, बिंदु, डैश और अंडरस्कोर।',
  loginId: 'यूज़रनेम या ईमेल',
  noRecovery: 'हम अभी ईमेल नहीं भेजते, इसलिए भूला हुआ पासवर्ड बदला नहीं जा सकता। इसे सुरक्षित जगह रखें।',
  forgotLead: 'अपना यूज़रनेम या ईमेल लिखें। नया पासवर्ड चुनने का लिंक हम ईमेल करेंगे।',
  forgotSent: 'अगर कोई खाता मिलता है, तो उसमें सहेजे ईमेल पर रीसेट लिंक भेजा जा रहा है। यह 1 घंटे तक चलेगा। स्पैम फ़ोल्डर भी देखें।',
  welcomeReady: (u) => `✓ आपका खाता तैयार है। आपका यूज़रनेम ${u} है; आप अपने ईमेल से भी साइन इन कर सकते हैं।`,
  emailOff: 'इस साइट पर ईमेल लिंक बंद हैं। अपने यूज़रनेम और पासवर्ड से साइन इन करें।',
  charts: {
    title: 'कुंडली के संस्करण',
    lead: 'इस व्यक्ति की एक से अधिक कुंडली रखें, जैसे दूसरे जन्म समय के साथ, और उनके बीच बदलें।',
    inUse: 'चालू',
    use: 'यही इस्तेमाल करें',
    add: 'एक और कुंडली जोड़ें',
    addTitle: (name) => `${name} की एक और कुंडली`,
    label: 'इस कुंडली का नाम',
    labelPlaceholder: 'जैसे अस्पताल के रिकॉर्ड का समय',
    save: 'कुंडली सहेजें',
    remove: 'हटाएँ',
    confirmRemove: (label) => `"${label}" कुंडली हटाएँ? यह वापस नहीं होगा।`,
    version: 'कुंडली',
    count: (n) => `${n} कुंडली`,
    main: 'मुख्य कुंडली',
  },
};

const te: LoginText = {
  username: 'యూజర్‌నేమ్',
  usernameHint: 'ఐచ్ఛికం. ఖాళీగా వదిలేస్తే మీ ఈమెయిల్ నుంచి ఒకటి తయారు చేస్తాం. అక్షరాలు, అంకెలు, చుక్క, డ్యాష్, అండర్‌స్కోర్.',
  loginId: 'యూజర్‌నేమ్ లేదా ఈమెయిల్',
  noRecovery: 'మేము ఇంకా ఈమెయిల్స్ పంపడం లేదు, కాబట్టి మర్చిపోయిన పాస్‌వర్డ్‌ను మార్చలేము. దాన్ని భద్రంగా ఉంచుకోండి.',
  forgotLead: 'మీ యూజర్‌నేమ్ లేదా ఈమెయిల్ ఇవ్వండి. కొత్త పాస్‌వర్డ్ ఎంచుకునే లింక్ ఈమెయిల్ చేస్తాం.',
  forgotSent: 'ఖాతా ఉంటే, దానిలో ఉన్న ఈమెయిల్‌కు రీసెట్ లింక్ వస్తోంది. ఇది 1 గంట పనిచేస్తుంది. స్పామ్ ఫోల్డర్ కూడా చూడండి.',
  welcomeReady: (u) => `✓ మీ ఖాతా సిద్ధం. మీ యూజర్‌నేమ్ ${u}; మీ ఈమెయిల్‌తో కూడా సైన్ ఇన్ చేయవచ్చు.`,
  emailOff: 'ఈ సైట్‌లో ఈమెయిల్ లింకులు ఆపివేయబడ్డాయి. మీ యూజర్‌నేమ్, పాస్‌వర్డ్‌తో సైన్ ఇన్ చేయండి.',
  charts: {
    title: 'జాతక సంస్కరణలు',
    lead: 'ఈ వ్యక్తికి ఒకటి కంటే ఎక్కువ జాతకాలు ఉంచండి, ఉదా. వేరే జన్మ సమయంతో, వాటి మధ్య మారండి.',
    inUse: 'వాడుకలో ఉంది',
    use: 'దీన్ని వాడండి',
    add: 'మరో జాతకం జోడించండి',
    addTitle: (name) => `${name} కోసం మరో జాతకం`,
    label: 'ఈ జాతకం పేరు',
    labelPlaceholder: 'ఉదా. ఆసుపత్రి రికార్డులోని సమయం',
    save: 'జాతకం సేవ్ చేయండి',
    remove: 'తీసివేయండి',
    confirmRemove: (label) => `"${label}" జాతకాన్ని తీసివేయాలా? ఇది తిరిగి రాదు.`,
    version: 'జాతకం',
    count: (n) => `${n} జాతకాలు`,
    main: 'ముఖ్య జాతకం',
  },
};

const kn: LoginText = {
  username: 'ಬಳಕೆದಾರ ಹೆಸರು',
  usernameHint: 'ಐಚ್ಛಿಕ. ಖಾಲಿ ಬಿಟ್ಟರೆ ನಿಮ್ಮ ಇಮೇಲ್‌ನಿಂದ ಒಂದನ್ನು ಮಾಡುತ್ತೇವೆ. ಅಕ್ಷರಗಳು, ಅಂಕೆಗಳು, ಚುಕ್ಕೆ, ಡ್ಯಾಶ್, ಅಂಡರ್‌ಸ್ಕೋರ್.',
  loginId: 'ಬಳಕೆದಾರ ಹೆಸರು ಅಥವಾ ಇಮೇಲ್',
  noRecovery: 'ನಾವು ಇನ್ನೂ ಇಮೇಲ್ ಕಳುಹಿಸುವುದಿಲ್ಲ, ಆದ್ದರಿಂದ ಮರೆತ ಪಾಸ್‌ವರ್ಡ್ ಬದಲಿಸಲು ಆಗದು. ಅದನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಇಡಿ.',
  forgotLead: 'ನಿಮ್ಮ ಬಳಕೆದಾರ ಹೆಸರು ಅಥವಾ ಇಮೇಲ್ ನೀಡಿ. ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಆರಿಸುವ ಲಿಂಕ್ ಇಮೇಲ್ ಮಾಡುತ್ತೇವೆ.',
  forgotSent: 'ಖಾತೆ ಇದ್ದರೆ, ಅದರಲ್ಲಿರುವ ಇಮೇಲ್‌ಗೆ ರೀಸೆಟ್ ಲಿಂಕ್ ಬರುತ್ತಿದೆ. ಇದು 1 ಗಂಟೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ. ಸ್ಪ್ಯಾಮ್ ಫೋಲ್ಡರ್ ಕೂಡ ನೋಡಿ.',
  welcomeReady: (u) => `✓ ನಿಮ್ಮ ಖಾತೆ ಸಿದ್ಧ. ನಿಮ್ಮ ಬಳಕೆದಾರ ಹೆಸರು ${u}; ನಿಮ್ಮ ಇಮೇಲ್‌ನಿಂದಲೂ ಸೈನ್ ಇನ್ ಮಾಡಬಹುದು.`,
  emailOff: 'ಈ ಸೈಟ್‌ನಲ್ಲಿ ಇಮೇಲ್ ಲಿಂಕ್‌ಗಳು ಆಫ್ ಆಗಿವೆ. ನಿಮ್ಮ ಬಳಕೆದಾರ ಹೆಸರು ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್‌ನಿಂದ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
  charts: {
    title: 'ಜಾತಕದ ಆವೃತ್ತಿಗಳು',
    lead: 'ಈ ವ್ಯಕ್ತಿಗೆ ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚು ಜಾತಕ ಇಡಿ, ಉದಾ. ಬೇರೆ ಜನ್ಮ ಸಮಯದೊಂದಿಗೆ, ಅವುಗಳ ನಡುವೆ ಬದಲಿಸಿ.',
    inUse: 'ಬಳಕೆಯಲ್ಲಿದೆ',
    use: 'ಇದನ್ನು ಬಳಸಿ',
    add: 'ಇನ್ನೊಂದು ಜಾತಕ ಸೇರಿಸಿ',
    addTitle: (name) => `${name} ಅವರಿಗೆ ಇನ್ನೊಂದು ಜಾತಕ`,
    label: 'ಈ ಜಾತಕದ ಹೆಸರು',
    labelPlaceholder: 'ಉದಾ. ಆಸ್ಪತ್ರೆ ದಾಖಲೆಯ ಸಮಯ',
    save: 'ಜಾತಕ ಉಳಿಸಿ',
    remove: 'ತೆಗೆದುಹಾಕಿ',
    confirmRemove: (label) => `"${label}" ಜಾತಕ ತೆಗೆದುಹಾಕಬೇಕೆ? ಇದನ್ನು ಹಿಂಪಡೆಯಲಾಗದು.`,
    version: 'ಜಾತಕ',
    count: (n) => `${n} ಜಾತಕಗಳು`,
    main: 'ಮುಖ್ಯ ಜಾತಕ',
  },
};

const ta: LoginText = {
  username: 'பயனர் பெயர்',
  usernameHint: 'விருப்பத்தேர்வு. காலியாக விட்டால் உங்கள் மின்னஞ்சலில் இருந்து ஒன்றை உருவாக்குவோம். எழுத்துகள், எண்கள், புள்ளி, கோடு, அடிக்கோடு.',
  loginId: 'பயனர் பெயர் அல்லது மின்னஞ்சல்',
  noRecovery: 'நாங்கள் இன்னும் மின்னஞ்சல் அனுப்புவதில்லை, எனவே மறந்த கடவுச்சொல்லை மாற்ற முடியாது. அதைப் பாதுகாப்பாக வைத்திருங்கள்.',
  forgotLead: 'உங்கள் பயனர் பெயர் அல்லது மின்னஞ்சலை உள்ளிடுங்கள். புதிய கடவுச்சொல் தேர்ந்தெடுக்கும் இணைப்பை மின்னஞ்சல் செய்வோம்.',
  forgotSent: 'கணக்கு இருந்தால், அதில் உள்ள மின்னஞ்சலுக்கு மீட்டமைப்பு இணைப்பு வருகிறது. இது 1 மணி நேரம் வேலை செய்யும். ஸ்பேம் கோப்புறையையும் பாருங்கள்.',
  welcomeReady: (u) => `✓ உங்கள் கணக்கு தயார். உங்கள் பயனர் பெயர் ${u}; உங்கள் மின்னஞ்சல் மூலமும் உள்நுழையலாம்.`,
  emailOff: 'இந்தத் தளத்தில் மின்னஞ்சல் இணைப்புகள் நிறுத்தப்பட்டுள்ளன. உங்கள் பயனர் பெயர், கடவுச்சொல் மூலம் உள்நுழையுங்கள்.',
  charts: {
    title: 'ஜாதகப் பதிப்புகள்',
    lead: 'இவருக்கு ஒன்றுக்கு மேற்பட்ட ஜாதகங்களை வைத்திருங்கள், உதா. வேறு பிறந்த நேரத்துடன், அவற்றுக்கிடையே மாறுங்கள்.',
    inUse: 'பயன்பாட்டில்',
    use: 'இதைப் பயன்படுத்து',
    add: 'இன்னொரு ஜாதகம் சேர்',
    addTitle: (name) => `${name} அவர்களுக்கு இன்னொரு ஜாதகம்`,
    label: 'இந்த ஜாதகத்தின் பெயர்',
    labelPlaceholder: 'உதா. மருத்துவமனைப் பதிவின் நேரம்',
    save: 'ஜாதகத்தைச் சேமி',
    remove: 'நீக்கு',
    confirmRemove: (label) => `"${label}" ஜாதகத்தை நீக்கவா? இதைத் திரும்பப் பெற முடியாது.`,
    version: 'ஜாதகம்',
    count: (n) => `${n} ஜாதகங்கள்`,
    main: 'முதன்மை ஜாதகம்',
  },
};

export const LOGIN: Record<Locale, LoginText> = { en, hi, te, kn, ta };
