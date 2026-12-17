/**
 * Text of the dasa pros-and-cons section (decision D22) in the five site languages.
 * House meanings follow rules.md §8, worded within requirements §8 (no longevity, illness or divorce verdicts).
 * Graha and rasi names come in already translated. A native reader should check each language.
 */
import type { Locale } from './index';

export type DasaTone = 'favourable' | 'mixed' | 'effort';

type FactorText = {
  lagna_lord: (g: string) => string;
  yogakaraka: (g: string, h: string) => string;
  trikona_lord: (g: string, h: string) => string;
  dusthana_lord: (g: string, h: string) => string;
  viparita_raja: (g: string, h: string, yoga: string) => string;
  kendradhipatya: (g: string, h: string) => string;
  in_kendra_trikona: (h: string) => string;
  in_11: () => string;
  in_dusthana: (h: string) => string;
  strong_d1: (dignity: string) => string;
  neecha_d1: () => string;
  shatru_d1: () => string;
  vargottama: () => string;
  strong_d9: (rasi: string, exalted: boolean) => string;
  neecha_d9: (rasi: string) => string;
  combust: (light: boolean) => string;
  vakram: () => string;
  node_dispositor: (g: string, h: string) => string;
  ad_kendra_trikona: (n: string) => string;
  ad_dusthana: (n: string) => string;
  ad_other: (n: string) => string;
  natural_friends: () => string;
  same_lord: () => string;
  pd_kendra_trikona: (n: string) => string;
  pd_dusthana: (n: string) => string;
  pd_other: (n: string) => string;
  pd_same_lord: () => string;
};

type DasaDict = {
  title: string;
  lead: string;
  maha: (lord: string) => string;
  antar: (lord: string) => string;
  range: (from: string, to: string) => string;
  tone: Record<DasaTone, string>;
  toneLine: Record<DasaTone, string>;
  areas: string;
  supports: string;
  watch: string;
  notes: string;
  none: string;
  score: (s: string) => string;
  disclaimer: string;
  ord: (n: number) => string;
  house: Record<number, string>;
  f: FactorText;
  pageTitle: string;
  pageLead: string;
  chartLink: string;
  nowTitle: string;
  nowLine: (maha: string, antar: string, praty: string | null) => string;
  untilLine: (maha: string, antar: string, praty: string | null) => string;
  friendship: (maha: string, antar: string, mahaSees: string, antarSees: string) => string;
  view: { friend: string; neutral: string; enemy: string };
  nodeFriendship: string;
  pdTitle: (antar: string) => string;
  pdLead: string;
  cols: { lord: string; from: string; to: string; length: string; tone: string };
  nowBadge: string;
  theme: string;
  karaka: Record<string, string>;
  bringsLabel: string;
  inChart: string;
  careLabel: string;
  lordText: Record<string, { focus: string; brings: string; care: string }>;
  duration: (y: number, m: number, d: number) => string;
  fullTables: string;
  noPeriod: string;
};

const enOrd = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;

const en: DasaDict = {
  title: 'Your current periods: what they bring',
  lead: 'Worked out from your chart with the classical dasa rules. These are tendencies, not predictions of events.',
  maha: (l) => `${l} maha dasa`,
  antar: (l) => `${l} antar dasa (bhukti)`,
  range: (a, b) => `${a} – ${b}`,
  tone: { favourable: 'Favourable', mixed: 'Mixed', effort: 'Needs effort' },
  toneLine: {
    favourable: 'Generally supportive: a good time to build on these areas.',
    mixed: 'A mix of support and effort: steady work pays off.',
    effort: 'Progress comes with effort here: patience and planning help.',
  },
  areas: 'Areas of life it brings up',
  supports: 'Supports',
  watch: 'Watch for',
  notes: 'Also note',
  none: '—',
  score: (s) => `Score ${s}: +1 for each support, −1 for each caution. +2 or more is favourable, −2 or less needs effort.`,
  disclaimer: 'General tendencies from the birth chart, following classical Parashari rules. They do not predict specific events. For important decisions, consult a qualified astrologer.',
  ord: enOrd,
  house: {
    1: 'self, nature and overall direction', 2: 'family, speech and savings', 3: 'courage, effort, siblings and short travel',
    4: 'home, mother, property and peace of mind', 5: 'children, intellect and past merit', 6: 'competition, debts, service and health care',
    7: 'spouse, partnerships and business', 8: 'sudden changes, research and inheritance', 9: 'fortune, father, teachers and higher learning',
    10: 'career, status and work', 11: 'gains, income and wishes', 12: 'expenses, foreign lands and rest',
  },
  f: {
    lagna_lord: (g) => `${g} rules your lagnam (1st house): the period centres on you and your direction.`,
    yogakaraka: (g, h) => `${g} is your yogakaraka (rules houses ${h}, a kendra and a trikona): the most supportive lordship.`,
    trikona_lord: (g, h) => `${g} rules house ${h}, a trikona: fortune and merit support it.`,
    dusthana_lord: (g, h) => `${g} rules house ${h} (one of 6, 8, 12): effort and obstacles in those matters.`,
    viparita_raja: (g, h, y) => `${g} rules house ${h} and sits in 6, 8 or 12 (${y}): rise after difficulty.`,
    kendradhipatya: (g, h) => `${g}, a natural benefic, rules kendra house ${h}: its kindness is reduced (kendradhipatya dosham).`,
    in_kendra_trikona: (h) => `Sits in the ${h} house, a kendra or trikona: results come out readily.`,
    in_11: () => 'Sits in the 11th house: supports gains and wishes.',
    in_dusthana: (h) => `Sits in the ${h} house (one of 6, 8, 12): results need effort.`,
    strong_d1: (d) => `Strong by sign (${d}).`,
    neecha_d1: () => 'Neecha (debilitated) by sign: weaker results, unless the weakness is cancelled.',
    shatru_d1: () => 'In an unfriendly sign (Shatru kshetram): somewhat weaker results.',
    vargottama: () => 'Vargottama (same sign in D1 and D9): steady results.',
    strong_d9: (r, ex) => `${ex ? 'Exalted' : 'In its own sign'} in the navamsa (D9, ${r}): strengthens the results.`,
    neecha_d9: (r) => `Neecha in the navamsa (D9, ${r}): weakens the results.`,
    combust: (light) => `Close to Ravi (combust): results may be weaker or delayed${light ? '; counted lightly for Budhudu, who is always near Ravi' : ''}.`,
    vakram: () => 'Retrograde: results often come after repeated effort or revisiting.',
    node_dispositor: (g, h) => `Rahuvu and Ketuvu give the results of the lord of their sign, here ${g} (rules houses ${h}).`,
    ad_kendra_trikona: (n) => `Sits ${n} from the maha dasa lord (a kendra or trikona): the two periods work together smoothly.`,
    ad_dusthana: (n) => `Sits ${n} from the maha dasa lord (6, 8 or 12): some friction between the two periods.`,
    ad_other: (n) => `Sits ${n} from the maha dasa lord: neither smooth nor difficult.`,
    natural_friends: () => 'The two lords are natural friends: this helps.',
    same_lord: () => 'Same lord as the maha dasa: its own sub-period.',
    pd_kendra_trikona: (n) => `Sits ${n} from the antar dasa lord (a kendra or trikona): fits smoothly into the antar dasa.`,
    pd_dusthana: (n) => `Sits ${n} from the antar dasa lord (6, 8 or 12): some friction within the antar dasa.`,
    pd_other: (n) => `Sits ${n} from the antar dasa lord: neither smooth nor difficult.`,
    pd_same_lord: () => 'Same lord as the antar dasa: its own sub-period.',
  },
  pageTitle: 'Your Dasas',
  pageLead: 'Your current Vimshottari periods and what each one tends to bring, worked out from your own chart with the classical dasa rules.',
  chartLink: 'What do your current periods bring? See Dasas →',
  nowTitle: 'Right now',
  nowLine: (m, a, p) => `${m} maha dasa · ${a} antar dasa${p ? ` · ${p} pratyantara` : ''}`,
  untilLine: (m, a, p) => `Maha dasa to ${m}; antar dasa to ${a}${p ? `; pratyantara to ${p}` : ''}.`,
  friendship: (m, a, ms, as) => `In the natural friendship table, ${m} treats ${a} as ${ms}, and ${a} treats ${m} as ${as}.`,
  view: { friend: 'a friend', neutral: 'neutral', enemy: 'an enemy' },
  nodeFriendship: 'Rahuvu and Ketuvu have no place in the natural friendship table; they act through the lord of their sign.',
  pdTitle: (a) => `Pratyantaras in the ${a} antar dasa`,
  pdLead: 'The nine shorter periods inside the current antar dasa. Each is judged like an antar dasa, one level down: its own lord in your chart, and its place from the antar dasa lord. Open a row to see the working.',
  cols: { lord: 'Lord', from: 'From', to: 'To', length: 'Length', tone: 'Tone' },
  nowBadge: 'now',
  theme: 'General theme',
  karaka: {
    Ravi: 'authority, father, government and vitality', Chandrudu: 'mind, mother, public life, travel and emotions',
    Kujudu: 'courage, land, younger siblings and technical work', Budhudu: 'intellect, speech, trade, accounts and writing',
    Guruvu: 'knowledge, children, dharma, teachers and wealth', Shukrudu: 'comforts, vehicles, arts, beauty and relationships',
    Shani: 'discipline, service, hard work, industry and patience', Rahuvu: 'foreign links, the unconventional, technology and sudden changes',
    Ketuvu: 'detachment, research, spirituality and technical skill',
  },
  inChart: 'In your chart',
  bringsLabel: "What it tends to bring",
  careLabel: "Handle with care",
  lordText: {
    Ravi: { focus: "Authority and visibility", brings: "Recognition from seniors and officials, chances to lead, progress in government-related work, and a clearer sense of purpose.", care: "Pride and clashes with people in authority; keep your tone measured." },
    Chandrudu: { focus: "Feelings, home and travel", brings: "Support from family and the public, short journeys, a calmer home, and good instincts in decisions.", care: "Changing moods; avoid big decisions on an unsettled day." },
    Kujudu: { focus: "Action and courage", brings: "Energy for bold starts, matters of land and property, technical work, and help from siblings.", care: "Hasty words and arguments; act firmly but not in anger." },
    Budhudu: { focus: "Communication and commerce", brings: "Good for business deals, writing, teaching, study and exams, networking, and clearing paperwork.", care: "Scattered attention and taking on too much; check details twice." },
    Guruvu: { focus: "Growth and wisdom", brings: "Learning, guidance from teachers, respect, spiritual interest, and growth in family and finances.", care: "Over-optimism and overspending; keep promises realistic." },
    Shukrudu: { focus: "Comfort, wealth and relationships", brings: "Comforts, vehicles, arts and beauty, harmony in relationships, and gains through partnerships.", care: "Indulgence and spending on luxuries; keep to a budget." },
    Shani: { focus: "Hard work and restructuring", brings: "Steady results from discipline, more responsibility at work, and progress in long-term or property matters.", care: "Delays and a heavy workload; plan ahead and be patient." },
    Rahuvu: { focus: "Ambition and the unconventional", brings: "Sudden openings, foreign links, technology and new ideas, and gains from unusual paths.", care: "Restlessness and overthinking; check offers that look too good." },
    Ketuvu: { focus: "Detachment and inner work", brings: "Research, spiritual practice, technical depth, and letting go of what no longer serves you.", care: "Sudden changes of plan and small misunderstandings; stay flexible." },
  },
  duration: (y, m, d) => [y && `${y} yr`, m && `${m} mo`, d && `${d} d`].filter(Boolean).join(' ') || '0 d',
  fullTables: 'The full maha dasa and antar dasa tables are on Your Birth Chart.',
  noPeriod: 'No dasa period is running for this date.',
};

