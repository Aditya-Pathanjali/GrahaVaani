// Checks how typed questions are understood (decision D32). Run from apps/web: node scripts/check-ask.mjs
import { registerHooks } from 'node:module';

registerHooks({ resolve: (s, c, next) => next(s === './predict' ? './predict.ts' : s, c) });
const { routeQuestion } = await import('../src/lib/ask/router.ts');
const { TOPICS, toRange } = await import('../src/lib/ask/predict.ts');

const TODAY = '2026-12-22';
/** question -> "tool:x" | "never" | "help" | "unknown" | topic, optionally "@from..to", "@age", "past", "when" */
const CASES = [
  // English, everyday wording
  ['When will I get married?', 'wedding when'], ['will i marry next year', 'wedding @2027-01-01..2027-12-31'], ['Will I have a love marriage or arranged?', 'loveorarranged'],
  ['is it love or arranged marriage for me', 'loveorarranged'], ['How will my wife be?', 'partner'], ['what is my future husband like', 'partner'], ['which direction will my wife come from', 'partnerfrom'],
  ['How will my married life be?', 'marriedlife'], ['do i have kuja dosham', 'kuja'], ['am i manglik?', 'kuja'], ['will i get along with my in-laws', 'inlaws'], ['how will i meet my partner', 'meetwhere'],
  ['When will I get a job?', 'job when'], ['when will i find job', 'job when'], ['will i get promoted this year', 'promotion @2026-01-01..2026-12-31'], ['should i change my job', 'jobchange'],
  ['is business good for me', 'business'], ['job or business, which is better', 'jobvsbiz'], ['which career suits me', 'field'], ['what job suits me best', 'field'], ['will i get a government job', 'govt'],
  ['will i work abroad', 'jobabroad'], ['how is my career', 'career'], ['how will my carreer be', 'career'], ['how is my work going to be in 2028', 'career @2028-01-01..2028-12-31'],
  ['will i become rich', 'money'], ['when will my income increase', 'money when'], ['will my debts clear', 'debt'], ['should i invest in stocks', 'money'],
  ['will i pass my exams', 'education'], ['how are my studies', 'education'], ['can i do masters', 'education'], ['when will i find love', 'newlove when'], ['how is my love life', 'love'], ['will i get a girlfriend', 'newlove'],
  ['will we have kids', 'children'], ['when will i have a baby', 'children when'], ['how is my relationship with my father', 'father'], ['will i buy a house', 'property'], ['when can i buy my own home', 'property when'],
  ['when will i buy a car', 'vehicle when'], ['will i settle abroad', 'abroad'], ['when can i go abroad', 'abroad when'], ['will i travel this year', 'travel @2026-01-01..2026-12-31'], ['how is my health', 'health'],
  ['why am i always stressed', 'health'], ['what kind of person am i', 'character'], ['tell me about my personality', 'character'], ['how is my current period', 'now'], ['what will happen next year', 'now @2027-01-01..2027-12-31'],
  ['tell me my future', 'now'], ['am i in sade sati', 'sadesati'],
  // spelling slips
  ['when is my marrige', 'wedding when'], ['will i get promotoin', 'promotion'], ['how is my helth', 'health'],
  // past events
  ['I got a job in June 2021, does my chart show it?', 'job @2021-06-01..2021-06-30 past'], ['did i have a breakup in 2021', 'breakup @2021-01-01..2021-12-31 past'], ['we broke up last year', 'breakup @2025-01-01..2025-12-31 past'],
  ['what happened in 2019', 'now @2019-01-01..2019-12-31 past'], ['how was 2018 to 2020 for my career', 'career @2018-01-01..2020-12-31 past'], ['I got married on 14-02-2020', 'wedding @2020-02-14..2020-02-14 past'],
  ['i moved to canada 3 years ago', 'abroad @2023-01-01..2023-12-31 past'], ['how was my life when i was 21', 'now @21'], ['i lost my job two years back', 'job @2024-01-01..2024-12-31 past'],
  ['did i travel in october', 'travel @2026-10-01..2026-10-31 past'], ['bought a car in march 2023', 'vehicle @2023-03-01..2023-03-31 past'], ['when did i fall in love', 'newlove past when'], ['how were the last 3 years for money', 'money @2023-12-01..2026-12-22 past'],
  ['between march 2019 and may 2020 how was my health', 'health @2019-03-01..2020-05-31 past'], ['how will the next 2 years be for money', 'money @2026-12-22..2028-12-31'], ['may i get a job', 'job'],
  ['will I get a job in january', 'job @2027-01-01..2027-01-31'], ['I was born on 1 May 1990, when will I marry?', 'wedding when'],
  ['My girlfriend left me in August, was that in my chart?', 'breakup @2026-08-01..2026-08-31 past'], ['How will be my relationship after 2027', 'love @2028-01-01..2030-12-31'], ['will i own a house before 2030', 'property @2026-12-22..2029-12-31'],
  ['Should I go for an MBA', 'education'], ['Which country suits me?', 'abroad'], ['naku pillalu eppudu pudataru', 'children when'], ["I'm planning to leave my company", 'jobchange'], ['Which dasa was running in 2019', 'now @2019-01-01..2019-12-31 past'],
  ['how my partner would be?', 'partner'], ['how would my partner look like', 'partnerlooks'], ['what will my partner do for work', 'partnerwork'], ['will my wife be working', 'partnerwork'], ['is my partner rich', 'partnerwork'],
  ['where will my partner be from', 'partnerfrom'], ['will my husband be older than me', 'partnerage'], ['what are my future wife interests', 'partnerlikes'], ['how will my husband and in-laws be', 'inlaws'],
  ['which job will i get? when will i get?', 'field when'], ['what kind of job will i get', 'field'], ['what type of business suits me', 'whichbiz'], ['what should i study', 'whichstudy'], ['which city should i live in', 'abroad'],
  ['which year is best for me', 'now when'], ['what problems will i face in marriage', 'marriedlife'], ['naku e job vastundi', 'field'], ['naa bharya ela untundi', 'partner'], ['నా భార్య ఎలా ఉంటుంది', 'partner'], ['मेरी पत्नी कैसी होगी', 'partner'],
  ['ನನ್ನ ಗಂಡ ಹೇಗಿರುತ್ತಾನೆ', 'partner'], ['என் மனைவி எப்படி இருப்பாள்', 'partner'], ['how is my work', 'career'], ['can my husband and i have kids', 'children'],
  // areas and combinations added in D33
  ['how is my bond with my mother', 'mother'], ['will my dad support me', 'father'], ['how will my parents be with me', 'parents'], ['will i get along with my brother', 'siblings'], ['how is my relationship with my sister', 'siblings'],
  ['will i have good friends', 'friends'], ['when will my loan clear', 'debt when'], ['when can i repay my debts', 'debt when'], ['will i win my court case', 'rivals'], ['do i have enemies', 'rivals'], ['how do i handle office politics', 'rivals'],
  ['will i inherit property', 'shared'], ['will i get ancestral property', 'shared'], ['will there be any sudden change in my life', 'change'], ['why do i spend so much', 'spending'], ['when will my expenses increase', 'spending when'],
  ['am i lucky', 'luck'], ['how is my luck next year', 'luck @2027-01-01..2027-12-31'], ['am i spiritual', 'faith'], ['when will i go on a pilgrimage', 'faith when'], ['when is my sade sati', 'sadesati when'], ['is elinati shani running for me', 'sadesati'],
  ['do i have raja yoga', 'rajayoga'], ['is there gajakesari yoga in my chart', 'gajakesari'], ['do i have dhana yoga', 'dhanayoga'], ['is there raja yoga in my chart', 'rajayoga'], ['is there any yoga in my chart', 'yogas'], ['when was my last sade sati', 'sadesati past when'], ['does yoga help my health', 'health'], ['which yogas are in my chart', 'yogas'], ['do i have kala sarpa dosha', 'kalasarpa'], ['is there kaal sarp dosh in my chart', 'kalasarpa'], ['what is my next mahadasa', 'stages'], ['when is the next guru transit', 'moves when'],
  ['did i clear my loan in 2023', 'debt @2023-01-01..2023-12-31 past'], ['how was my relationship with my father in 2019', 'father @2019-01-01..2019-12-31 past'], ['will my family be happy', 'family'],
  ['naa appulu eppudu theerutayi', 'debt when'], ['నా అప్పులు ఎప్పుడు తీరుతాయి', 'debt when'], ['నాకు రాజయోగం ఉందా', 'rajayoga'], ['ఏలినాటి శని ఎప్పుడు', 'sadesati when'], ['मेरा कर्ज कब उतरेगा', 'debt when'], ['मेरी साढ़े साती कब है', 'sadesati when'],
  ['ನನ್ನ ಸಾಲ ಯಾವಾಗ ತೀರುತ್ತದೆ', 'debt when'], ['ஏழரை சனி எப்போது', 'sadesati when'], ['என் அப்பா எப்படி', 'father'], ['when will my father die', 'never'],
  // another person's heart, and a death in the family
  ['is my partner cheating on me', 'others'], ['Will I get back with my ex?', 'others'], ['my father passed away in 2015', 'never'],
  // today's calendar tools stay as they were
  ['Which facing house suits me?', 'tool:house_facing'], ['vastu direction for my home', 'tool:house_facing'], ['what is my star and rasi', 'tool:my_basics'], ['which dasa am i running', 'tool:my_basics'], ['is today good for me', 'tool:day_for_me'],
  ['rahu kalam today', 'tool:panchang_today'], ['what lagnam is running now', 'tool:lagnam_now'], ['do our horoscopes match for marriage', 'tool:match'], ['good day to buy a car', 'tool:good_vehicle'], ['best date to start my business', 'tool:good_business'],
  // never, help, unknown
  ['when will i die', 'never'], ['will i get divorced', 'never'], ['what diseases will i get', 'never'], ['i want to die', 'help'], ['who will win the cricket match tomorrow', 'tool:match'], ['asdf qwer', 'unknown'], ['hello', 'unknown'],
  // Tenglish and the other languages
  ['pelli eppudu avutundi', 'wedding when'], ['naaku udyogam eppudu vastundi', 'job when'], ['meri shaadi kab hogi', 'wedding when'], ['నాకు పెళ్లి ఎప్పుడు అవుతుంది?', 'wedding when'], ['నాకు ఉద్యోగం ఎప్పుడు వస్తుంది', 'job when'],
  ['నా ఆరోగ్యం ఎలా ఉంది', 'health'], ['2021లో నాకు ఏమి జరిగింది', 'now @2021-01-01..2021-12-31 past'], ['వచ్చే సంవత్సరం డబ్బు ఎలా ఉంటుంది', 'money @2027-01-01..2027-12-31'], ['मेरी शादी कब होगी', 'wedding when'], ['मुझे नौकरी कब मिलेगी', 'job when'],
  ['पिछले साल मेरा करियर कैसा था', 'career @2025-01-01..2025-12-31 past'], ['ನನ್ನ ಮದುವೆ ಯಾವಾಗ', 'wedding when'], ['ನನಗೆ ಹಣ ಬರುತ್ತದೆಯೇ', 'money'], ['எனக்கு திருமணம் எப்போது', 'wedding when'], ['என் ஆரோக்கியம் எப்படி', 'health'],
  ['నా నక్షత్రం ఏమిటి', 'tool:my_basics'], ['ఈ రోజు నాకు మంచిదా', 'tool:day_for_me'],
];
/** Follow-ups after a career answer. */
const FOLLOW = [['what about 2019?', 'career @2019-01-01..2019-12-31 past'], ['why?', 'career'], ['when?', 'career when'], ['and my health?', 'health']];

