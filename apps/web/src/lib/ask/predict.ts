/**
 * Typed question -> life area, what is being asked, and which time (decision D32). No AI: word lists.
 * Runs in the browser, so the question itself is never sent anywhere.
 */
import type { AreaId } from '@/lib/predictions-types';

export type Topic = {
  id: string;
  area: AreaId;
  /** Dated events of the area this topic is about; empty means all of them. */
  events?: string[];
  /** Used only when the question asks "when", so a description is not followed by dates nobody asked for. */
  whenEvents?: string[];
  /** Labels of facts and meters, and kinds of statement, that answer it directly. */
  facts?: string[];
  meters?: string[];
  kinds?: string[];
  /** A list of the area that is the answer itself; a time in the question is then not looked up. */
  /** Only the `kinds` answer it: the area's other statements are about someone or something else. */
  only?: true;
  /** One yoga asked for by name, as it starts in the statement's kind. */
  yoga?: string;
  show?: 'later' | 'phases' | 'moves' | 'yogas';
  words: string[];
};

/**
 * Latin words match the start of a word (whole word when they end in "$"); a space means a phrase.
 * Other scripts match anywhere, because endings are joined to the word. Longer matches count for more.
 */
const T: Topic[] = [
  // career
  { id: 'job', area: 'career', events: ['job'], words: ['job', 'employ', 'placement', 'interview', 'offer letter', 'udyog', 'naukri', 'velai', 'hired', 'unemploy', 'laid off', 'layoff',
    'ఉద్యోగ', 'జాబ్', 'नौकरी', 'जॉब', 'ಉದ್ಯೋಗ', 'ಕೆಲಸ', 'வேலை'] },
  { id: 'promotion', area: 'career', events: ['promotion'], words: ['promot', 'hike', 'raise$', 'increment', 'recognition', 'appraisal', 'ప్రమోషన్', 'పదోన్నతి', 'प्रमोशन', 'पदोन्नति', 'तरक्की', 'ಬಡ್ತಿ', 'பதவி உயர்வு'] },
  { id: 'jobchange', area: 'career', events: ['change'], words: ['change job', 'change my job', 'job change', 'switch job', 'switch my job', 'new company', 'transfer', 'quit', 'resign', 'leave my job', 'left my job', 'leave my company', 'left my company', 'leaving my', 'leave this company', 'బదిలీ', 'ఉద్యోగం మార', 'तबादला', 'नौकरी बदल', 'ವರ್ಗಾವಣೆ', 'ಕೆಲಸ ಬದಲ', 'இடமாற்ற', 'வேலை மாற'] },
  { id: 'business', area: 'career', events: ['business'], facts: ['Job or business'], kinds: ['tag.business'], words: ['business', 'startup', 'start up', 'entrepreneur', 'shop$', 'vyapar', 'vyaapar', 'self employ', 'own company', 'వ్యాపార', 'व्यापार', 'बिजनेस', 'व्यवसाय', 'ವ್ಯಾಪಾರ', 'ವ್ಯವಹಾರ', 'வியாபார', 'தொழில்'] },
  { id: 'jobabroad', area: 'career', events: ['foreign'], kinds: ['tag.foreign'], words: ['onsite', 'job abroad', 'work abroad', 'foreign job', 'job in us', 'overseas job', 'h1b', 'విదేశీ ఉద్యోగ', 'విదేశాల్లో ఉద్యోగ', 'विदेश में नौकरी', 'ವಿದೇಶದಲ್ಲಿ ಕೆಲಸ', 'வெளிநாட்டு வேலை', 'வெளிநாட்டில் வேலை'] },
  { id: 'govt', area: 'career', events: ['govt'], kinds: ['tag.govt'], words: ['government job', 'govt', 'sarkari', 'civil service', 'upsc', 'group 1', 'public sector', 'bank job', 'ప్రభుత్వ', 'सरकारी', 'ಸರ್ಕಾರಿ', 'அரசு'] },
  { id: 'field', area: 'career', whenEvents: ['job'], facts: ['Work that suits you'], kinds: ['field', 'in10', 'sign.tenth'], words: ['which field', 'what field', 'which career', 'what career', 'career suit', 'suits me', 'job suit', 'which job', 'what job', 'what kind of work', 'kind of job', 'type of job', 'sort of job', 'kinds of job', 'type of work', 'which industry', 'which role', 'job role', 'e job', 'ye job', 'profession$', 'which work', 'ఏ రంగ', 'ఏ ఉద్యోగ', 'कौन सा क्षेत्र', 'कौन सी नौकरी', 'ಯಾವ ಕ್ಷೇತ್ರ', 'ಯಾವ ಕೆಲಸ', 'எந்த துறை', 'எந்த வேலை'] },
  { id: 'whichbiz', area: 'career', whenEvents: ['business'], facts: ['Work that suits you', 'Job or business'], kinds: ['field', 'tag.business'], words: ['which business', 'what business', 'type of business', 'kind of business', 'business suit', 'ఏ వ్యాపార', 'कौन सा व्यापार', 'कौन सा बिजनेस', 'ಯಾವ ವ್ಯಾಪಾರ', 'எந்த தொழில்', 'எந்த வியாபார'] },
  { id: 'jobvsbiz', area: 'career', facts: ['Job or business'], kinds: ['tag.service', 'tag.business'], words: ['job or business', 'business or job', 'job vs business', 'ఉద్యోగమా', 'नौकरी या', 'ಕೆಲಸವೋ', 'வேலையா'] },
  { id: 'career', area: 'career', words: ['career', 'success', 'work$', 'working', 'office', 'boss', 'profession', 'కెరీర్', 'వృత్తి', 'करियर', 'कैरियर', 'काम', 'ವೃತ್ತಿ', 'தொழில்'] },
  // money
  { id: 'money', area: 'money', words: ['money', 'wealth', 'rich', 'income', 'salary', 'financ', 'earn', 'saving', 'profit', 'dhanam', 'dabbu', 'paisa', 'panam', 'lottery', 'invest', 'stock', 'ధన', 'డబ్బు', 'ఆదాయ', 'జీతం', 'धन', 'पैसा', 'पैसे', 'आय$', 'ಹಣ', 'ಆದಾಯ', 'பணம்', 'பண', 'வருமான'] },
  // education
  { id: 'education', area: 'education', words: ['stud', 'educat', 'exam', 'college', 'university', 'school', 'degree', 'admission', 'marks$', 'course', 'masters', 'mba$', 'phd', 'btech', 'graduat', 'learn', 'vidya', 'chaduvu', 'padhai', 'padippu', 'చదువు', 'విద్య', 'పరీక్ష', 'पढ़ाई', 'शिक्षा', 'परीक्षा', 'ಓದು', 'ಶಿಕ್ಷಣ', 'ಪರೀಕ್ಷೆ', 'படிப்பு', 'கல்வி', 'தேர்வு'] },
  { id: 'whichstudy', area: 'education', whenEvents: ['education'], kinds: ['sign.mercury', 'in5', 'lord5'], words: ['what should i study', 'which course', 'what course', 'which subject', 'what subject', 'which degree', 'which stream', 'what to study', 'ఏ కోర్సు', 'ఏ చదువు', 'कौन सा कोर्स', 'क्या पढ़', 'ಯಾವ ಕೋರ್ಸ್', 'எந்த படிப்பு'] },
  // love
  { id: 'breakup', area: 'love', events: ['breakup', 'healing'], words: ['girlfriend left', 'boyfriend left', 'left me', 'ex$', 'breakup', 'break up', 'broke up', 'broken heart', 'heartbreak', 'heart break', 'separated', 'split up', 'dumped', 'బ్రేకప్', 'విడిపో', 'ब्रेकअप', 'ಬ್ರೇಕಪ್', 'பிரேக்கப்', 'பிரிந்த'] },
  { id: 'newlove', area: 'love', events: ['romance'], words: ['girlfriend', 'boyfriend', 'find love', 'fall in love', 'fell in love', 'new love', 'crush$', 'dating', 'single$', 'met someone', 'గర్ల్', 'బాయ్‌ఫ్రెండ్', 'गर्लफ्रेंड', 'बॉयफ्रेंड', 'ಗೆಳತಿ', 'காதலி', 'காதலன்'] },
  { id: 'commitment', area: 'love', events: ['commitment', 'deepening'], kinds: ['link5-7'], words: ['commit', 'propose', 'love become marriage', 'love turn into', 'serious relationship'] },
  { id: 'love', area: 'love', words: ['love$', 'loves', 'romance', 'romantic', 'relationship', 'prema', 'pyar', 'preeti', 'kadhal', 'ప్రేమ', 'प्यार', 'प्रेम', 'ಪ್ರೀತಿ', 'ಪ್ರೇಮ', 'காதல்'] },
  // marriage
  { id: 'wedding', area: 'marriage', events: ['marriage', 'meet'], facts: ['Timing'], kinds: ['tempo'], words: ['marri', 'marry', 'wedding', 'pelli', 'pellli', 'shaadi', 'shadi', 'kalyana', 'vivah', 'maduve', 'thirumana', 'engage', 'getting hitched', 'పెళ్లి', 'పెళ్ళి', 'వివాహ', 'కళ్యాణ', 'शादी', 'विवाह', 'ಮದುವೆ', 'ವಿವಾಹ', 'திருமண', 'கல்யாண'] },
  { id: 'loveorarranged', area: 'marriage', facts: ['Love or arranged'], kinds: ['type'], words: ['love or arrange', 'arranged or love', 'arrange or love', 'arranged marriage', 'arrange marriage', 'love marriage', 'intercaste', 'ప్రేమ పెళ్లి', 'ప్రేమ వివాహ', 'పెద్దలు కుదిర్చిన', 'लव मैरिज', 'प्रेम विवाह', 'अरेंज', 'ಪ್ರೇಮ ವಿವಾಹ', 'காதல் திருமண'] },
  { id: 'partner', area: 'marriage', whenEvents: ['meet', 'marriage'], facts: ["Partner's nature", "Partner's age", "Partner's work may be in", 'Partner may enjoy', 'Partner may come from', 'Likely to meet through'], kinds: ['partner', 'in7', 'lord7'], words: ['partner', 'spouse', 'husband', 'wife', 'bharta', 'bharya', 'life partner', 'soulmate', 'soul mate', 'జీవిత భాగస్వామి', 'భార్య', 'భర్త', 'पति', 'पत्नी', 'जीवनसाथी', 'ಹೆಂಡತಿ', 'ಗಂಡ', 'ಸಂಗಾತಿ', 'மனைவி', 'கணவ', 'துணை'] },
  { id: 'meetwhere', area: 'marriage', events: ['meet'], facts: ['Likely to meet through', 'Partner may come from'], kinds: ['meeting'], words: ['how will i meet', 'where will i meet', 'when will i meet', 'meet my partner', 'meet my husband', 'meet my wife', 'meet my future', 'meet my life'] },
  { id: 'marriedlife', area: 'marriage', meters: ['Harmony', 'Affection', 'Communication', 'In-laws', 'Money together', 'Luck after marriage'], kinds: ['karaka.Shukrudu', 'karaka.Guruvu'], words: ['problems in marriage', 'problem in marriage', 'problems in my marriage', 'marriage problem', 'face in marriage', 'married life', 'after marriage', 'marital', 'happy marriage', 'marriage be happy', 'marriage last', 'వైవాహిక', 'పెళ్లి తర్వాత', 'वैवाहिक', 'शादी के बाद', 'ವೈವಾಹಿಕ', 'திருமண வாழ்க்கை'] },
  { id: 'inlaws', area: 'marriage', meters: ['In-laws'], words: ['in-law', 'in law', 'inlaw', 'mother-in', 'అత్త', 'ससुराल', 'सास', 'ಅತ್ತೆ', 'மாமியார்'] },
  { id: 'kuja', area: 'marriage', kinds: ['kuja'], words: ['kuja', 'mangal', 'manglik', 'dosham', 'dosha', 'dosh$', 'chevvai', 'కుజ', 'దోష', 'मंगल', 'मांगलिक', 'दोष', 'ಕುಜ', 'ದೋಷ', 'செவ்வாய்', 'தோஷ'] },
  // family
  { id: 'children', area: 'family', events: ['children'], kinds: ['lord5', 'link2-5', 'link5-9'], words: ['child', 'kid$', 'kids', 'baby', 'son$', 'daughter', 'pregnan', 'santan', 'pillal', 'పిల్లల', 'సంతాన', 'కొడుకు', 'కూతురు', 'संतान', 'बच्चे', 'बच्चा', 'ಮಕ್ಕಳ', 'ಸಂತಾನ', 'குழந்தை', 'பிள்ளை'] },
  { id: 'family', area: 'family', events: ['family'], words: ['with my family', 'family', 'relative', 'kutumba', 'కుటుంబ', 'परिवार', 'ಕುಟುಂಬ', 'குடும்ப'] },
  // the areas added in D33
  { id: 'father', only: true, area: 'parents', kinds: ['lord9', 'in9', 'karaka.Ravi', 'tie6-9', 'link1-9'], words: ['my father', 'my dad', 'with my father', 'father$', 'dad$', 'nanna$', 'నాన్న', 'తండ్రి', 'पिता', 'पापा', 'ತಂದೆ', 'ಅಪ್ಪ', 'தந்தை', 'அப்பா'] },
  { id: 'mother', only: true, area: 'parents', kinds: ['lord4', 'in4', 'karaka.Chandrudu', 'tie4-8', 'link1-4'], words: ['my mother', 'my mom', 'with my mother', 'mother$', 'mom$', 'mum$', 'amma$', 'అమ్మ', 'తల్లి', 'माता', 'माँ', 'मां ', 'ತಾಯಿ', 'ಅಮ್ಮ', 'தாய்', 'அம்மா'] },
  { id: 'parents', area: 'parents', words: ['parents', 'with my parents', 'my elders', 'తల్లిదండ్రు', 'माता-पिता', 'माता पिता', 'ತಂದೆ ತಾಯಿ', 'பெற்றோர்'] },
  { id: 'siblings', only: true, area: 'friends', kinds: ['lord3', 'in3', 'karaka.Kujudu', 'tie3-6', 'tie3-12'], words: ['my brother', 'my sister', 'with my brother', 'with my sister', 'brother', 'sister', 'sibling', 'cousin', 'అన్న', 'తమ్ముడు', 'అక్క', 'చెల్లి', 'भाई', 'बहन', 'ಅಣ್ಣ', 'ತಂಗಿ', 'ಸಹೋದರ', 'சகோதர', 'அண்ணன்', 'தங்கை'] },
  { id: 'friends', area: 'friends', events: ['friends'], kinds: ['lord11', 'in11', 'karaka.Guruvu'], words: ['friends', 'my friend', 'friendship', 'friend$', 'social circle', 'network$', 'స్నేహ', 'मित्र', 'दोस्त', 'ಸ್ನೇಹಿತ', 'ಗೆಳೆಯ', 'நண்ப'] },
  { id: 'debt', only: true, area: 'rivals', events: ['debt'], kinds: ['tie2-6', 'karaka.Shani', 'in6'], words: ['debt', 'loan', 'emi$', 'emis$', 'borrow', 'repay', 'appu$', 'appulu', 'karz', 'అప్పు', 'రుణ', 'कर्ज', 'ऋण', 'लोन', 'ಸಾಲ', 'கடன்'] },
  { id: 'rivals', area: 'rivals', events: ['overcome'], words: ['enemy', 'enemies', 'rival', 'competitor', 'competition', 'court case', 'court', 'legal', 'lawsuit', 'case$', 'dispute', 'jealous', 'office politics', 'shatru', 'శత్రు', 'కోర్టు', 'పోటీ', 'शत्रु', 'दुश्मन', 'मुकदमा', 'कोर्ट', 'ಶತ್ರು', 'ಕೋರ್ಟ್', 'எதிரி', 'வழக்கு'] },
  { id: 'shared', only: true, area: 'change', events: ['shared'], kinds: ['lord8', 'in8', 'tie2-8'], words: ['inherit', 'inherit property', 'inherit land', 'inherit a house', 'inherited property', 'ancestral', 'ancestral property', 'ancestral house', 'family property', 'insurance', 'refund', 'settlement', 'పూర్వీకుల', 'వారసత్వ', 'विरासत', 'पैतृक', 'ಪಿತ್ರಾರ್ಜಿತ', 'பூர்வீக', 'பரம்பரை'] },
  { id: 'change', area: 'change', events: ['turn'], words: ['sudden', 'unexpected', 'turning point', 'big change', 'crisis', 'life change', 'ఆకస్మిక', 'మలుపు', 'अचानक', 'ಹಠಾತ್', 'திடீர்'] },
  { id: 'spending', area: 'money', events: ['spending'], kinds: ['savrule', 'tie2-12', 'tie11-12', 'karaka.Shukrudu'], words: ['spend', 'spending', 'expense', 'overspend', 'expenses', 'kharch', 'kharchu', 'ఖర్చు', 'खर्च', 'ಖರ್ಚು', 'செலவு'] },
  { id: 'luck', area: 'luck', events: ['luck'], words: ['my luck', 'am i lucky', 'luck$', 'fortune', 'adrustam', 'adrushtam', 'bhagya', 'kismat', 'అదృష్ట', 'భాగ్య', 'भाग्य', 'किस्मत', 'ಅದೃಷ್ಟ', 'அதிர்ஷ்ட'] },
  { id: 'faith', area: 'luck', events: ['pilgrimage'], kinds: ['lord12', 'in12', 'link9-12', 'link5-12'], words: ['spiritual', 'pilgrim', 'faith$', 'religio', 'meditat', 'bhakti', 'moksha', 'temple', 'yatra', 'tirtha', 'guru$', 'ఆధ్యాత్మిక', 'తీర్థ', 'భక్తి', 'आध्यात्म', 'तीर्थ', 'भक्ति', 'ಆಧ್ಯಾತ್ಮ', 'ತೀರ್ಥ', 'ஆன்மீக'] },
  { id: 'sadesati', area: 'now', facts: ['Sade Sati'], show: 'phases', words: ['sade sati', 'sadesati', 'sade sathi', 'sadhe sati', 'elinati', 'yelinati', 'ezharai', 'ashtama shani', 'ardhashtama', 'shani dosh', 'shani phase', 'ఏలినాటి', 'ఏల్నాటి', 'అష్టమ శని', 'साढ़े साती', 'साढ़ेसाती', 'साढे साती', 'ಸಾಡೇ ಸಾತಿ', 'ಏಳರಾಟ', 'ஏழரை'] },
  { id: 'stages', area: 'now', show: 'later', words: ['life stage', 'stages of my life', 'next mahadasa', 'next maha dasa', 'next mahadasha', 'next maha dasha', 'coming mahadasa', 'next dasa', 'next dasha', 'rest of my life', 'later in life', 'long term future', 'తర్వాత దశ', 'తదుపరి దశ', 'अगली महादशा', 'अगली दशा', 'ಮುಂದಿನ ದಶ', 'அடுத்த தசை'] },
  { id: 'moves', area: 'now', show: 'moves', words: ['jupiter transit', 'saturn transit', 'guru transit', 'shani transit', 'guru gochar', 'shani gochar', 'guru peyarchi', 'sani peyarchi', 'gochara', 'gochar', 'transit$', 'transits', 'గోచార', 'गोचर', 'ಗೋಚಾರ', 'பெயர்ச்சி'] },
  { id: 'rajayoga', area: 'character', show: 'yogas', yoga: 'Raja', words: ['raja yoga in my chart', 'raja yoga in my horoscope', 'raj yoga in my chart', 'raj yoga in my horoscope', 'raja yoga', 'raj yoga', 'rajayoga', 'raja yogam', 'రాజయోగ', 'రాజ యోగ', 'राजयोग', 'राज योग', 'ರಾಜಯೋಗ', 'ರಾಜ ಯೋಗ', 'ராஜயோக', 'ராஜ யோக'] },
  { id: 'dhanayoga', area: 'character', show: 'yogas', yoga: 'Dhana', words: ['dhana yoga in my chart', 'dhana yoga in my horoscope', 'dhan yoga in my chart', 'dhan yoga in my horoscope', 'dhana yoga', 'dhan yoga', 'dhanayoga', 'ధనయోగ', 'ధన యోగ', 'धन योग', 'धनयोग'] },
  { id: 'gajakesari', area: 'character', show: 'yogas', yoga: 'Gajakesari', words: ['gajakesari yoga in my chart', 'gajakesari yoga in my horoscope', 'gaja kesari yoga in my chart', 'gaja kesari yoga in my horoscope', 'gajkesari yoga in my chart', 'gajkesari yoga in my horoscope', 'gajakesari', 'gaja kesari', 'gajkesari', 'గజకేసరి', 'गजकेसरी', 'ಗಜಕೇಸರಿ', 'கஜகேசரி'] },
  { id: 'yogas', area: 'character', show: 'yogas', words: ['yogas', 'which yoga', 'what yoga', 'any yoga', 'yoga in my chart', 'yoga in my horoscope', 'yogam', 'యోగాలు', 'యోగం', 'कौन सा योग', 'ಯೋಗಗಳು', 'யோகங்கள்'] },
  { id: 'kalasarpa', area: 'character', facts: ['Kalasarpa'], words: ['kalasarpa', 'kala sarpa', 'kaal sarp', 'kalsarp', 'kaalsarp', 'sarpa dosh', 'కాలసర్ప', 'కాల సర్ప', 'कालसर्प', 'काल सर्प', 'ಕಾಲಸರ್ಪ', 'காலசர்ப்ப', 'கால சர்ப்ப'] },
  // home
  { id: 'property', area: 'home', events: ['property'], kinds: ['lord4', 'karaka.Kujudu', 'in4'], words: ['house$', 'home$', 'flat$', 'apartment', 'property', 'land$', 'plot$', 'real estate', 'illu$', 'gruha', 'ఇల్లు', 'ఇంటి', 'స్థల', 'ఆస్తి', 'घर', 'मकान', 'जमीन', 'संपत्ति', 'ಮನೆ', 'ಆಸ್ತಿ', 'ಜಮೀನು', 'வீடு', 'வீட்டு', 'நிலம்', 'சொத்து'] },
  { id: 'vehicle', area: 'home', events: ['vehicle'], kinds: ['karaka.Shukrudu'], words: ['vehicle', 'car$', 'cars$', 'bike', 'scooter', 'vahan', 'వాహన', 'కారు', 'బైక్', 'वाहन', 'गाड़ी', 'कार$', 'ವಾಹನ', 'ಕಾರು', 'வாகன', 'கார்'] },
  // health, travel, character, period
  { id: 'health', area: 'health', words: ['health', 'energy', 'sleep', 'fitness', 'stress', 'tired', 'weight$', 'arogya', 'wellbeing', 'well-being', 'ఆరోగ్య', 'నిద్ర', 'स्वास्थ्य', 'सेहत', 'नींद', 'ಆರೋಗ್ಯ', 'ನಿದ್ರೆ', 'ஆரோக்கிய', 'உடல்நல', 'தூக்க'] },
  { id: 'abroad', area: 'travel', events: ['abroad'], kinds: ['lord12', 'in12', 'link9-12', 'link1-12', 'link4-12'], words: ['abroad', 'which city', 'which place', 'where should i live', 'where will i live', 'which country', 'country', 'countries', 'foreign', 'overseas', 'visa', 'settle in', 'immigra', 'green card', 'videsh', 'go to us$', 'go to usa', 'move to', 'moved to', 'settled in', 'shifted to', 'విదేశ', 'విదేశాల', 'विदेश', 'ವಿದೇಶ', 'வெளிநாட'] },
  { id: 'travel', area: 'travel', events: ['travel'], words: ['travel', 'trip', 'journey', 'tour$', 'ప్రయాణ', 'యాత్ర', 'यात्रा', 'सफर', 'ಪ್ರಯಾಣ', 'ಯಾತ್ರೆ', 'பயண'] },
  { id: 'character', area: 'character', words: ['character', 'personality', 'my nature', 'my strength', 'my weakness', 'what kind of person', 'about me', 'who am i', 'స్వభావ', 'వ్యక్తిత్వ', 'स्वभाव', 'व्यक्तित्व', 'ಸ್ವಭಾವ', 'ವ್ಯಕ್ತಿತ್ವ', 'குணம்', 'இயல்பு'] },
  { id: 'now', area: 'now', words: ['best year', 'year is best', 'year is good', 'year is lucky', 'best for me', 'happy$', 'happiness', 'lucky', 'current period', 'present period', 'this period', 'my future', 'future$', 'prediction', 'predict', 'my life', 'my time', 'good time', 'bad time', 'going on in my life', 'happen', 'my year', 'phalit', 'ఫలిత', 'భవిష్యత్', 'కాలం', 'भविष्य', 'समय', 'ಭವಿಷ್ಯ', 'ಸಮಯ', 'எதிர்கால', 'நேரம்'] },
];