const te: DasaDict = {
  title: 'ప్రస్తుత దశలు: ఏమి తెస్తాయి',
  lead: 'మీ జాతకం నుండి శాస్త్రీయ దశా నియమాలతో లెక్కించాం. ఇవి ధోరణులు మాత్రమే, సంఘటనల జోస్యం కాదు.',
  maha: (l) => `${l} మహాదశ`,
  antar: (l) => `${l} అంతర్దశ (భుక్తి)`,
  range: (a, b) => `${a} – ${b}`,
  tone: { favourable: 'అనుకూలం', mixed: 'మిశ్రమం', effort: 'శ్రమ అవసరం' },
  toneLine: {
    favourable: 'సాధారణంగా సహాయకరం: ఈ విషయాలను పెంచుకోవడానికి మంచి సమయం.',
    mixed: 'సహాయం, శ్రమ రెండూ ఉంటాయి: నిలకడగా చేసే పని ఫలిస్తుంది.',
    effort: 'ఇక్కడ పురోగతికి శ్రమ కావాలి: ఓర్పు, ప్రణాళిక సహాయపడతాయి.',
  },
  areas: 'ముందుకు వచ్చే జీవిత విషయాలు',
  supports: 'అనుకూలతలు',
  watch: 'జాగ్రత్తలు',
  notes: 'ఇంకా గమనించండి',
  none: '—',
  score: (s) => `స్కోరు ${s}: ప్రతి అనుకూలతకు +1, ప్రతి జాగ్రత్తకు −1. +2 లేదా ఎక్కువ అనుకూలం, −2 లేదా తక్కువ శ్రమ అవసరం.`,
  disclaimer: 'శాస్త్రీయ పరాశర నియమాల ప్రకారం జాతకం నుండి సాధారణ ధోరణులు. ఇవి నిర్దిష్ట సంఘటనలను చెప్పవు. ముఖ్యమైన నిర్ణయాలకు అర్హత ఉన్న జ్యోతిష్కుడిని సంప్రదించండి.',
  ord: (n) => `${n}వ`,
  house: {
    1: 'స్వయం, స్వభావం, జీవన దిశ', 2: 'కుటుంబం, వాక్కు, పొదుపు', 3: 'ధైర్యం, ప్రయత్నం, తోబుట్టువులు, చిన్న ప్రయాణాలు',
    4: 'ఇల్లు, తల్లి, ఆస్తి, మనశ్శాంతి', 5: 'సంతానం, బుద్ధి, పూర్వ పుణ్యం', 6: 'పోటీ, అప్పులు, సేవ, ఆరోగ్య జాగ్రత్త',
    7: 'జీవిత భాగస్వామి, భాగస్వామ్యం, వ్యాపారం', 8: 'ఆకస్మిక మార్పులు, పరిశోధన, వారసత్వం', 9: 'భాగ్యం, తండ్రి, గురువులు, ఉన్నత విద్య',
    10: 'ఉద్యోగం, హోదా, కర్మ', 11: 'లాభాలు, ఆదాయం, కోరికలు', 12: 'ఖర్చులు, విదేశం, విశ్రాంతి',
  },
  f: {
    lagna_lord: (g) => `${g} మీ లగ్నాధిపతి (1వ భావం): ఈ దశ మీ చుట్టూ, మీ దిశ చుట్టూ తిరుగుతుంది.`,
    yogakaraka: (g, h) => `${g} మీ యోగకారకుడు (${h} భావాలకు అధిపతి, కేంద్రం మరియు త్రికోణం): అత్యంత అనుకూలమైన ఆధిపత్యం.`,
    trikona_lord: (g, h) => `${g} ${h}వ భావానికి అధిపతి, త్రికోణం: భాగ్యం, పుణ్యం తోడుగా ఉంటాయి.`,
    dusthana_lord: (g, h) => `${g} ${h}వ భావానికి అధిపతి (6, 8, 12లో ఒకటి): ఆ విషయాల్లో శ్రమ, అడ్డంకులు.`,
    viparita_raja: (g, h, y) => `${g} ${h}వ భావాధిపతిగా 6, 8 లేదా 12లో ఉన్నాడు (${y}): కష్టం తర్వాత ఉన్నతి.`,
    kendradhipatya: (g, h) => `సహజ శుభుడైన ${g} కేంద్రమైన ${h}వ భావానికి అధిపతి: శుభత్వం తగ్గుతుంది (కేంద్రాధిపత్య దోషం).`,
    in_kendra_trikona: (h) => `${h} భావంలో ఉన్నాడు, కేంద్రం లేదా త్రికోణం: ఫలితాలు సులభంగా వస్తాయి.`,
    in_11: () => '11వ భావంలో ఉన్నాడు: లాభాలకు, కోరికలకు అనుకూలం.',
    in_dusthana: (h) => `${h} భావంలో ఉన్నాడు (6, 8, 12లో ఒకటి): ఫలితాలకు శ్రమ కావాలి.`,
    strong_d1: (d) => `రాశి ప్రకారం బలవంతుడు (${d}).`,
    neecha_d1: () => 'రాశిలో నీచ: ఫలితాలు బలహీనం, నీచ భంగం ఉంటే తప్ప.',
    shatru_d1: () => 'శత్రు క్షేత్రంలో: ఫలితాలు కొంత బలహీనం.',
    vargottama: () => 'వర్గోత్తమం (D1, D9లో ఒకే రాశి): నిలకడైన ఫలితాలు.',
    strong_d9: (r, ex) => `నవాంశలో ${ex ? 'ఉచ్ఛ' : 'స్వక్షేత్రం'} (D9, ${r}): ఫలితాలను బలపరుస్తుంది.`,
    neecha_d9: (r) => `నవాంశలో నీచ (D9, ${r}): ఫలితాలను బలహీనపరుస్తుంది.`,
    combust: (light) => `రవికి దగ్గరగా (అస్తంగత్వం): ఫలితాలు బలహీనంగా లేదా ఆలస్యంగా రావచ్చు${light ? '; బుధుడు ఎప్పుడూ రవి దగ్గరే ఉంటాడు కాబట్టి తేలికగా లెక్కించాం' : ''}.`,
    vakram: () => 'వక్రం: ఫలితాలు తరచూ మళ్ళీ మళ్ళీ ప్రయత్నించిన తర్వాత వస్తాయి.',
    node_dispositor: (g, h) => `రాహు కేతువులు తాము ఉన్న రాశి అధిపతి ఫలితాలిస్తారు, ఇక్కడ ${g} (${h} భావాధిపతి).`,
    ad_kendra_trikona: (n) => `మహాదశ నాథుడి నుండి ${n} స్థానంలో (కేంద్రం లేదా త్రికోణం): రెండు దశలు సాఫీగా కలిసి పనిచేస్తాయి.`,
    ad_dusthana: (n) => `మహాదశ నాథుడి నుండి ${n} స్థానంలో (6, 8 లేదా 12): రెండు దశల మధ్య కొంత ఘర్షణ.`,
    ad_other: (n) => `మహాదశ నాథుడి నుండి ${n} స్థానంలో: సాఫీ కాదు, కష్టం కాదు.`,
    natural_friends: () => 'ఇద్దరు అధిపతులు నైసర్గిక మిత్రులు: ఇది సహాయపడుతుంది.',
    same_lord: () => 'మహాదశ నాథుడే: తన స్వంత భుక్తి.',
    pd_kendra_trikona: (n) => `అంతర్దశ నాథుడి నుండి ${n} స్థానంలో (కేంద్రం లేదా త్రికోణం): అంతర్దశలో సాఫీగా కలిసిపోతుంది.`,
    pd_dusthana: (n) => `అంతర్దశ నాథుడి నుండి ${n} స్థానంలో (6, 8 లేదా 12): అంతర్దశలో కొంత ఘర్షణ.`,
    pd_other: (n) => `అంతర్దశ నాథుడి నుండి ${n} స్థానంలో: సాఫీ కాదు, కష్టం కాదు.`,
    pd_same_lord: () => 'అంతర్దశ నాథుడే: తన స్వంత ప్రత్యంతర దశ.',
  },
  pageTitle: 'మీ దశలు',
  pageLead: 'మీ ప్రస్తుత వింశోత్తరి దశలు, ఒక్కొక్కటి ఏమి తెస్తుందో, మీ జాతకం నుండి శాస్త్రీయ దశా నియమాలతో లెక్కించాం.',
  chartLink: 'ప్రస్తుత దశలు ఏమి తెస్తాయి? దశలు చూడండి →',
  nowTitle: 'ఇప్పుడు',
  nowLine: (m, a, p) => `${m} మహాదశ · ${a} అంతర్దశ${p ? ` · ${p} ప్రత్యంతర దశ` : ''}`,
  untilLine: (m, a, p) => `మహాదశ ${m} వరకు; అంతర్దశ ${a} వరకు${p ? `; ప్రత్యంతర దశ ${p} వరకు` : ''}.`,
  friendship: (m, a, ms, as) => `నైసర్గిక మైత్రి పట్టిక ప్రకారం: ${m} దృష్టిలో ${a} ${ms}; ${a} దృష్టిలో ${m} ${as}.`,
  view: { friend: 'మిత్రుడు', neutral: 'సముడు', enemy: 'శత్రువు' },
  nodeFriendship: 'రాహు కేతువులకు నైసర్గిక మైత్రి పట్టికలో స్థానం లేదు; తాము ఉన్న రాశి అధిపతి ద్వారా ఫలితమిస్తారు.',
  pdTitle: (a) => `${a} అంతర్దశలో ప్రత్యంతర దశలు`,
  pdLead: 'ప్రస్తుత అంతర్దశలోని తొమ్మిది చిన్న దశలు. ఒక్కొక్కటిని అంతర్దశలాగే, ఒక మెట్టు కింద, అంచనా వేశాం: మీ జాతకంలో దాని అధిపతి, అంతర్దశ నాథుడి నుండి దాని స్థానం. వివరాలకు వరుసను తెరవండి.',
  cols: { lord: 'అధిపతి', from: 'నుండి', to: 'వరకు', length: 'కాలం', tone: 'స్వభావం' },
  nowBadge: 'ఇప్పుడు',
  theme: 'సాధారణ విషయాలు',
  karaka: {
    Ravi: 'అధికారం, తండ్రి, ప్రభుత్వం, శక్తి', Chandrudu: 'మనస్సు, తల్లి, ప్రజా జీవితం, ప్రయాణం, భావాలు',
    Kujudu: 'ధైర్యం, భూమి, తమ్ముళ్లు, సాంకేతిక పని', Budhudu: 'బుద్ధి, వాక్కు, వ్యాపారం, లెక్కలు, రచన',
    Guruvu: 'జ్ఞానం, సంతానం, ధర్మం, గురువులు, ధనం', Shukrudu: 'సుఖాలు, వాహనాలు, కళలు, అందం, అనుబంధాలు',
    Shani: 'క్రమశిక్షణ, సేవ, కష్టపడి పని, పరిశ్రమ, ఓర్పు', Rahuvu: 'విదేశీ సంబంధాలు, అసాధారణ మార్గాలు, సాంకేతికత, ఆకస్మిక మార్పులు',
    Ketuvu: 'వైరాగ్యం, పరిశోధన, ఆధ్యాత్మికత, సాంకేతిక నైపుణ్యం',
  },
  inChart: 'మీ జాతకంలో',
  bringsLabel: "సాధారణంగా ఇచ్చే ఫలితాలు",
  careLabel: "జాగ్రత్తగా ఉండాల్సినవి",
  lordText: {
    Ravi: { focus: "అధికారం, గుర్తింపు", brings: "పెద్దలు, అధికారుల నుండి గుర్తింపు, నాయకత్వ అవకాశాలు, ప్రభుత్వ సంబంధిత పనుల్లో పురోగతి, లక్ష్యంపై స్పష్టత.", care: "అహంకారం, అధికారులతో విభేదాలు; మాట తీరు సంయమనంగా ఉంచండి." },
    Chandrudu: { focus: "మనస్సు, ఇల్లు, ప్రయాణం", brings: "కుటుంబం, ప్రజల నుండి సహకారం, చిన్న ప్రయాణాలు, ఇంట్లో ప్రశాంతత, నిర్ణయాల్లో మంచి అంతర్దృష్టి.", care: "మారే మనోభావాలు; మనసు అలజడిగా ఉన్న రోజున పెద్ద నిర్ణయాలు వద్దు." },
    Kujudu: { focus: "కార్యశీలత, ధైర్యం", brings: "కొత్త పనులు ధైర్యంగా మొదలుపెట్టే శక్తి, భూమి, ఆస్తి విషయాలు, సాంకేతిక పని, తోబుట్టువుల సహాయం.", care: "తొందరపాటు మాటలు, వాదనలు; దృఢంగా ఉండండి కానీ కోపంతో కాదు." },
    Budhudu: { focus: "మాట, వ్యాపారం", brings: "వ్యాపార ఒప్పందాలు, రచన, బోధన, చదువు, పరీక్షలు, పరిచయాలు, కాగితపు పనులు పూర్తి చేయడానికి అనుకూలం.", care: "దృష్టి చెదరడం, ఎక్కువ పనులు ఒప్పుకోవడం; వివరాలను రెండుసార్లు చూడండి." },
    Guruvu: { focus: "అభివృద్ధి, జ్ఞానం", brings: "విద్య, గురువుల మార్గదర్శనం, గౌరవం, ఆధ్యాత్మిక ఆసక్తి, కుటుంబం, ధనంలో వృద్ధి.", care: "అతి ఆశావాదం, అతి ఖర్చు; ఇచ్చే మాటలు వాస్తవంగా ఉంచండి." },
    Shukrudu: { focus: "సుఖం, సంపద, అనుబంధాలు", brings: "సుఖాలు, వాహనాలు, కళలు, అందం, అనుబంధాల్లో సామరస్యం, భాగస్వామ్యాల ద్వారా లాభం.", care: "విలాసాలపై అతి ఖర్చు; బడ్జెట్‌లో ఉండండి." },
    Shani: { focus: "కష్టపడి పని, పునర్వ్యవస్థీకరణ", brings: "క్రమశిక్షణతో నిలకడైన ఫలితాలు, ఉద్యోగంలో ఎక్కువ బాధ్యత, దీర్ఘకాలిక లేదా ఆస్తి విషయాల్లో పురోగతి.", care: "ఆలస్యాలు, ఎక్కువ పని భారం; ముందుగా ప్రణాళిక వేసి ఓర్పుగా ఉండండి." },
    Rahuvu: { focus: "ఆశయం, కొత్త దారులు", brings: "అకస్మాత్తుగా వచ్చే అవకాశాలు, విదేశీ సంబంధాలు, సాంకేతికత, కొత్త ఆలోచనలు, అసాధారణ మార్గాల్లో లాభం.", care: "అశాంతి, అతిగా ఆలోచించడం; మరీ మంచిగా కనిపించే ఆఫర్లను పరిశీలించండి." },
    Ketuvu: { focus: "వైరాగ్యం, అంతర్ముఖత", brings: "పరిశోధన, ఆధ్యాత్మిక సాధన, సాంకేతిక లోతు, అవసరం లేనివాటిని వదిలిపెట్టడం.", care: "ప్రణాళికల్లో ఆకస్మిక మార్పులు, చిన్న అపార్థాలు; సర్దుకుపోయే తత్వంతో ఉండండి." },
  },
  duration: (y, m, d) => [y && `${y} సం`, m && `${m} నెల`, d && `${d} రో`].filter(Boolean).join(' ') || '0 రో',
  fullTables: 'పూర్తి మహాదశ, అంతర్దశ పట్టికలు "మీ జాతకం" పేజీలో ఉన్నాయి.',
  noPeriod: 'ఈ తేదీకి నడుస్తున్న దశ లేదు.',
};

