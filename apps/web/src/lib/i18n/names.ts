/**
 * Panchangam and chart names in each script (decision D17). Keys are the engine's
 * Tenglish spellings, in engine order; English shows the engine spelling itself.
 * Written from standard panchangam usage; a native reader should check each list.
 */
import type { Locale } from './index';

const words = (s: string) => s.trim().split(/\s+/);

const ENGINE = {
  rasi: words('Mesham Vrushabham Mithunam Karkatakam Simham Kanya Tula Vruschikam Dhanussu Makaram Kumbham Meenam'),
  nakshatra: words(`Ashwini Bharani Krittika Rohini Mrugasira Arudra Punarvasu Pushyami Aslesha Makha Pubba Uttara
    Hasta Chitta Swati Visakha Anuradha Jyeshta Moola Purvashadha Uttarashadha Shravanam Dhanishta Satabhisham
    Purvabhadra Uttarabhadra Revati`),
  tithi: words(`Padyami Vidiya Tadiya Chavithi Panchami Shashti Saptami Ashtami Navami Dashami Ekadashi Dwadashi
    Trayodashi Chaturdashi Pournami Amavasya`),
  yoga: words(`Vishkambha Preeti Ayushman Saubhagya Shobhana Atiganda Sukarma Dhruti Shoola Ganda Vruddhi Dhruva
    Vyaghata Harshana Vajra Siddhi Vyatipata Variyan Parigha Shiva Siddha Sadhya Shubha Shukla Brahma Aindra Vaidhruti`),
  karana: words('Bava Balava Kaulava Taitila Garaja Vanija Vishti Shakuni Chatushpada Nagava Kimstughna'),
  vara: words('Somavaaram Mangalavaaram Budhavaaram Guruvaaram Shukravaaram Shanivaaram Aadivaaram'),
  masa: words(`Chaitram Vaishakham Jyeshtham Ashadham Shravanam Bhadrapadam Ashwayujam Kartikam Margashiram Pushyam
    Maagham Phalgunam`),
  tamilMasa: words('Chithirai Vaikasi Aani Aadi Aavani Purattasi Aippasi Karthigai Margazhi Thai Maasi Panguni'),
  ruthu: words('Vasanta Greeshma Varsha Sharad Hemanta Shishira'),
  ayana: words('Uttarayanam Dakshinayanam'),
  graha: words('Ravi Chandrudu Kujudu Budhudu Guruvu Shukrudu Shani Rahuvu Ketuvu Lagnam'),
  samvatsara: words(`Prabhava Vibhava Shukla Pramoduta Prajotpatti Angirasa Shrimukha Bhava Yuva Dhatu Eeshwara
    Bahudhanya Pramadi Vikrama Vrusha Chitrabhanu Swabhanu Tarana Parthiva Vyaya Sarvajit Sarvadhari Virodhi Vikruti
    Khara Nandana Vijaya Jaya Manmatha Durmukhi Hevilambi Vilambi Vikari Sharvari Plava Shubhakrut Shobhakrut Krodhi
    Vishwavasu Parabhava Plavanga Keelaka Saumya Sadharana Virodhikrut Paridhavi Pramadeecha Ananda Rakshasa Nala
    Pingala Kalayukti Siddharthi Raudri Durmati Dundubhi Rudhirodgari Raktakshi Krodhana Akshaya`),
  tara: 'Janma|Sampat|Vipat|Kshema|Pratyak|Sadhana|Naidhana|Mitra|Parama Mitra'.split('|'),
};

export type NameKind = keyof typeof ENGINE;
type Table = Record<NameKind, string[]>;