export const TOPICS: Record<string, Topic> = Object.fromEntries(T.map((t) => [t.id, t]));

export const isLatin = (w: string) => /^[\x00-\x7f]+$/.test(w);
const words = (q: string) => q.split(/[^a-z0-9'-]+/).filter(Boolean);

/** One typo is forgiven in words of six letters or more ("carreer", "marrige"). */
function near(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

/** Whether the question has this word; `q` is lower-case with single spaces. */
export function hasWord(q: string, w: string): boolean {
  const whole = w.endsWith('$');
  const k = whole ? w.slice(0, -1) : w;
  if (!isLatin(k)) return whole ? new RegExp(`(^|[\\s?.,!।])${k}($|[\\s?.,!।])`).test(q) : q.includes(k);
  if (k.includes(' ')) return ` ${words(q).join(' ')}`.includes(` ${k}`);
  return words(q).some((x) => (whole ? x === k || x === `${k}'s` : x.startsWith(k)));
}

export function findTopic(question: string): Topic | null {
  const q = question.toLowerCase().replace(/\s+/g, ' ').trim();
  let best: Topic | null = null;
  let top = 0;
  for (const t of T) {
    // The longest match says most: "love marriage" beats "love"; more matches break a tie.
    const hit = t.words.filter((w) => hasWord(q, w)).map((w) => w.replace('$', '').length * (isLatin(w) ? 1 : 1.5));
    const s = hit.length ? Math.max(...hit) + hit.length * 0.1 - (t.id === 'now' ? 6 : 0) - (t.id === 'career' || t.id === 'love' ? 1 : 0) : -99;
    if (s > (best ? top : -99)) { best = t; top = s; }
  }
  if (best) return best;
  const ws = words(q).filter((x) => x.length >= 5);
  return T.find((t) => t.words.some((w) => isLatin(w) && !w.includes(' ') && w.length >= 6 && ws.some((x) => near(x, w.replace('$', '')) || near(x.slice(0, w.length + 1), w) || near(x.slice(0, w.length), w)))) ?? null;
}

/** Details of the partner: any partner word (or "her", "him" after a marriage answer) with one of these. */
const PARTNER: (Topic & { words: string[] })[] = [
  { id: 'partnerwork', area: 'marriage', whenEvents: ['meet', 'marriage'], facts: ["Partner's work may be in"], kinds: ['partner'], words: ['work', 'job', 'profession', 'career', 'do for', 'earn', 'rich', 'salary', 'business', 'employ', 'udyog', 'ఉద్యోగ', 'नौकरी', 'काम', 'ಕೆಲಸ', 'வேலை'] },
  { id: 'partnerfrom', area: 'marriage', whenEvents: ['meet', 'marriage'], facts: ['Partner may come from', 'Likely to meet through'], kinds: ['meeting'], words: ['from', 'where', 'direction', 'distance', 'which place', 'which city', 'country', 'abroad', 'foreign', 'ఎక్కడ', 'कहाँ', 'कहां', 'ಎಲ್ಲಿ', 'எங்க'] },
  { id: 'partnerage', area: 'marriage', whenEvents: ['meet', 'marriage'], facts: ["Partner's age"], kinds: ['age'], words: ['age$', 'older', 'younger', 'elder', 'age gap', 'వయస', 'उम्र', 'ವಯಸ್ಸು', 'வயது'] },
  { id: 'partnerlikes', area: 'marriage', whenEvents: ['meet', 'marriage'], facts: ['Partner may enjoy', "Partner's nature"], kinds: ['partner'], words: ['hobb', 'interest', 'enjoy', 'like to do', 'ఇష్ట', 'शौक', 'ಹವ್ಯಾಸ', 'பொழுதுபோக்கு'] },
  { id: 'partnerlooks', area: 'marriage', whenEvents: ['meet', 'marriage'], facts: ["Partner's nature"], kinds: ['partner'], words: ['look', 'looks', 'beautiful', 'handsome', 'pretty', 'tall$', 'height', 'appearance', 'fair$', 'complexion', 'అంద', 'सुंदर', 'ಸುಂದರ', 'அழக'] },
];
for (const t of PARTNER) TOPICS[t.id] = t;
const THEM = ['he$', 'she$', 'him$', 'her$', 'his$', 'they$', 'them$', 'their$'];
const MEET = ['when will i meet', 'how will i meet', 'where will i meet', 'meet my'];

/** Narrows a question about the partner to the detail asked for; other topics pass through. */
export function narrow(question: string, topic: Topic | null, last: Topic | null): Topic | null {
  const q = question.toLowerCase().replace(/\s+/g, ' ').trim();
  const partner = TOPICS.partner.words.some((w) => hasWord(q, w));
  const them = last?.area === 'marriage' && THEM.some((w) => hasWord(q, w));
  if (!partner && !them) return topic;
  // In-laws or children named next to the partner are what the question is about.
  for (const id of ['inlaws', 'children']) if (TOPICS[id].words.some((w) => hasWord(q, w))) return TOPICS[id];
  if (MEET.some((w) => hasWord(q, w)) || (topic && ['meetwhere', 'marriedlife', 'inlaws', 'kuja', 'breakup', 'children', 'wedding', 'loveorarranged'].includes(topic.id))) return topic;
  return PARTNER.find((t) => t.words.some((w) => hasWord(q, w))) ?? TOPICS.partner;
}

/** An exact name, number, count or place cannot be read from a chart: the answer says so first. */
const EXACT = ['company', 'how many', 'how much', 'lucky number', 'lottery', 'name of', 'name$', 'which city', 'which place', 'which country', 'exact', 'what date', 'which date', 'rank$', 'ఎన్ని', 'ఎంత ', 'कितने', 'कितना', 'कितनी', 'ಎಷ್ಟು', 'எத்தனை', 'எவ்வளவு'];
export const wantsExact = (question: string) => EXACT.some((w) => hasWord(question.toLowerCase().replace(/\s+/g, ' ').trim(), w));

// ------------------------------------------------------------------ time
export type When = { from: string; to: string } | { age: number };
export type Asked = {
  when: When | null; past: boolean; asksWhen: boolean;
  /** "How" and "what" questions want a description, not a yes or no. */
  open: boolean;
};
const OPEN = /^(and |so |but )?(how|what|which|why|tell|describe|explain)\b/;
const OPEN_OTHER = ['ela$', 'ఎలా', 'ఏమి', 'ఏ ', 'कैसा', 'कैसी', 'कैसे', 'क्या हो', 'ಹೇಗ', 'ಏನ', 'எப்படி', 'என்ன'];

const MONTHS: string[][] = [
  ['jan', 'january', 'జనవరి', 'जनवरी', 'ಜನವರಿ', 'ஜனவரி'], ['feb', 'february', 'ఫిబ్రవరి', 'फरवरी', 'ಫೆಬ್ರವರಿ', 'பிப்ரவரி'],
  ['mar', 'march', 'మార్చి', 'मार्च', 'ಮಾರ್ಚ್', 'மார்ச்'], ['apr', 'april', 'ఏప్రిల్', 'अप्रैल', 'ಏಪ್ರಿಲ್', 'ஏப்ரல்'],
  ['may', 'మే ', 'मई', 'ಮೇ ', 'மே '], ['jun', 'june', 'జూన్', 'जून', 'ಜೂನ್', 'ஜூன்'],
  ['jul', 'july', 'జూలై', 'जुलाई', 'ಜುಲೈ', 'ஜூலை'], ['aug', 'august', 'ఆగస్టు', 'अगस्त', 'ಆಗಸ್ಟ್', 'ஆகஸ்ட்'],
  ['sep', 'sept', 'september', 'సెప్టెంబర్', 'सितंबर', 'ಸೆಪ್ಟೆಂಬರ್', 'செப்டம்பர்'], ['oct', 'october', 'అక్టోబర్', 'अक्टूबर', 'ಅಕ್ಟೋಬರ್', 'அக்டோபர்'],
  ['nov', 'november', 'నవంబర్', 'नवंबर', 'ನವೆಂಬರ್', 'நவம்பர்'], ['dec', 'december', 'డిసెంబర్', 'दिसंबर', 'ಡಿಸೆಂಬರ್', 'டிசம்பர்'],
];
const PAST = ['did', 'was$', 'were', 'had$', 'happened', 'got$', 'broke', 'lost', 'ago', 'past$', 'previous', 'earlier', 'before$', 'met$', 'joined', 'last year', 'last month', 'married in', 'left$', 'fell',
  'జరిగింది', 'గత ', 'గతంలో', 'వచ్చింది', 'అయింది', 'हुआ', 'हुई', 'पिछले', 'मिली थी', 'मिला था', 'पहले', 'ಆಯಿತು', 'ಕಳೆದ', 'ಹಿಂದೆ', 'நடந்த', 'கடந்த', 'கிடைத்த'];
const WILL = ['will', 'going to', 'next', 'upcoming', 'coming', 'can i', 'should'];
const WHEN = ['when', 'which year', 'what year', 'which month', 'how long', 'how soon', 'eppudu', 'eppud', 'kab$', 'yavaga', 'eppo', 'what time', 'dates', 'ఎప్పుడు', 'कब', 'ಯಾವಾಗ', 'எப்போ', 'எப்பொழுது'];
const LAST_YEAR = ['last year', 'previous year', 'గత సంవత్సర', 'గత ఏడాది', 'पिछले साल', 'ಕಳೆದ ವರ್ಷ', 'கடந்த ஆண்டு', 'போன வருஷ'];
const THIS_YEAR = ['this year', 'ఈ సంవత్సర', 'ఈ ఏడాది', 'इस साल', 'ಈ ವರ್ಷ', 'இந்த ஆண்டு', 'இந்த வருஷ'];
const NEXT_YEAR = ['next year', 'coming year', 'వచ్చే సంవత్సర', 'వచ్చే ఏడాది', 'अगले साल', 'ಮುಂದಿನ ವರ್ಷ', 'அடுத்த ஆண்டு', 'அடுத்த வருஷ'];

const pad = (n: number) => String(n).padStart(2, '0');
const lastDay = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const year = (y: number, z = y) => ({ from: `${y}-01-01`, to: `${z}-12-31` });
const month = (y: number, m: number) => ({ from: `${y}-${pad(m)}-01`, to: `${y}-${pad(m)}-${pad(lastDay(y, m))}` });
/** `n` months from the month of `today` (negative: before). */
const shift = (today: string, n: number) => {
  const i = Number(today.slice(0, 4)) * 12 + Number(today.slice(5, 7)) - 1 + n;
  return [Math.floor(i / 12), (((i % 12) + 12) % 12) + 1] as const;
};
const NUM: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const num = (s: string) => NUM[s] ?? Number(s);

export function readTime(question: string, today: string): Asked {
  const q = question.toLowerCase().replace(/\s+/g, ' ').trim();
  const any = (ws: string[]) => ws.some((w) => hasWord(q, w));
  const asksWhen = any(WHEN) && !/\bwhen i was\b/.test(q);
  const open = OPEN.test(q) && !/^what about\b/.test(q) || any(OPEN_OTHER);
  let past = any(PAST) && !any(WILL);
  let when: When | null = null;
  const y0 = Number(today.slice(0, 4));
  let m: RegExpMatchArray | null;

  // "I was born on 1 May 1990" is about the birth, not a time to look at.
  if (/\b(born|birth|dob)\b/.test(q)) return { when: null, past, asksWhen, open };

  const iso = q.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
  const dmy = q.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})\b/);
  const day = iso ? [Number(iso[1]), Number(iso[2]), Number(iso[3])] : dmy ? [Number(dmy[3]), Number(dmy[2]), Number(dmy[1])] : null;
  const years = [...q.matchAll(/(?<!\d)(19\d\d|20\d\d)(?!\d)/g)].map((x) => Number(x[1]));
  const months = MONTHS.flatMap((names, i) => (names.some((n) => (isLatin(n) ? new RegExp(`\\b${n}\\b`).test(q) : `${q} `.includes(n))) ? [i + 1] : []))
    // "may" is usually the verb unless a year, "in", "last" or "next" comes with it.
    .filter((n) => n !== 5 || !/\bmay\b/.test(q) || /\b(in|last|next|since|of|during|\d{1,2}) may\b|\bmay (of )?\d{4}\b/.test(q));

  if (day && day[1] >= 1 && day[1] <= 12 && day[2] >= 1 && day[2] <= lastDay(day[0], day[1])) {
    const d = `${day[0]}-${pad(day[1])}-${pad(day[2])}`;
    when = { from: d, to: d };
  } else if (years.length && months.length === 2 && years.length <= 2) {
    const [a, b] = [Math.min(...years), Math.max(...years)];
    when = { from: month(a, years.length === 2 ? months[0] : Math.min(...months)).from, to: month(b, years.length === 2 ? months[1] : Math.max(...months)).to };
    if (when.from > when.to) when = year(a, b);
  } else if (years.length && months.length === 1) {
    when = month(years[0], months[0]);
  } else if (years.length) {
    when = /\b(since|after)\b/.test(q) && years[0] < y0 ? { from: `${years[0]}-01-01`, to: today }
      : /\bafter\b/.test(q) ? year(years[0] + 1, years[0] + 3)
      : /\b(before|by)\b/.test(q) && years[0] > y0 ? { from: today, to: `${years[0] - (/\bbefore\b/.test(q) ? 1 : 0)}-12-31` } : year(Math.min(...years), Math.max(...years));
  } else if ((m = q.match(/\b(?:at|when i was|at age|at the age of|age|turn|turned) (\d{1,2})\b/)) || (m = q.match(/\b(\d{1,2}) years old\b/))) {
    when = { age: Number(m[1]) };
  } else if ((m = q.match(/\b(\d{1,2}|an?|one|two|three|four|five|six|seven|eight|nine|ten) (year|month)s? (ago|back)\b/))) {
    when = m[2] === 'year' ? year(y0 - num(m[1])) : month(...shift(today, -num(m[1])));
    past = true;
  } else if ((m = q.match(/\b(?:last|past) (\d{1,2}|two|three|four|five|six) (year|month)s?\b/))) {
    when = { from: month(...shift(today, -num(m[1]) * (m[2] === 'year' ? 12 : 1))).from, to: today };
    past = true;
  } else if ((m = q.match(/\b(?:in|within|next|coming) (?:the )?(?:next )?(\d{1,2}|two|three|four|five|six) (year|month)s?\b/))) {
    when = { from: today, to: month(...shift(today, num(m[1]) * (m[2] === 'year' ? 12 : 1))).to };
  } else if (months.length) {
    const at = (y: number) => month(y, months[0]);
    when = past ? (at(y0).from <= today ? at(y0) : at(y0 - 1)) : at(y0).to >= today ? at(y0) : at(y0 + 1);
  } else if (any(LAST_YEAR)) { when = year(y0 - 1); past = true;
  } else if (any(NEXT_YEAR)) when = year(y0 + 1);
  else if (any(THIS_YEAR)) when = past ? { from: `${y0}-01-01`, to: today } : year(y0);
  else if (hasWord(q, 'last month')) { when = month(...shift(today, -1)); past = true;
  } else if (hasWord(q, 'next month')) when = month(...shift(today, 1));
  else if (hasWord(q, 'this month')) when = month(...shift(today, 0));

  if (when && 'from' in when) past = when.to < today || (when.from < today && past);
  return { when, past, asksWhen, open };
}

/** An age becomes the year between two birthdays. */
export function toRange(when: When, birth: string): { from: string; to: string } {
  if ('from' in when) return when;
  const start = Date.UTC(Number(birth.slice(0, 4)) + when.age, Number(birth.slice(5, 7)) - 1, Number(birth.slice(8, 10)));
  const end = Date.UTC(Number(birth.slice(0, 4)) + when.age + 1, Number(birth.slice(5, 7)) - 1, Number(birth.slice(8, 10)) - 1);
  return { from: new Date(start).toISOString().slice(0, 10), to: new Date(end).toISOString().slice(0, 10) };
}