const hi: DasaDict = {
  title: 'आपकी वर्तमान दशाएँ: क्या लाती हैं',
  lead: 'आपकी कुंडली से शास्त्रीय दशा नियमों के अनुसार निकाला गया। ये प्रवृत्तियाँ हैं, घटनाओं की भविष्यवाणी नहीं।',
  maha: (l) => `${l} महादशा`,
  antar: (l) => `${l} अंतर्दशा`,
  range: (a, b) => `${a} – ${b}`,
  tone: { favourable: 'अनुकूल', mixed: 'मिश्रित', effort: 'प्रयास आवश्यक' },
  toneLine: {
    favourable: 'सामान्यतः सहायक: इन क्षेत्रों को आगे बढ़ाने का अच्छा समय।',
    mixed: 'सहायता और प्रयास दोनों: लगातार मेहनत का फल मिलता है।',
    effort: 'यहाँ प्रगति प्रयास से आती है: धैर्य और योजना मदद करते हैं।',
  },
  areas: 'जीवन के जो क्षेत्र सामने आते हैं',
  supports: 'सहायक बातें',
  watch: 'सावधानियाँ',
  notes: 'यह भी देखें',
  none: '—',
  score: (s) => `अंक ${s}: हर सहायक बात +1, हर सावधानी −1। +2 या अधिक अनुकूल, −2 या कम प्रयास आवश्यक।`,
  disclaimer: 'शास्त्रीय पाराशरी नियमों के अनुसार जन्म कुंडली की सामान्य प्रवृत्तियाँ। ये किसी विशेष घटना की भविष्यवाणी नहीं करतीं। महत्वपूर्ण निर्णयों के लिए योग्य ज्योतिषी से सलाह लें।',
  ord: (n) => `${n}वें`,
  house: {
    1: 'स्वयं, स्वभाव और जीवन की दिशा', 2: 'परिवार, वाणी और बचत', 3: 'साहस, प्रयास, भाई-बहन और छोटी यात्राएँ',
    4: 'घर, माता, संपत्ति और मन की शांति', 5: 'संतान, बुद्धि और पूर्व पुण्य', 6: 'प्रतियोगिता, ऋण, सेवा और स्वास्थ्य की देखभाल',
    7: 'जीवनसाथी, साझेदारी और व्यापार', 8: 'अचानक परिवर्तन, शोध और विरासत', 9: 'भाग्य, पिता, गुरु और उच्च शिक्षा',
    10: 'करियर, प्रतिष्ठा और कर्म', 11: 'लाभ, आय और इच्छाएँ', 12: 'खर्च, विदेश और विश्राम',
  },
  f: {
    lagna_lord: (g) => `${g} आपके लग्नेश हैं (पहला भाव): यह दशा आप और आपकी दिशा पर केंद्रित है।`,
    yogakaraka: (g, h) => `${g} आपके योगकारक हैं (भाव ${h} के स्वामी, केंद्र और त्रिकोण): सबसे सहायक स्वामित्व।`,
    trikona_lord: (g, h) => `${g} भाव ${h} के स्वामी हैं, त्रिकोण: भाग्य और पुण्य का साथ।`,
    dusthana_lord: (g, h) => `${g} भाव ${h} के स्वामी हैं (6, 8, 12 में से): उन विषयों में प्रयास और बाधाएँ।`,
    viparita_raja: (g, h, y) => `${g} भाव ${h} के स्वामी होकर 6, 8 या 12 में हैं (${y}): कठिनाई के बाद उन्नति।`,
    kendradhipatya: (g, h) => `नैसर्गिक शुभ ${g} केंद्र भाव ${h} के स्वामी हैं: शुभता कम होती है (केंद्राधिपत्य दोष)।`,
    in_kendra_trikona: (h) => `${h} भाव में हैं, केंद्र या त्रिकोण: फल आसानी से मिलते हैं।`,
    in_11: () => '11वें भाव में हैं: लाभ और इच्छापूर्ति में सहायक।',
    in_dusthana: (h) => `${h} भाव में हैं (6, 8, 12 में से): फल के लिए प्रयास चाहिए।`,
    strong_d1: (d) => `राशि से बलवान (${d})।`,
    neecha_d1: () => 'राशि में नीच: फल कमज़ोर, जब तक नीच भंग न हो।',
    shatru_d1: () => 'शत्रु राशि में: फल कुछ कमज़ोर।',
    vargottama: () => 'वर्गोत्तम (D1 और D9 में एक ही राशि): स्थिर फल।',
    strong_d9: (r, ex) => `नवांश में ${ex ? 'उच्च' : 'स्वराशि'} (D9, ${r}): फल को बल देता है।`,
    neecha_d9: (r) => `नवांश में नीच (D9, ${r}): फल को कमज़ोर करता है।`,
    combust: (light) => `सूर्य के निकट (अस्त): फल कमज़ोर या देर से${light ? '; बुध सदा सूर्य के पास रहता है, इसलिए हल्का गिना गया' : ''}।`,
    vakram: () => 'वक्री: फल अक्सर बार-बार प्रयास के बाद मिलते हैं।',
    node_dispositor: (g, h) => `राहु-केतु अपनी राशि के स्वामी का फल देते हैं, यहाँ ${g} (भाव ${h} के स्वामी)।`,
    ad_kendra_trikona: (n) => `महादशा स्वामी से ${n} स्थान पर (केंद्र या त्रिकोण): दोनों दशाएँ सहजता से साथ चलती हैं।`,
    ad_dusthana: (n) => `महादशा स्वामी से ${n} स्थान पर (6, 8 या 12): दोनों दशाओं में कुछ टकराव।`,
    ad_other: (n) => `महादशा स्वामी से ${n} स्थान पर: न सहज, न कठिन।`,
    natural_friends: () => 'दोनों स्वामी नैसर्गिक मित्र हैं: इससे मदद मिलती है।',
    same_lord: () => 'महादशा का ही स्वामी: उसकी अपनी अंतर्दशा।',
    pd_kendra_trikona: (n) => `अंतर्दशा स्वामी से ${n} स्थान पर (केंद्र या त्रिकोण): अंतर्दशा में सहजता से बैठता है।`,
    pd_dusthana: (n) => `अंतर्दशा स्वामी से ${n} स्थान पर (6, 8 या 12): अंतर्दशा में कुछ टकराव।`,
    pd_other: (n) => `अंतर्दशा स्वामी से ${n} स्थान पर: न सहज, न कठिन।`,
    pd_same_lord: () => 'अंतर्दशा का ही स्वामी: उसकी अपनी प्रत्यंतर दशा।',
  },
  pageTitle: 'आपकी दशाएँ',
  pageLead: 'आपकी वर्तमान विंशोत्तरी दशाएँ और हर एक क्या लाती है, आपकी अपनी कुंडली से शास्त्रीय दशा नियमों के अनुसार।',
  chartLink: 'वर्तमान दशाएँ क्या लाती हैं? दशाएँ देखें →',
  nowTitle: 'अभी',
  nowLine: (m, a, p) => `${m} महादशा · ${a} अंतर्दशा${p ? ` · ${p} प्रत्यंतर दशा` : ''}`,
  untilLine: (m, a, p) => `महादशा ${m} तक; अंतर्दशा ${a} तक${p ? `; प्रत्यंतर ${p} तक` : ''}।`,
  friendship: (m, a, ms, as) => `नैसर्गिक मैत्री तालिका में ${m} के लिए ${a} ${ms} है, और ${a} के लिए ${m} ${as} है।`,
  view: { friend: 'मित्र', neutral: 'सम', enemy: 'शत्रु' },
  nodeFriendship: 'राहु-केतु नैसर्गिक मैत्री तालिका में नहीं हैं; वे अपनी राशि के स्वामी के माध्यम से फल देते हैं।',
  pdTitle: (a) => `${a} अंतर्दशा में प्रत्यंतर दशाएँ`,
  pdLead: 'वर्तमान अंतर्दशा के भीतर नौ छोटी दशाएँ। हर एक को अंतर्दशा की तरह, एक स्तर नीचे, आँका गया है: आपकी कुंडली में उसका स्वामी, और अंतर्दशा स्वामी से उसका स्थान। विवरण के लिए पंक्ति खोलें।',
  cols: { lord: 'स्वामी', from: 'से', to: 'तक', length: 'अवधि', tone: 'स्वभाव' },
  nowBadge: 'अभी',
  theme: 'सामान्य विषय',
  karaka: {
    Ravi: 'अधिकार, पिता, सरकार और ऊर्जा', Chandrudu: 'मन, माता, सार्वजनिक जीवन, यात्रा और भावनाएँ',
    Kujudu: 'साहस, भूमि, छोटे भाई-बहन और तकनीकी काम', Budhudu: 'बुद्धि, वाणी, व्यापार, हिसाब और लेखन',
    Guruvu: 'ज्ञान, संतान, धर्म, गुरु और धन', Shukrudu: 'सुख-सुविधा, वाहन, कला, सौंदर्य और संबंध',
    Shani: 'अनुशासन, सेवा, परिश्रम, उद्योग और धैर्य', Rahuvu: 'विदेश से जुड़ाव, अलग राहें, तकनीक और अचानक बदलाव',
    Ketuvu: 'वैराग्य, शोध, आध्यात्मिकता और तकनीकी कौशल',
  },
  inChart: 'आपकी कुंडली में',
  bringsLabel: "सामान्यतः क्या देती है",
  careLabel: "किसमें सावधानी रखें",
  lordText: {
    Ravi: { focus: "अधिकार और पहचान", brings: "वरिष्ठों और अधिकारियों से मान्यता, नेतृत्व के अवसर, सरकारी कामों में प्रगति, और उद्देश्य की स्पष्टता।", care: "अहंकार और अधिकारियों से टकराव; बोलचाल संयत रखें।" },
    Chandrudu: { focus: "मन, घर और यात्रा", brings: "परिवार और लोगों का सहयोग, छोटी यात्राएँ, घर में शांति, और निर्णयों में अच्छी अंतर्दृष्टि।", care: "बदलते मनोभाव; अशांत दिन पर बड़े निर्णय न लें।" },
    Kujudu: { focus: "कर्म और साहस", brings: "साहसिक शुरुआत की ऊर्जा, भूमि और संपत्ति के मामले, तकनीकी काम, और भाई-बहनों की मदद।", care: "जल्दबाज़ी की बातें और बहस; दृढ़ रहें पर क्रोध में नहीं।" },
    Budhudu: { focus: "संवाद और व्यापार", brings: "व्यापारिक सौदे, लेखन, अध्यापन, पढ़ाई और परीक्षा, संपर्क बढ़ाने और काग़ज़ी काम निपटाने के लिए अच्छा।", care: "बिखरा ध्यान और ज़्यादा काम ले लेना; विवरण दो बार जाँचें।" },
    Guruvu: { focus: "वृद्धि और ज्ञान", brings: "शिक्षा, गुरुओं का मार्गदर्शन, सम्मान, आध्यात्मिक रुचि, और परिवार व धन में वृद्धि।", care: "अति आशावाद और अधिक खर्च; वादे यथार्थवादी रखें।" },
    Shukrudu: { focus: "सुख, धन और संबंध", brings: "सुख-सुविधा, वाहन, कला और सौंदर्य, संबंधों में सामंजस्य, और साझेदारी से लाभ।", care: "विलासिता पर खर्च; बजट में रहें।" },
    Shani: { focus: "परिश्रम और पुनर्गठन", brings: "अनुशासन से स्थिर परिणाम, काम में अधिक ज़िम्मेदारी, और दीर्घकालिक या संपत्ति के मामलों में प्रगति।", care: "देरी और काम का बोझ; पहले से योजना बनाएँ और धैर्य रखें।" },
    Rahuvu: { focus: "महत्वाकांक्षा और नई राहें", brings: "अचानक अवसर, विदेश से जुड़ाव, तकनीक और नए विचार, और अलग रास्तों से लाभ।", care: "बेचैनी और ज़्यादा सोचना; बहुत अच्छे लगने वाले प्रस्ताव जाँचें।" },
    Ketuvu: { focus: "वैराग्य और आत्मचिंतन", brings: "शोध, आध्यात्मिक साधना, तकनीकी गहराई, और जो काम का नहीं उसे छोड़ना।", care: "योजनाओं में अचानक बदलाव और छोटी गलतफ़हमियाँ; लचीले रहें।" },
  },
  duration: (y, m, d) => [y && `${y} वर्ष`, m && `${m} माह`, d && `${d} दिन`].filter(Boolean).join(' ') || '0 दिन',
  fullTables: 'पूरी महादशा और अंतर्दशा तालिकाएँ "आपकी जन्म कुंडली" पेज पर हैं।',
  noPeriod: 'इस तारीख के लिए कोई दशा नहीं चल रही।',
};