const TABLES: Record<Exclude<Locale, 'en'>, Table> = {
  hi: {
    rasi: words('मेष वृषभ मिथुन कर्क सिंह कन्या तुला वृश्चिक धनु मकर कुंभ मीन'),
    nakshatra: words(`अश्विनी भरणी कृत्तिका रोहिणी मृगशिरा आर्द्रा पुनर्वसु पुष्य आश्लेषा मघा पूर्वाफाल्गुनी
      उत्तराफाल्गुनी हस्त चित्रा स्वाती विशाखा अनुराधा ज्येष्ठा मूल पूर्वाषाढ़ा उत्तराषाढ़ा श्रवण धनिष्ठा शतभिषा
      पूर्वाभाद्रपद उत्तराभाद्रपद रेवती`),
    tithi: words(`प्रतिपदा द्वितीया तृतीया चतुर्थी पंचमी षष्ठी सप्तमी अष्टमी नवमी दशमी एकादशी द्वादशी त्रयोदशी
      चतुर्दशी पूर्णिमा अमावस्या`),
    yoga: words(`विष्कम्भ प्रीति आयुष्मान सौभाग्य शोभन अतिगण्ड सुकर्मा धृति शूल गण्ड वृद्धि ध्रुव व्याघात हर्षण वज्र
      सिद्धि व्यतीपात वरीयान परिघ शिव सिद्ध साध्य शुभ शुक्ल ब्रह्म ऐन्द्र वैधृति`),
    karana: words('बव बालव कौलव तैतिल गर वणिज विष्टि शकुनि चतुष्पद नाग किंस्तुघ्न'),
    vara: words('सोमवार मंगलवार बुधवार गुरुवार शुक्रवार शनिवार रविवार'),
    masa: words('चैत्र वैशाख ज्येष्ठ आषाढ़ श्रावण भाद्रपद आश्विन कार्तिक मार्गशीर्ष पौष माघ फाल्गुन'),
    tamilMasa: words('चित्तिरै वैकासि आनि आडि आवणि पुरट्टासि ऐप्पसि कार्तिगै मार्गळि तै मासि पंगुनि'),
    ruthu: words('वसंत ग्रीष्म वर्षा शरद हेमंत शिशिर'),
    ayana: words('उत्तरायण दक्षिणायन'),
    graha: words('सूर्य चंद्र मंगल बुध गुरु शुक्र शनि राहु केतु लग्न'),
    samvatsara: words(`प्रभव विभव शुक्ल प्रमोद प्रजापति आंगिरस श्रीमुख भाव युवा धाता ईश्वर बहुधान्य प्रमाथी विक्रम वृष
      चित्रभानु स्वभानु तारण पार्थिव व्यय सर्वजित सर्वधारी विरोधी विकृति खर नंदन विजय जय मन्मथ दुर्मुख हेमलंबी
      विलंबी विकारी शार्वरी प्लव शुभकृत शोभकृत क्रोधी विश्वावसु पराभव प्लवंग कीलक सौम्य साधारण विरोधकृत परिधावी
      प्रमादी आनंद राक्षस नल पिंगल कालयुक्त सिद्धार्थी रौद्र दुर्मति दुंदुभि रुधिरोद्गारी रक्ताक्ष क्रोधन क्षय`),
    tara: 'जन्म|संपत|विपत|क्षेम|प्रत्यक|साधक|नैधन|मित्र|परम मित्र'.split('|'),
  },
  te: {
    rasi: words('మేషం వృషభం మిథునం కర్కాటకం సింహం కన్య తుల వృశ్చికం ధనుస్సు మకరం కుంభం మీనం'),
    nakshatra: words(`అశ్విని భరణి కృత్తిక రోహిణి మృగశిర ఆర్ద్ర పునర్వసు పుష్యమి ఆశ్లేష మఖ పుబ్బ ఉత్తర హస్త చిత్త
      స్వాతి విశాఖ అనూరాధ జ్యేష్ఠ మూల పూర్వాషాఢ ఉత్తరాషాఢ శ్రవణం ధనిష్ఠ శతభిషం పూర్వాభాద్ర ఉత్తరాభాద్ర రేవతి`),
    tithi: words(`పాడ్యమి విదియ తదియ చవితి పంచమి షష్ఠి సప్తమి అష్టమి నవమి దశమి ఏకాదశి ద్వాదశి త్రయోదశి
      చతుర్దశి పౌర్ణమి అమావాస్య`),
    yoga: words(`విష్కంభం ప్రీతి ఆయుష్మాన్ సౌభాగ్యం శోభనం అతిగండం సుకర్మ ధృతి శూలం గండం వృద్ధి ధ్రువం వ్యాఘాతం
      హర్షణం వజ్రం సిద్ధి వ్యతీపాతం వరీయాన్ పరిఘం శివం సిద్ధం సాధ్యం శుభం శుక్లం బ్రహ్మం ఐంద్రం వైధృతి`),
    karana: words('బవ బాలవ కౌలవ తైతుల గరజి వణిజ విష్టి శకుని చతుష్పాత్ నాగవం కింస్తుఘ్నం'),
    vara: words('సోమవారం మంగళవారం బుధవారం గురువారం శుక్రవారం శనివారం ఆదివారం'),
    masa: words('చైత్రం వైశాఖం జ్యేష్ఠం ఆషాఢం శ్రావణం భాద్రపదం ఆశ్వయుజం కార్తీకం మార్గశిరం పుష్యం మాఘం ఫాల్గుణం'),
    tamilMasa: words('చిత్తిరై వైకాసి ఆని ఆడి ఆవణి పురట్టాసి ఐప్పసి కార్తిగై మార్గళి తై మాసి పంగుని'),
    ruthu: words('వసంత గ్రీష్మ వర్ష శరద్ హేమంత శిశిర'),
    ayana: words('ఉత్తరాయణం దక్షిణాయనం'),
    graha: words('రవి చంద్రుడు కుజుడు బుధుడు గురువు శుక్రుడు శని రాహువు కేతువు లగ్నం'),
    samvatsara: words(`ప్రభవ విభవ శుక్ల ప్రమోదూత ప్రజోత్పత్తి ఆంగీరస శ్రీముఖ భావ యువ ధాత ఈశ్వర బహుధాన్య ప్రమాది
      విక్రమ వృష చిత్రభాను స్వభాను తారణ పార్థివ వ్యయ సర్వజిత్ సర్వధారి విరోధి వికృతి ఖర నందన విజయ జయ మన్మథ
      దుర్ముఖి హేవిళంబి విళంబి వికారి శార్వరి ప్లవ శుభకృత్ శోభకృత్ క్రోధి విశ్వావసు పరాభవ ప్లవంగ కీలక సౌమ్య
      సాధారణ విరోధికృత్ పరీధావి ప్రమాదీచ ఆనంద రాక్షస నల పింగళ కాళయుక్తి సిద్ధార్థి రౌద్రి దుర్మతి దుందుభి
      రుధిరోద్గారి రక్తాక్షి క్రోధన అక్షయ`),
    tara: 'జన్మ|సంపత్|విపత్|క్షేమ|ప్రత్యక్|సాధన|నైధన|మిత్ర|పరమ మిత్ర'.split('|'),
  },
  kn: {
    rasi: words('ಮೇಷ ವೃಷಭ ಮಿಥುನ ಕರ್ಕಾಟಕ ಸಿಂಹ ಕನ್ಯಾ ತುಲಾ ವೃಶ್ಚಿಕ ಧನು ಮಕರ ಕುಂಭ ಮೀನ'),
    nakshatra: words(`ಅಶ್ವಿನಿ ಭರಣಿ ಕೃತ್ತಿಕಾ ರೋಹಿಣಿ ಮೃಗಶಿರಾ ಆರ್ದ್ರಾ ಪುನರ್ವಸು ಪುಷ್ಯ ಆಶ್ಲೇಷಾ ಮಘಾ ಪೂರ್ವಾಫಾಲ್ಗುಣಿ
      ಉತ್ತರಾಫಾಲ್ಗುಣಿ ಹಸ್ತ ಚಿತ್ರಾ ಸ್ವಾತಿ ವಿಶಾಖಾ ಅನುರಾಧಾ ಜ್ಯೇಷ್ಠಾ ಮೂಲಾ ಪೂರ್ವಾಷಾಢಾ ಉತ್ತರಾಷಾಢಾ ಶ್ರವಣ ಧನಿಷ್ಠಾ ಶತಭಿಷಾ
      ಪೂರ್ವಾಭಾದ್ರಾ ಉತ್ತರಾಭಾದ್ರಾ ರೇವತಿ`),
    tithi: words(`ಪ್ರತಿಪದ ದ್ವಿತೀಯಾ ತೃತೀಯಾ ಚತುರ್ಥಿ ಪಂಚಮಿ ಷಷ್ಠಿ ಸಪ್ತಮಿ ಅಷ್ಟಮಿ ನವಮಿ ದಶಮಿ ಏಕಾದಶಿ ದ್ವಾದಶಿ ತ್ರಯೋದಶಿ
      ಚತುರ್ದಶಿ ಹುಣ್ಣಿಮೆ ಅಮಾವಾಸ್ಯೆ`),
    yoga: words(`ವಿಷ್ಕಂಭ ಪ್ರೀತಿ ಆಯುಷ್ಮಾನ್ ಸೌಭಾಗ್ಯ ಶೋಭನ ಅತಿಗಂಡ ಸುಕರ್ಮ ಧೃತಿ ಶೂಲ ಗಂಡ ವೃದ್ಧಿ ಧ್ರುವ ವ್ಯಾಘಾತ ಹರ್ಷಣ
      ವಜ್ರ ಸಿದ್ಧಿ ವ್ಯತೀಪಾತ ವರೀಯಾನ್ ಪರಿಘ ಶಿವ ಸಿದ್ಧ ಸಾಧ್ಯ ಶುಭ ಶುಕ್ಲ ಬ್ರಹ್ಮ ಐಂದ್ರ ವೈಧೃತಿ`),
    karana: words('ಬವ ಬಾಲವ ಕೌಲವ ತೈತಿಲ ಗರಜ ವಣಿಜ ವಿಷ್ಟಿ ಶಕುನಿ ಚತುಷ್ಪಾದ ನಾಗವ ಕಿಂಸ್ತುಘ್ನ'),
    vara: words('ಸೋಮವಾರ ಮಂಗಳವಾರ ಬುಧವಾರ ಗುರುವಾರ ಶುಕ್ರವಾರ ಶನಿವಾರ ಭಾನುವಾರ'),
    masa: words('ಚೈತ್ರ ವೈಶಾಖ ಜ್ಯೇಷ್ಠ ಆಷಾಢ ಶ್ರಾವಣ ಭಾದ್ರಪದ ಆಶ್ವಯುಜ ಕಾರ್ತಿಕ ಮಾರ್ಗಶಿರ ಪುಷ್ಯ ಮಾಘ ಫಾಲ್ಗುಣ'),
    tamilMasa: words('ಚಿತ್ತಿರೈ ವೈಕಾಸಿ ಆನಿ ಆಡಿ ಆವಣಿ ಪುರಟ್ಟಾಸಿ ಐಪ್ಪಸಿ ಕಾರ್ತಿಗೈ ಮಾರ್ಗಳಿ ತೈ ಮಾಸಿ ಪಂಗುನಿ'),
    ruthu: words('ವಸಂತ ಗ್ರೀಷ್ಮ ವರ್ಷ ಶರದ್ ಹೇಮಂತ ಶಿಶಿರ'),
    ayana: words('ಉತ್ತರಾಯಣ ದಕ್ಷಿಣಾಯನ'),
    graha: words('ರವಿ ಚಂದ್ರ ಕುಜ ಬುಧ ಗುರು ಶುಕ್ರ ಶನಿ ರಾಹು ಕೇತು ಲಗ್ನ'),
    samvatsara: words(`ಪ್ರಭವ ವಿಭವ ಶುಕ್ಲ ಪ್ರಮೋದೂತ ಪ್ರಜೋತ್ಪತ್ತಿ ಆಂಗೀರಸ ಶ್ರೀಮುಖ ಭಾವ ಯುವ ಧಾತು ಈಶ್ವರ ಬಹುಧಾನ್ಯ ಪ್ರಮಾಥಿ
      ವಿಕ್ರಮ ವೃಷ ಚಿತ್ರಭಾನು ಸ್ವಭಾನು ತಾರಣ ಪಾರ್ಥಿವ ವ್ಯಯ ಸರ್ವಜಿತ್ ಸರ್ವಧಾರಿ ವಿರೋಧಿ ವಿಕೃತಿ ಖರ ನಂದನ ವಿಜಯ ಜಯ ಮನ್ಮಥ
      ದುರ್ಮುಖಿ ಹೇವಿಳಂಬಿ ವಿಳಂಬಿ ವಿಕಾರಿ ಶಾರ್ವರಿ ಪ್ಲವ ಶುಭಕೃತ್ ಶೋಭಕೃತ್ ಕ್ರೋಧಿ ವಿಶ್ವಾವಸು ಪರಾಭವ ಪ್ಲವಂಗ ಕೀಲಕ ಸೌಮ್ಯ
      ಸಾಧಾರಣ ವಿರೋಧಿಕೃತ್ ಪರಿಧಾವಿ ಪ್ರಮಾದೀಚ ಆನಂದ ರಾಕ್ಷಸ ನಳ ಪಿಂಗಳ ಕಾಳಯುಕ್ತಿ ಸಿದ್ಧಾರ್ಥಿ ರೌದ್ರಿ ದುರ್ಮತಿ ದುಂದುಭಿ
      ರುಧಿರೋದ್ಗಾರಿ ರಕ್ತಾಕ್ಷಿ ಕ್ರೋಧನ ಅಕ್ಷಯ`),
    tara: 'ಜನ್ಮ|ಸಂಪತ್|ವಿಪತ್|ಕ್ಷೇಮ|ಪ್ರತ್ಯಕ್|ಸಾಧನ|ನೈಧನ|ಮಿತ್ರ|ಪರಮ ಮಿತ್ರ'.split('|'),
  },
  ta: {
    rasi: words('மேஷம் ரிஷபம் மிதுனம் கடகம் சிம்மம் கன்னி துலாம் விருச்சிகம் தனுசு மகரம் கும்பம் மீனம்'),
    nakshatra: words(`அசுவினி பரணி கார்த்திகை ரோகிணி மிருகசீரிடம் திருவாதிரை புனர்பூசம் பூசம் ஆயில்யம் மகம் பூரம்
      உத்திரம் அஸ்தம் சித்திரை சுவாதி விசாகம் அனுஷம் கேட்டை மூலம் பூராடம் உத்திராடம் திருவோணம் அவிட்டம் சதயம்
      பூரட்டாதி உத்திரட்டாதி ரேவதி`),
    tithi: words(`பிரதமை துவிதியை திருதியை சதுர்த்தி பஞ்சமி சஷ்டி சப்தமி அஷ்டமி நவமி தசமி ஏகாதசி துவாதசி திரயோதசி
      சதுர்த்தசி பௌர்ணமி அமாவாசை`),
    yoga: words(`விஷ்கம்பம் பிரீதி ஆயுஷ்மான் சௌபாக்கியம் சோபனம் அதிகண்டம் சுகர்மம் திருதி சூலம் கண்டம் விருத்தி துருவம்
      வியாகாதம் ஹர்ஷணம் வஜ்ரம் சித்தி வியதீபாதம் வரீயான் பரிகம் சிவம் சித்தம் சாத்தியம் சுபம் சுக்லம் பிரம்மம் ஐந்திரம்
      வைதிருதி`),
    karana: words('பவம் பாலவம் கௌலவம் தைதுலம் கரசை வணிசை பத்திரை சகுனி சதுஷ்பாதம் நாகவம் கிம்ஸ்துக்னம்'),
    vara: words('திங்கள் செவ்வாய் புதன் வியாழன் வெள்ளி சனி ஞாயிறு'),
    masa: words('சைத்ரம் வைசாகம் ஜ்யேஷ்டம் ஆஷாடம் ஸ்ராவணம் பாத்ரபதம் ஆஸ்வயுஜம் கார்த்திகம் மார்கசீர்ஷம் புஷ்யம் மாகம் பால்குனம்'),
    tamilMasa: words('சித்திரை வைகாசி ஆனி ஆடி ஆவணி புரட்டாசி ஐப்பசி கார்த்திகை மார்கழி தை மாசி பங்குனி'),
    ruthu: words('வசந்த கிரீஷ்ம வர்ஷ சரத் ஹேமந்த சிசிர'),
    ayana: words('உத்தராயணம் தட்சிணாயனம்'),
    graha: words('சூரியன் சந்திரன் செவ்வாய் புதன் குரு சுக்கிரன் சனி ராகு கேது லக்னம்'),
    samvatsara: words(`பிரபவ விபவ சுக்ல பிரமோதூத பிரசோற்பத்தி ஆங்கீரச ஸ்ரீமுக பவ யுவ தாது ஈஸ்வர வெகுதானிய பிரமாதி
      விக்கிரம விஷு சித்திரபானு சுபானு தாரண பார்த்திப விய சர்வசித்து சர்வதாரி விரோதி விக்ருதி கர நந்தன விஜய ஜய மன்மத
      துன்முகி ஹேவிளம்பி விளம்பி விகாரி சார்வரி பிலவ சுபகிருது சோபகிருது குரோதி விசுவாவசு பராபவ பிலவங்க கீலக சௌமிய
      சாதாரண விரோதகிருது பரிதாபி பிரமாதீச ஆனந்த ராட்சச நள பிங்கள காளயுக்தி சித்தார்த்தி ரௌத்திரி துன்மதி துந்துபி
      ருத்ரோத்காரி ரக்தாட்சி குரோதன அட்சய`),
    tara: 'ஜன்மம்|சம்பத்து|விபத்து|க்ஷேமம்|பிரத்யக்|சாதகம்|நைதனம்|மித்ரம்|பரம மித்ரம்'.split('|'),
  },
};

/** The name of an engine term in the given language, or the engine spelling when unknown. */
export function localName(locale: Locale, kind: NameKind, engineName: string): string {
  if (locale === 'en') return engineName;
  const i = ENGINE[kind].indexOf(engineName);
  return i >= 0 ? TABLES[locale][kind][i] : engineName;
}