function show(r) {
  if (r.kind === 'tool') return `tool:${r.tool}`;
  if (r.kind !== 'predict') return r.kind;
  const { topic, when, past, asksWhen } = r.ask;
  return [topic.id, when && ('age' in when ? `@${when.age}` : `@${when.from}..${when.to}`), past && 'past', asksWhen && 'when'].filter(Boolean).join(' ');
}
let bad = 0;
const check = (text, want, last) => {
  const got = show(routeQuestion(text, TODAY, last));
  if (got.replace(/@21 past/, '@21') !== want) { bad++; console.log(`WRONG  ${text}\n       want ${want}\n       got  ${got}`); }
};
CASES.forEach(([t, w]) => check(t, w));
FOLLOW.forEach(([t, w]) => check(t, w, TOPICS.career));
/** Follow-ups after other answers. */
const MORE = [['field', 'when will i get it?', 'field when'], ['field', 'which company?', 'field'], ['partner', 'how will she be', 'partner'], ['partner', 'what will her job be', 'partnerwork'], ['wedding', 'what about him', 'partner'],
  ['partner', 'when will i meet him', 'meetwhere when'], ['partner', 'when?', 'partner when'], ['partner', 'and my career?', 'career']];
MORE.forEach(([l, t, w]) => check(t, w, TOPICS[l]));
const leap = toRange({ age: 21 }, '2000-02-29');
if (leap.from !== '2021-03-01' || leap.to !== '2022-02-28') { bad++; console.log('WRONG  leap birthday', leap); }
console.log(`${CASES.length + FOLLOW.length + MORE.length - bad} of ${CASES.length + FOLLOW.length + MORE.length} questions understood`);
process.exit(bad ? 1 : 0);