const kn: DasaDict = {
  title: 'ನಿಮ್ಮ ಈಗಿನ ದಶೆಗಳು: ಏನು ತರುತ್ತವೆ',
  lead: 'ನಿಮ್ಮ ಜಾತಕದಿಂದ ಶಾಸ್ತ್ರೀಯ ದಶಾ ನಿಯಮಗಳಂತೆ ಲೆಕ್ಕಿಸಲಾಗಿದೆ. ಇವು ಪ್ರವೃತ್ತಿಗಳು, ಘಟನೆಗಳ ಭವಿಷ್ಯವಲ್ಲ.',
  maha: (l) => `${l} ಮಹಾದಶೆ`,
  antar: (l) => `${l} ಅಂತರ್ದಶೆ (ಭುಕ್ತಿ)`,
  range: (a, b) => `${a} – ${b}`,
  tone: { favourable: 'ಅನುಕೂಲ', mixed: 'ಮಿಶ್ರ', effort: 'ಶ್ರಮ ಬೇಕು' },
  toneLine: {
    favourable: 'ಸಾಮಾನ್ಯವಾಗಿ ಸಹಾಯಕ: ಈ ವಿಷಯಗಳನ್ನು ಬೆಳೆಸಲು ಒಳ್ಳೆಯ ಸಮಯ.',
    mixed: 'ಸಹಾಯ ಮತ್ತು ಶ್ರಮ ಎರಡೂ: ನಿರಂತರ ಕೆಲಸ ಫಲ ನೀಡುತ್ತದೆ.',
    effort: 'ಇಲ್ಲಿ ಪ್ರಗತಿಗೆ ಶ್ರಮ ಬೇಕು: ತಾಳ್ಮೆ ಮತ್ತು ಯೋಜನೆ ಸಹಾಯ ಮಾಡುತ್ತವೆ.',
  },
  areas: 'ಮುಂದೆ ಬರುವ ಜೀವನದ ವಿಷಯಗಳು',
  supports: 'ಅನುಕೂಲಗಳು',
  watch: 'ಎಚ್ಚರಿಕೆಗಳು',
  notes: 'ಇನ್ನೂ ಗಮನಿಸಿ',
  none: '—',
  score: (s) => `ಅಂಕ ${s}: ಪ್ರತಿ ಅನುಕೂಲಕ್ಕೆ +1, ಪ್ರತಿ ಎಚ್ಚರಿಕೆಗೆ −1. +2 ಅಥವಾ ಹೆಚ್ಚು ಅನುಕೂಲ, −2 ಅಥವಾ ಕಡಿಮೆ ಶ್ರಮ ಬೇಕು.`,
  disclaimer: 'ಶಾಸ್ತ್ರೀಯ ಪರಾಶರ ನಿಯಮಗಳಂತೆ ಜಾತಕದ ಸಾಮಾನ್ಯ ಪ್ರವೃತ್ತಿಗಳು. ಇವು ನಿರ್ದಿಷ್ಟ ಘಟನೆಗಳನ್ನು ಹೇಳುವುದಿಲ್ಲ. ಮುಖ್ಯ ನಿರ್ಧಾರಗಳಿಗೆ ಅರ್ಹ ಜ್ಯೋತಿಷಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.',
  ord: (n) => `${n}ನೇ`,
  house: {
    1: 'ಸ್ವಂತ, ಸ್ವಭಾವ ಮತ್ತು ಜೀವನದ ದಿಕ್ಕು', 2: 'ಕುಟುಂಬ, ಮಾತು ಮತ್ತು ಉಳಿತಾಯ', 3: 'ಧೈರ್ಯ, ಪ್ರಯತ್ನ, ಒಡಹುಟ್ಟಿದವರು ಮತ್ತು ಸಣ್ಣ ಪ್ರಯಾಣ',
    4: 'ಮನೆ, ತಾಯಿ, ಆಸ್ತಿ ಮತ್ತು ಮನಶ್ಶಾಂತಿ', 5: 'ಮಕ್ಕಳು, ಬುದ್ಧಿ ಮತ್ತು ಪೂರ್ವ ಪುಣ್ಯ', 6: 'ಸ್ಪರ್ಧೆ, ಸಾಲ, ಸೇವೆ ಮತ್ತು ಆರೋಗ್ಯದ ಕಾಳಜಿ',
    7: 'ಜೀವನ ಸಂಗಾತಿ, ಪಾಲುದಾರಿಕೆ ಮತ್ತು ವ್ಯಾಪಾರ', 8: 'ಆಕಸ್ಮಿಕ ಬದಲಾವಣೆ, ಸಂಶೋಧನೆ ಮತ್ತು ಪಿತ್ರಾರ್ಜಿತ', 9: 'ಭಾಗ್ಯ, ತಂದೆ, ಗುರುಗಳು ಮತ್ತು ಉನ್ನತ ಶಿಕ್ಷಣ',
    10: 'ವೃತ್ತಿ, ಸ್ಥಾನಮಾನ ಮತ್ತು ಕರ್ಮ', 11: 'ಲಾಭ, ಆದಾಯ ಮತ್ತು ಆಸೆಗಳು', 12: 'ಖರ್ಚು, ವಿದೇಶ ಮತ್ತು ವಿಶ್ರಾಂತಿ',
  },
  f: {
    lagna_lord: (g) => `${g} ನಿಮ್ಮ ಲಗ್ನಾಧಿಪತಿ (1ನೇ ಭಾವ): ಈ ದಶೆ ನಿಮ್ಮ ಮತ್ತು ನಿಮ್ಮ ದಿಕ್ಕಿನ ಸುತ್ತ ಇರುತ್ತದೆ.`,
    yogakaraka: (g, h) => `${g} ನಿಮ್ಮ ಯೋಗಕಾರಕ (${h} ಭಾವಗಳ ಅಧಿಪತಿ, ಕೇಂದ್ರ ಮತ್ತು ತ್ರಿಕೋಣ): ಅತ್ಯಂತ ಸಹಾಯಕ ಆಧಿಪತ್ಯ.`,
    trikona_lord: (g, h) => `${g} ${h}ನೇ ಭಾವದ ಅಧಿಪತಿ, ತ್ರಿಕೋಣ: ಭಾಗ್ಯ ಮತ್ತು ಪುಣ್ಯದ ಬೆಂಬಲ.`,
    dusthana_lord: (g, h) => `${g} ${h}ನೇ ಭಾವದ ಅಧಿಪತಿ (6, 8, 12ರಲ್ಲಿ ಒಂದು): ಆ ವಿಷಯಗಳಲ್ಲಿ ಶ್ರಮ ಮತ್ತು ಅಡೆತಡೆ.`,
    viparita_raja: (g, h, y) => `${g} ${h}ನೇ ಭಾವಾಧಿಪತಿಯಾಗಿ 6, 8 ಅಥವಾ 12ರಲ್ಲಿ ಇದ್ದಾನೆ (${y}): ಕಷ್ಟದ ನಂತರ ಏಳಿಗೆ.`,
    kendradhipatya: (g, h) => `ನೈಸರ್ಗಿಕ ಶುಭ ${g} ಕೇಂದ್ರ ${h}ನೇ ಭಾವದ ಅಧಿಪತಿ: ಶುಭತ್ವ ಕಡಿಮೆ (ಕೇಂದ್ರಾಧಿಪತ್ಯ ದೋಷ).`,
    in_kendra_trikona: (h) => `${h} ಭಾವದಲ್ಲಿ ಇದ್ದಾನೆ, ಕೇಂದ್ರ ಅಥವಾ ತ್ರಿಕೋಣ: ಫಲಗಳು ಸುಲಭವಾಗಿ ಬರುತ್ತವೆ.`,
    in_11: () => '11ನೇ ಭಾವದಲ್ಲಿ ಇದ್ದಾನೆ: ಲಾಭ ಮತ್ತು ಆಸೆಗಳಿಗೆ ಅನುಕೂಲ.',
    in_dusthana: (h) => `${h} ಭಾವದಲ್ಲಿ ಇದ್ದಾನೆ (6, 8, 12ರಲ್ಲಿ ಒಂದು): ಫಲಕ್ಕೆ ಶ್ರಮ ಬೇಕು.`,
    strong_d1: (d) => `ರಾಶಿಯಿಂದ ಬಲಶಾಲಿ (${d}).`,
    neecha_d1: () => 'ರಾಶಿಯಲ್ಲಿ ನೀಚ: ಫಲ ದುರ್ಬಲ, ನೀಚ ಭಂಗ ಇಲ್ಲದಿದ್ದರೆ.',
    shatru_d1: () => 'ಶತ್ರು ಕ್ಷೇತ್ರದಲ್ಲಿ: ಫಲ ಸ್ವಲ್ಪ ದುರ್ಬಲ.',
    vargottama: () => 'ವರ್ಗೋತ್ತಮ (D1 ಮತ್ತು D9ರಲ್ಲಿ ಒಂದೇ ರಾಶಿ): ಸ್ಥಿರ ಫಲ.',
    strong_d9: (r, ex) => `ನವಾಂಶದಲ್ಲಿ ${ex ? 'ಉಚ್ಚ' : 'ಸ್ವಕ್ಷೇತ್ರ'} (D9, ${r}): ಫಲವನ್ನು ಬಲಪಡಿಸುತ್ತದೆ.`,
    neecha_d9: (r) => `ನವಾಂಶದಲ್ಲಿ ನೀಚ (D9, ${r}): ಫಲವನ್ನು ದುರ್ಬಲಗೊಳಿಸುತ್ತದೆ.`,
    combust: (light) => `ರವಿಗೆ ಹತ್ತಿರ (ಅಸ್ತಂಗತ): ಫಲ ದುರ್ಬಲ ಅಥವಾ ತಡವಾಗಬಹುದು${light ? '; ಬುಧ ಯಾವಾಗಲೂ ರವಿಯ ಹತ್ತಿರ ಇರುವುದರಿಂದ ಲಘುವಾಗಿ ಎಣಿಸಲಾಗಿದೆ' : ''}.`,
    vakram: () => 'ವಕ್ರ: ಫಲ ಹಲವು ಬಾರಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿದ ನಂತರ ಬರುತ್ತದೆ.',
    node_dispositor: (g, h) => `ರಾಹು-ಕೇತುಗಳು ತಾವಿರುವ ರಾಶಿಯ ಅಧಿಪತಿಯ ಫಲ ಕೊಡುತ್ತಾರೆ, ಇಲ್ಲಿ ${g} (${h} ಭಾವಾಧಿಪತಿ).`,
    ad_kendra_trikona: (n) => `ಮಹಾದಶಾ ನಾಥನಿಂದ ${n} ಸ್ಥಾನದಲ್ಲಿ (ಕೇಂದ್ರ ಅಥವಾ ತ್ರಿಕೋಣ): ಎರಡು ದಶೆಗಳು ಸರಾಗವಾಗಿ ಜೊತೆಗೂಡುತ್ತವೆ.`,
    ad_dusthana: (n) => `ಮಹಾದಶಾ ನಾಥನಿಂದ ${n} ಸ್ಥಾನದಲ್ಲಿ (6, 8 ಅಥವಾ 12): ಎರಡು ದಶೆಗಳ ನಡುವೆ ಸ್ವಲ್ಪ ಘರ್ಷಣೆ.`,
    ad_other: (n) => `ಮಹಾದಶಾ ನಾಥನಿಂದ ${n} ಸ್ಥಾನದಲ್ಲಿ: ಸರಾಗವೂ ಅಲ್ಲ, ಕಷ್ಟವೂ ಅಲ್ಲ.`,
    natural_friends: () => 'ಇಬ್ಬರು ಅಧಿಪತಿಗಳು ನೈಸರ್ಗಿಕ ಮಿತ್ರರು: ಇದು ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
    same_lord: () => 'ಮಹಾದಶೆಯ ಅದೇ ನಾಥ: ಅದರ ಸ್ವಂತ ಭುಕ್ತಿ.',
    pd_kendra_trikona: (n) => `ಅಂತರ್ದಶಾ ನಾಥನಿಂದ ${n} ಸ್ಥಾನದಲ್ಲಿ (ಕೇಂದ್ರ ಅಥವಾ ತ್ರಿಕೋಣ): ಅಂತರ್ದಶೆಯಲ್ಲಿ ಸರಾಗವಾಗಿ ಹೊಂದುತ್ತದೆ.`,
    pd_dusthana: (n) => `ಅಂತರ್ದಶಾ ನಾಥನಿಂದ ${n} ಸ್ಥಾನದಲ್ಲಿ (6, 8 ಅಥವಾ 12): ಅಂತರ್ದಶೆಯಲ್ಲಿ ಸ್ವಲ್ಪ ಘರ್ಷಣೆ.`,
    pd_other: (n) => `ಅಂತರ್ದಶಾ ನಾಥನಿಂದ ${n} ಸ್ಥಾನದಲ್ಲಿ: ಸರಾಗವೂ ಅಲ್ಲ, ಕಷ್ಟವೂ ಅಲ್ಲ.`,
    pd_same_lord: () => 'ಅಂತರ್ದಶೆಯ ಅದೇ ನಾಥ: ಅದರ ಸ್ವಂತ ಪ್ರತ್ಯಂತರ ದಶೆ.',
  },
  pageTitle: 'ನಿಮ್ಮ ದಶೆಗಳು',
  pageLead: 'ನಿಮ್ಮ ಈಗಿನ ವಿಂಶೋತ್ತರಿ ದಶೆಗಳು ಮತ್ತು ಪ್ರತಿಯೊಂದು ಏನು ತರುತ್ತದೆ, ನಿಮ್ಮ ಜಾತಕದಿಂದ ಶಾಸ್ತ್ರೀಯ ದಶಾ ನಿಯಮಗಳಂತೆ.',
  chartLink: 'ಈಗಿನ ದಶೆಗಳು ಏನು ತರುತ್ತವೆ? ದಶೆಗಳು ನೋಡಿ →',
  nowTitle: 'ಈಗ',
  nowLine: (m, a, p) => `${m} ಮಹಾದಶೆ · ${a} ಅಂತರ್ದಶೆ${p ? ` · ${p} ಪ್ರತ್ಯಂತರ ದಶೆ` : ''}`,
  untilLine: (m, a, p) => `ಮಹಾದಶೆ ${m} ವರೆಗೆ; ಅಂತರ್ದಶೆ ${a} ವರೆಗೆ${p ? `; ಪ್ರತ್ಯಂತರ ${p} ವರೆಗೆ` : ''}.`,
  friendship: (m, a, ms, as) => `ನೈಸರ್ಗಿಕ ಮೈತ್ರಿ ಪಟ್ಟಿಯಂತೆ: ${m} ದೃಷ್ಟಿಯಲ್ಲಿ ${a} ${ms}; ${a} ದೃಷ್ಟಿಯಲ್ಲಿ ${m} ${as}.`,
  view: { friend: 'ಮಿತ್ರ', neutral: 'ಸಮ', enemy: 'ಶತ್ರು' },
  nodeFriendship: 'ರಾಹು-ಕೇತುಗಳು ನೈಸರ್ಗಿಕ ಮೈತ್ರಿ ಪಟ್ಟಿಯಲ್ಲಿ ಇಲ್ಲ; ತಾವಿರುವ ರಾಶಿಯ ಅಧಿಪತಿಯ ಮೂಲಕ ಫಲ ಕೊಡುತ್ತಾರೆ.',
  pdTitle: (a) => `${a} ಅಂತರ್ದಶೆಯಲ್ಲಿ ಪ್ರತ್ಯಂತರ ದಶೆಗಳು`,
  pdLead: 'ಈಗಿನ ಅಂತರ್ದಶೆಯೊಳಗಿನ ಒಂಬತ್ತು ಸಣ್ಣ ದಶೆಗಳು. ಪ್ರತಿಯೊಂದನ್ನು ಅಂತರ್ದಶೆಯಂತೆ, ಒಂದು ಹಂತ ಕೆಳಗೆ, ಅಂದಾಜಿಸಲಾಗಿದೆ: ನಿಮ್ಮ ಜಾತಕದಲ್ಲಿ ಅದರ ಅಧಿಪತಿ, ಅಂತರ್ದಶಾ ನಾಥನಿಂದ ಅದರ ಸ್ಥಾನ. ವಿವರಕ್ಕೆ ಸಾಲನ್ನು ತೆರೆಯಿರಿ.',
  cols: { lord: 'ಅಧಿಪತಿ', from: 'ಇಂದ', to: 'ವರೆಗೆ', length: 'ಅವಧಿ', tone: 'ಸ್ವಭಾವ' },
  nowBadge: 'ಈಗ',
  theme: 'ಸಾಮಾನ್ಯ ವಿಷಯಗಳು',
  karaka: {
    Ravi: 'ಅಧಿಕಾರ, ತಂದೆ, ಸರ್ಕಾರ, ಚೈತನ್ಯ', Chandrudu: 'ಮನಸ್ಸು, ತಾಯಿ, ಸಾರ್ವಜನಿಕ ಜೀವನ, ಪ್ರಯಾಣ, ಭಾವನೆಗಳು',
    Kujudu: 'ಧೈರ್ಯ, ಭೂಮಿ, ಕಿರಿಯ ಒಡಹುಟ್ಟಿದವರು, ತಾಂತ್ರಿಕ ಕೆಲಸ', Budhudu: 'ಬುದ್ಧಿ, ಮಾತು, ವ್ಯಾಪಾರ, ಲೆಕ್ಕ, ಬರವಣಿಗೆ',
    Guruvu: 'ಜ್ಞಾನ, ಮಕ್ಕಳು, ಧರ್ಮ, ಗುರುಗಳು, ಧನ', Shukrudu: 'ಸುಖ, ವಾಹನ, ಕಲೆ, ಸೌಂದರ್ಯ, ಸಂಬಂಧಗಳು',
    Shani: 'ಶಿಸ್ತು, ಸೇವೆ, ಕಠಿಣ ಶ್ರಮ, ಉದ್ಯಮ, ತಾಳ್ಮೆ', Rahuvu: 'ವಿದೇಶಿ ಸಂಪರ್ಕ, ಅಸಾಮಾನ್ಯ ದಾರಿಗಳು, ತಂತ್ರಜ್ಞಾನ, ಆಕಸ್ಮಿಕ ಬದಲಾವಣೆ',
    Ketuvu: 'ವೈರಾಗ್ಯ, ಸಂಶೋಧನೆ, ಆಧ್ಯಾತ್ಮ, ತಾಂತ್ರಿಕ ಕೌಶಲ',
  },
  inChart: 'ನಿಮ್ಮ ಜಾತಕದಲ್ಲಿ',
  bringsLabel: "ಸಾಮಾನ್ಯವಾಗಿ ಕೊಡುವ ಫಲ",
  careLabel: "ಎಚ್ಚರಿಕೆ ಬೇಕಾದದ್ದು",
  lordText: {
    Ravi: { focus: "ಅಧಿಕಾರ ಮತ್ತು ಗುರುತಿಸುವಿಕೆ", brings: "ಹಿರಿಯರು ಮತ್ತು ಅಧಿಕಾರಿಗಳಿಂದ ಮನ್ನಣೆ, ನಾಯಕತ್ವದ ಅವಕಾಶ, ಸರ್ಕಾರಿ ಕೆಲಸಗಳಲ್ಲಿ ಪ್ರಗತಿ, ಗುರಿಯ ಸ್ಪಷ್ಟತೆ.", care: "ಅಹಂಕಾರ, ಅಧಿಕಾರಿಗಳೊಂದಿಗೆ ಘರ್ಷಣೆ; ಮಾತು ಸಂಯಮದಿಂದಿರಲಿ." },
    Chandrudu: { focus: "ಮನಸ್ಸು, ಮನೆ ಮತ್ತು ಪ್ರಯಾಣ", brings: "ಕುಟುಂಬ ಮತ್ತು ಜನರ ಬೆಂಬಲ, ಸಣ್ಣ ಪ್ರಯಾಣಗಳು, ಮನೆಯಲ್ಲಿ ಶಾಂತಿ, ನಿರ್ಧಾರಗಳಲ್ಲಿ ಒಳ್ಳೆಯ ಒಳನೋಟ.", care: "ಬದಲಾಗುವ ಮನೋಭಾವ; ಮನಸ್ಸು ಅಶಾಂತವಾಗಿರುವ ದಿನ ದೊಡ್ಡ ನಿರ್ಧಾರ ಬೇಡ." },
    Kujudu: { focus: "ಕ್ರಿಯಾಶೀಲತೆ ಮತ್ತು ಧೈರ್ಯ", brings: "ಧೈರ್ಯದ ಆರಂಭಗಳಿಗೆ ಶಕ್ತಿ, ಭೂಮಿ ಮತ್ತು ಆಸ್ತಿ ವಿಷಯಗಳು, ತಾಂತ್ರಿಕ ಕೆಲಸ, ಒಡಹುಟ್ಟಿದವರ ಸಹಾಯ.", care: "ಆತುರದ ಮಾತು ಮತ್ತು ವಾದ; ದೃಢವಾಗಿರಿ ಆದರೆ ಕೋಪದಿಂದಲ್ಲ." },
    Budhudu: { focus: "ಮಾತು ಮತ್ತು ವ್ಯಾಪಾರ", brings: "ವ್ಯಾಪಾರ ಒಪ್ಪಂದ, ಬರವಣಿಗೆ, ಬೋಧನೆ, ಓದು ಮತ್ತು ಪರೀಕ್ಷೆ, ಸಂಪರ್ಕ, ಕಾಗದಪತ್ರ ಕೆಲಸ ಮುಗಿಸಲು ಅನುಕೂಲ.", care: "ಗಮನ ಚದುರುವುದು, ಹೆಚ್ಚು ಕೆಲಸ ಒಪ್ಪಿಕೊಳ್ಳುವುದು; ವಿವರಗಳನ್ನು ಎರಡು ಬಾರಿ ನೋಡಿ." },
    Guruvu: { focus: "ಬೆಳವಣಿಗೆ ಮತ್ತು ಜ್ಞಾನ", brings: "ಕಲಿಕೆ, ಗುರುಗಳ ಮಾರ್ಗದರ್ಶನ, ಗೌರವ, ಆಧ್ಯಾತ್ಮಿಕ ಆಸಕ್ತಿ, ಕುಟುಂಬ ಮತ್ತು ಧನದಲ್ಲಿ ವೃದ್ಧಿ.", care: "ಅತಿಯಾದ ಆಶಾವಾದ, ಅತಿ ಖರ್ಚು; ಕೊಡುವ ಮಾತು ವಾಸ್ತವಿಕವಾಗಿರಲಿ." },
    Shukrudu: { focus: "ಸುಖ, ಸಂಪತ್ತು ಮತ್ತು ಸಂಬಂಧಗಳು", brings: "ಸುಖ, ವಾಹನ, ಕಲೆ ಮತ್ತು ಸೌಂದರ್ಯ, ಸಂಬಂಧಗಳಲ್ಲಿ ಸಾಮರಸ್ಯ, ಪಾಲುದಾರಿಕೆಯಿಂದ ಲಾಭ.", care: "ವಿಲಾಸಕ್ಕೆ ಖರ್ಚು; ಬಜೆಟ್‌ನಲ್ಲಿ ಇರಿ." },
    Shani: { focus: "ಕಠಿಣ ಶ್ರಮ ಮತ್ತು ಪುನರ್ರಚನೆ", brings: "ಶಿಸ್ತಿನಿಂದ ಸ್ಥಿರ ಫಲ, ಕೆಲಸದಲ್ಲಿ ಹೆಚ್ಚು ಜವಾಬ್ದಾರಿ, ದೀರ್ಘಾವಧಿ ಅಥವಾ ಆಸ್ತಿ ವಿಷಯಗಳಲ್ಲಿ ಪ್ರಗತಿ.", care: "ವಿಳಂಬ ಮತ್ತು ಕೆಲಸದ ಭಾರ; ಮುಂಚಿತವಾಗಿ ಯೋಜಿಸಿ, ತಾಳ್ಮೆಯಿಂದಿರಿ." },
    Rahuvu: { focus: "ಮಹತ್ವಾಕಾಂಕ್ಷೆ ಮತ್ತು ಹೊಸ ದಾರಿಗಳು", brings: "ಆಕಸ್ಮಿಕ ಅವಕಾಶಗಳು, ವಿದೇಶಿ ಸಂಪರ್ಕ, ತಂತ್ರಜ್ಞಾನ ಮತ್ತು ಹೊಸ ಆಲೋಚನೆ, ಅಸಾಮಾನ್ಯ ದಾರಿಗಳಿಂದ ಲಾಭ.", care: "ಚಡಪಡಿಕೆ, ಅತಿಯಾದ ಯೋಚನೆ; ತುಂಬಾ ಒಳ್ಳೆಯದಾಗಿ ಕಾಣುವ ಪ್ರಸ್ತಾಪಗಳನ್ನು ಪರಿಶೀಲಿಸಿ." },
    Ketuvu: { focus: "ವೈರಾಗ್ಯ ಮತ್ತು ಅಂತರ್ಮುಖತೆ", brings: "ಸಂಶೋಧನೆ, ಆಧ್ಯಾತ್ಮಿಕ ಸಾಧನೆ, ತಾಂತ್ರಿಕ ಆಳ, ಬೇಡವಾದದ್ದನ್ನು ಬಿಡುವುದು.", care: "ಯೋಜನೆಗಳಲ್ಲಿ ಆಕಸ್ಮಿಕ ಬದಲಾವಣೆ, ಸಣ್ಣ ತಪ್ಪುಗ್ರಹಿಕೆ; ಹೊಂದಿಕೊಳ್ಳುವವರಾಗಿರಿ." },
  },
  duration: (y, m, d) => [y && `${y} ವರ್ಷ`, m && `${m} ತಿಂಗಳು`, d && `${d} ದಿನ`].filter(Boolean).join(' ') || '0 ದಿನ',
  fullTables: 'ಪೂರ್ಣ ಮಹಾದಶೆ ಮತ್ತು ಅಂತರ್ದಶೆ ಪಟ್ಟಿಗಳು "ನಿಮ್ಮ ಜಾತಕ" ಪುಟದಲ್ಲಿವೆ.',
  noPeriod: 'ಈ ದಿನಾಂಕಕ್ಕೆ ನಡೆಯುತ್ತಿರುವ ದಶೆ ಇಲ್ಲ.',
};

const ta: DasaDict = {
  title: 'உங்கள் தற்போதைய தசைகள்: என்ன தரும்',
  lead: 'உங்கள் ஜாதகத்திலிருந்து பாரம்பரிய தசா விதிகளின்படி கணக்கிடப்பட்டது. இவை போக்குகள் மட்டுமே, நிகழ்வுகளின் கணிப்பு அல்ல.',
  maha: (l) => `${l} மகா தசை`,
  antar: (l) => `${l} புக்தி`,
  range: (a, b) => `${a} – ${b}`,
  tone: { favourable: 'சாதகம்', mixed: 'கலவை', effort: 'முயற்சி தேவை' },
  toneLine: {
    favourable: 'பொதுவாக உதவிகரம்: இந்த விஷயங்களை வளர்க்க நல்ல நேரம்.',
    mixed: 'உதவியும் முயற்சியும் கலந்தது: தொடர்ந்த உழைப்பு பலன் தரும்.',
    effort: 'இங்கு முன்னேற்றம் முயற்சியால் வரும்: பொறுமையும் திட்டமிடலும் உதவும்.',
  },
  areas: 'முன்வரும் வாழ்க்கை விஷயங்கள்',
  supports: 'சாதகங்கள்',
  watch: 'கவனிக்க',
  notes: 'மேலும் கவனிக்க',
  none: '—',
  score: (s) => `மதிப்பெண் ${s}: ஒவ்வொரு சாதகத்துக்கும் +1, ஒவ்வொரு எச்சரிக்கைக்கும் −1. +2 அல்லது மேல் சாதகம், −2 அல்லது கீழ் முயற்சி தேவை.`,
  disclaimer: 'பாரம்பரிய பராசர விதிகளின்படி ஜாதகத்தின் பொதுவான போக்குகள். இவை குறிப்பிட்ட நிகழ்வுகளைக் கணிப்பதில்லை. முக்கிய முடிவுகளுக்குத் தகுதியான ஜோதிடரை அணுகவும்.',
  ord: (n) => `${n}ஆம்`,
  house: {
    1: 'தான், இயல்பு, வாழ்க்கைத் திசை', 2: 'குடும்பம், பேச்சு, சேமிப்பு', 3: 'தைரியம், முயற்சி, உடன்பிறப்புகள், குறும் பயணம்',
    4: 'வீடு, தாய், சொத்து, மன அமைதி', 5: 'குழந்தைகள், அறிவு, பூர்வ புண்ணியம்', 6: 'போட்டி, கடன், சேவை, உடல்நலப் பராமரிப்பு',
    7: 'வாழ்க்கைத் துணை, கூட்டாண்மை, வணிகம்', 8: 'திடீர் மாற்றங்கள், ஆராய்ச்சி, பரம்பரைச் சொத்து', 9: 'பாக்கியம், தந்தை, குரு, உயர் கல்வி',
    10: 'தொழில், அந்தஸ்து, கர்மம்', 11: 'லாபம், வருமானம், விருப்பங்கள்', 12: 'செலவு, வெளிநாடு, ஓய்வு',
  },
  f: {
    lagna_lord: (g) => `${g} உங்கள் லக்னாதிபதி (1ஆம் பாவம்): இந்தத் தசை உங்களையும் உங்கள் திசையையும் மையமாகக் கொண்டது.`,
    yogakaraka: (g, h) => `${g} உங்கள் யோககாரகர் (${h} பாவங்களின் அதிபதி, கேந்திரமும் திரிகோணமும்): மிக உதவிகரமான ஆதிபத்தியம்.`,
    trikona_lord: (g, h) => `${g} ${h}ஆம் பாவத்தின் அதிபதி, திரிகோணம்: பாக்கியமும் புண்ணியமும் துணை.`,
    dusthana_lord: (g, h) => `${g} ${h}ஆம் பாவத்தின் அதிபதி (6, 8, 12இல் ஒன்று): அந்த விஷயங்களில் முயற்சியும் தடைகளும்.`,
    viparita_raja: (g, h, y) => `${g} ${h}ஆம் பாவாதிபதியாக 6, 8 அல்லது 12இல் உள்ளார் (${y}): சிரமத்துக்குப் பின் உயர்வு.`,
    kendradhipatya: (g, h) => `இயற்கைச் சுபரான ${g} கேந்திர ${h}ஆம் பாவத்தின் அதிபதி: சுபத்தன்மை குறையும் (கேந்திராதிபத்திய தோஷம்).`,
    in_kendra_trikona: (h) => `${h} பாவத்தில் உள்ளார், கேந்திரம் அல்லது திரிகோணம்: பலன்கள் எளிதாக வரும்.`,
    in_11: () => '11ஆம் பாவத்தில் உள்ளார்: லாபத்துக்கும் விருப்பங்களுக்கும் சாதகம்.',
    in_dusthana: (h) => `${h} பாவத்தில் உள்ளார் (6, 8, 12இல் ஒன்று): பலனுக்கு முயற்சி தேவை.`,
    strong_d1: (d) => `ராசியால் பலம் (${d}).`,
    neecha_d1: () => 'ராசியில் நீசம்: பலன் பலவீனம், நீச பங்கம் இல்லையெனில்.',
    shatru_d1: () => 'பகை வீட்டில்: பலன் சற்று பலவீனம்.',
    vargottama: () => 'வர்கோத்தமம் (D1, D9இல் ஒரே ராசி): நிலையான பலன்.',
    strong_d9: (r, ex) => `நவாம்சத்தில் ${ex ? 'உச்சம்' : 'ஆட்சி'} (D9, ${r}): பலனை வலுப்படுத்தும்.`,
    neecha_d9: (r) => `நவாம்சத்தில் நீசம் (D9, ${r}): பலனைப் பலவீனப்படுத்தும்.`,
    combust: (light) => `சூரியனுக்கு அருகில் (அஸ்தங்கம்): பலன் பலவீனமாக அல்லது தாமதமாக வரலாம்${light ? '; புதன் எப்போதும் சூரியன் அருகே இருப்பதால் லேசாகக் கணக்கிடப்பட்டது' : ''}.`,
    vakram: () => 'வக்கிரம்: பலன் பெரும்பாலும் மீண்டும் மீண்டும் முயன்ற பின் வரும்.',
    node_dispositor: (g, h) => `ராகு கேது தாம் இருக்கும் ராசியின் அதிபதியின் பலனைத் தருவர், இங்கே ${g} (${h} பாவாதிபதி).`,
    ad_kendra_trikona: (n) => `மகா தசை நாதனிலிருந்து ${n} இடத்தில் (கேந்திரம் அல்லது திரிகோணம்): இரு தசைகளும் இணக்கமாகச் செல்லும்.`,
    ad_dusthana: (n) => `மகா தசை நாதனிலிருந்து ${n} இடத்தில் (6, 8 அல்லது 12): இரு தசைகளுக்கிடையே சிறு உரசல்.`,
    ad_other: (n) => `மகா தசை நாதனிலிருந்து ${n} இடத்தில்: எளிதும் இல்லை, கடினமும் இல்லை.`,
    natural_friends: () => 'இரு அதிபதிகளும் இயற்கை நண்பர்கள்: இது உதவும்.',
    same_lord: () => 'மகா தசை நாதனே: தன் சொந்த புக்தி.',
    pd_kendra_trikona: (n) => `புக்தி நாதனிலிருந்து ${n} இடத்தில் (கேந்திரம் அல்லது திரிகோணம்): புக்தியில் இணக்கமாகப் பொருந்தும்.`,
    pd_dusthana: (n) => `புக்தி நாதனிலிருந்து ${n} இடத்தில் (6, 8 அல்லது 12): புக்தியில் சிறு உரசல்.`,
    pd_other: (n) => `புக்தி நாதனிலிருந்து ${n} இடத்தில்: எளிதும் இல்லை, கடினமும் இல்லை.`,
    pd_same_lord: () => 'புக்தி நாதனே: தன் சொந்த அந்தரம்.',
  },
  pageTitle: 'உங்கள் தசைகள்',
  pageLead: 'உங்கள் தற்போதைய விம்சோத்தரி தசைகளும் ஒவ்வொன்றும் என்ன தரும் என்பதும், உங்கள் ஜாதகத்திலிருந்து பாரம்பரிய தசா விதிகளின்படி.',
  chartLink: 'தற்போதைய தசைகள் என்ன தரும்? தசைகள் பாருங்கள் →',
  nowTitle: 'இப்போது',
  nowLine: (m, a, p) => `${m} மகா தசை · ${a} புக்தி${p ? ` · ${p} அந்தரம்` : ''}`,
  untilLine: (m, a, p) => `மகா தசை ${m} வரை; புக்தி ${a} வரை${p ? `; அந்தரம் ${p} வரை` : ''}.`,
  friendship: (m, a, ms, as) => `இயற்கை நட்பு அட்டவணைப்படி: ${m} பார்வையில் ${a} ${ms}; ${a} பார்வையில் ${m} ${as}.`,
  view: { friend: 'நண்பர்', neutral: 'சமம்', enemy: 'பகைவர்' },
  nodeFriendship: 'ராகு கேது இயற்கை நட்பு அட்டவணையில் இல்லை; தாம் இருக்கும் ராசியின் அதிபதி வழியாகப் பலன் தருவர்.',
  pdTitle: (a) => `${a} புக்தியில் அந்தரங்கள்`,
  pdLead: 'தற்போதைய புக்திக்குள் உள்ள ஒன்பது சிறு காலங்கள். ஒவ்வொன்றும் புக்தி போலவே, ஒரு படி கீழே, மதிப்பிடப்பட்டது: உங்கள் ஜாதகத்தில் அதன் அதிபதி, புக்தி நாதனிலிருந்து அதன் இடம். விவரத்துக்கு வரிசையைத் திறக்கவும்.',
  cols: { lord: 'அதிபதி', from: 'முதல்', to: 'வரை', length: 'காலம்', tone: 'தன்மை' },
  nowBadge: 'இப்போது',
  theme: 'பொதுவான விஷயங்கள்',
  karaka: {
    Ravi: 'அதிகாரம், தந்தை, அரசு, உயிர்ச்சக்தி', Chandrudu: 'மனம், தாய், பொது வாழ்க்கை, பயணம், உணர்வுகள்',
    Kujudu: 'தைரியம், நிலம், இளைய உடன்பிறப்புகள், தொழில்நுட்பப் பணி', Budhudu: 'அறிவு, பேச்சு, வணிகம், கணக்கு, எழுத்து',
    Guruvu: 'ஞானம், குழந்தைகள், தர்மம், குருமார், செல்வம்', Shukrudu: 'சுகம், வாகனம், கலை, அழகு, உறவுகள்',
    Shani: 'ஒழுக்கம், சேவை, கடின உழைப்பு, தொழில், பொறுமை', Rahuvu: 'வெளிநாட்டுத் தொடர்பு, வழக்கமில்லா வழிகள், தொழில்நுட்பம், திடீர் மாற்றங்கள்',
    Ketuvu: 'பற்றின்மை, ஆராய்ச்சி, ஆன்மிகம், தொழில்நுட்பத் திறன்',
  },
  inChart: 'உங்கள் ஜாதகத்தில்',
  bringsLabel: "பொதுவாகத் தரும் பலன்கள்",
  careLabel: "கவனமாக இருக்க வேண்டியவை",
  lordText: {
    Ravi: { focus: "அதிகாரமும் அங்கீகாரமும்", brings: "மூத்தவர்கள், அதிகாரிகளிடமிருந்து அங்கீகாரம், தலைமை வாய்ப்புகள், அரசு தொடர்பான பணிகளில் முன்னேற்றம், இலக்கில் தெளிவு.", care: "அகந்தை, அதிகாரிகளுடன் மோதல்; பேச்சை நிதானமாக வைத்திருங்கள்." },
    Chandrudu: { focus: "மனம், வீடு, பயணம்", brings: "குடும்பம், மக்களின் ஆதரவு, குறும் பயணங்கள், வீட்டில் அமைதி, முடிவுகளில் நல்ல உள்ளுணர்வு.", care: "மாறும் மனநிலை; மனம் அமைதியற்ற நாளில் பெரிய முடிவுகள் வேண்டாம்." },
    Kujudu: { focus: "செயலும் தைரியமும்", brings: "துணிச்சலான தொடக்கங்களுக்கு ஆற்றல், நிலம், சொத்து விஷயங்கள், தொழில்நுட்பப் பணி, உடன்பிறப்புகளின் உதவி.", care: "அவசரப் பேச்சு, வாக்குவாதம்; உறுதியாக இருங்கள், கோபத்தில் அல்ல." },
    Budhudu: { focus: "தொடர்பும் வணிகமும்", brings: "வணிக ஒப்பந்தங்கள், எழுத்து, கற்பித்தல், படிப்பு, தேர்வுகள், தொடர்புகள், ஆவணப் பணிகளை முடிக்க உகந்தது.", care: "சிதறும் கவனம், அதிக பணிகளை ஏற்பது; விவரங்களை இருமுறை சரிபாருங்கள்." },
    Guruvu: { focus: "வளர்ச்சியும் ஞானமும்", brings: "கல்வி, குருமாரின் வழிகாட்டல், மரியாதை, ஆன்மிக ஆர்வம், குடும்பம், செல்வத்தில் வளர்ச்சி.", care: "அதீத நம்பிக்கை, அதிகச் செலவு; வாக்குறுதிகளை நடைமுறைக்கேற்ப வையுங்கள்." },
    Shukrudu: { focus: "சுகம், செல்வம், உறவுகள்", brings: "சுகம், வாகனம், கலை, அழகு, உறவுகளில் இணக்கம், கூட்டாண்மையால் லாபம்.", care: "ஆடம்பரச் செலவு; வரவுசெலவுத் திட்டத்துக்குள் இருங்கள்." },
    Shani: { focus: "கடின உழைப்பும் மறுசீரமைப்பும்", brings: "ஒழுக்கத்தால் நிலையான பலன், வேலையில் அதிகப் பொறுப்பு, நீண்டகால அல்லது சொத்து விஷயங்களில் முன்னேற்றம்.", care: "தாமதங்கள், அதிக வேலைச்சுமை; முன்கூட்டியே திட்டமிட்டு பொறுமையாக இருங்கள்." },
    Rahuvu: { focus: "லட்சியமும் புதிய வழிகளும்", brings: "திடீர் வாய்ப்புகள், வெளிநாட்டுத் தொடர்பு, தொழில்நுட்பம், புதிய யோசனைகள், வழக்கமில்லா வழிகளில் லாபம்.", care: "அமைதியின்மை, அதிகம் யோசித்தல்; மிக நல்லதாகத் தோன்றும் வாய்ப்புகளைச் சரிபாருங்கள்." },
    Ketuvu: { focus: "பற்றின்மையும் அகப்பயணமும்", brings: "ஆராய்ச்சி, ஆன்மிகப் பயிற்சி, தொழில்நுட்ப ஆழம், தேவையில்லாததை விட்டுவிடுதல்.", care: "திட்டங்களில் திடீர் மாற்றம், சிறு தவறான புரிதல்கள்; நெகிழ்வாக இருங்கள்." },
  },
  duration: (y, m, d) => [y && `${y} ஆ`, m && `${m} மா`, d && `${d} நா`].filter(Boolean).join(' ') || '0 நா',
  fullTables: 'முழு மகா தசை, புக்தி அட்டவணைகள் "உங்கள் ஜாதகம்" பக்கத்தில் உள்ளன.',
  noPeriod: 'இந்தத் தேதிக்கு நடப்பு தசை இல்லை.',
};

export const DASA: Record<Locale, DasaDict> = { en, hi, te, kn, ta };
