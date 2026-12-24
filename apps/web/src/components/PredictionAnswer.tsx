'use client';

import Link from 'next/link';

import { NowList, PeriodList, Statements } from '@/components/PredictionParts';
import type { PredictionQuestion } from '@/lib/ask/router';
import { fmtDate } from '@/lib/glossary';
import { useI18n } from '@/lib/i18n/client';
import { PREDICTIONS } from '@/lib/i18n/ui-predictions';
import type { AskedTime, Period, PredictionDetail, Statement } from '@/lib/predictions-types';
import { ROUTES } from '@/lib/routes';

const LEVELS = ['light', 'good', 'strong'];

/** "June 2021", "2021", "2018 to 2020" or exact dates, whichever fits the time asked about. */
function timeName({ from, to }: { from: string; to: string }): string {
  const [y1, y2] = [from.slice(0, 4), to.slice(0, 4)];
  if (from === to) return fmtDate(from);
  if (from.endsWith('-01-01') && to.endsWith('-12-31')) return y1 === y2 ? y1 : `${y1} to ${y2}`;
  const my = (d: string) => fmtDate(d).split(' ').slice(1).join(' ');
  return my(from) === my(to) ? my(from) : `${my(from)} to ${my(to)}`;
}

const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const lower = (s: string) => s[0].toLowerCase() + s.slice(1);

/** The statements that answer this topic first, then the ones that stand out most in the chart. */
function pick(statements: Statement[], kinds: string[] = [], n = 3, only = false): Statement[] {
  const direct = statements.filter((s) => kinds.some((k) => s.kind === k || s.kind.startsWith(`${k}.`)));
  if (only && direct.length > 0) return direct.slice(0, n);
  return [...direct, ...statements.filter((s) => !direct.includes(s))].slice(0, n);
}

/** The best few periods, back in date order. */
function best(periods: Period[], n: number): Period[] {
  return [...periods].sort((a, b) => LEVELS.indexOf(b.level) - LEVELS.indexOf(a.level) || a.from.localeCompare(b.from)).slice(0, n)
    .sort((a, b) => a.from.localeCompare(b.from));
}

/** One question answered from the person's own predictions, in fixed wording (decision D32). */
export function PredictionAnswer({ ask, d, who, forWhom }: { ask: PredictionQuestion; d: PredictionDetail; who?: string; forWhom: string }) {
  const { locale } = useI18n();
  const p = PREDICTIONS[locale];
  // "Which job?" is a description; its dates are used only when the question asks when.
  const topic = { ...ask.topic, events: ask.topic.events ?? (ask.asksWhen || d.asked ? ask.topic.whenEvents : undefined) };
  const { area } = d;
  if (area.unavailable) return <p role="alert">This could not be worked out just now. Please try again later.</p>;

  const facts = (area.facts ?? []).filter((x) => topic.facts?.includes(x.label));
  const meters = (area.meters ?? []).filter((x) => topic.meters?.includes(x.label));
  const about = d.asked ? null : d.periods.filter((x) => !x.care || topic.area === 'health' || topic.area === 'change' || topic.events?.some((e) => x.events.includes(e))).filter((x) => !topic.events || x.events.some((e) => topic.events?.includes(e)));
  const shown = topic.show === 'yogas' || !topic.show ? [] : (ask.past && topic.show === 'phases' ? area.past_phases : area[topic.show]) ?? [];
  const direct = facts.length > 0 || meters.length > 0 || shown.length > 0;

  return (
    <div className="ask-answer ask-pred" lang="en">
      {who !== undefined && <p className="ask-who" lang={locale}>{forWhom}</p>}
      {ask.exact && <p>A chart cannot give an exact name, number, count or place. This is what it does show.</p>}
      {topic.id === 'partnerlooks' && <p>Astromihira does not predict looks. This is what your chart says about your partner’s nature.</p>}
      {d.asked ? (
        <>
          <TimeAnswer a={d.asked} ask={{ ...ask, topic }} />
          {ask.open && d.asked.events.length > 0 && area.headline && (
            <><p><b>In general:</b> {area.headline}</p><Statements items={pick(area.statements ?? [], topic.kinds, 2, topic.only)} /></>
          )}
        </>
      ) : (
        <>
          {ask.asksWhen && about && topic.area !== 'now' ? <WhenLead periods={about} years={topic.area === 'marriage' ? 6 : 4} />
            : !direct && !topic.show && !(topic.kinds && !topic.events) && <p className="ask-lead">{area.headline}</p>}
          {!ask.asksWhen && !direct && !topic.show && !topic.only && !(topic.kinds && !topic.events) && area.now_lead && <p><b>Right now:</b> {area.now_lead}</p>}
          {ask.asksWhen && about && about.length > 0 && <PeriodList items={best(about, 4)} />}
          {facts.length > 0 && <dl className="pred-facts">{facts.map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>}
          {meters.length > 0 && <ul>{meters.map((m) => <li key={m.label}><b>{m.label} {m.score}/10:</b> {m.text}</li>)}</ul>}
          {shown.length > 0 && <NowList items={shown} />}
          {topic.show === 'phases' && ask.past && shown.length === 0 && <p className="ask-lead">No finished Shani phase is found since birth.</p>}
          {topic.yoga ? <OneYoga name={topic.yoga} all={area.yogas ?? []} />
            : topic.show === 'yogas' ? (area.yogas?.length ? <Statements items={area.yogas} /> : <p className="ask-lead">None of the yogas checked here is in your chart.</p>)
            : topic.show || topic.id === 'kalasarpa' ? null : area.id === 'now' && area.now ? <NowList items={area.now} />
            : <Statements items={pick(area.statements ?? [], topic.kinds, topic.id.startsWith('partner') && topic.id !== 'partner' ? 1 : ask.asksWhen || direct ? 2 : topic.id === 'kuja' ? 1 : 3, topic.only)} />}
          {!ask.asksWhen && topic.events && about && about.length > 0 && (
            <><p><b>Coming periods</b></p><PeriodList items={best(about, 2)} /></>
          )}
        </>
      )}
      <p className="hint" lang={locale}>{p.notice}</p>
      {p.englishOnly && <p className="hint" lang={locale}>{p.englishOnly}</p>}
      <p><Link href={`${ROUTES.predictions.path}?area=${area.id}`}>See all {lower(area.title)} predictions →</Link></p>
    </div>
  );
}

/** "Do I have Raja yoga?": yes or no first, then the other yogas out of the way. */
function OneYoga({ name, all }: { name: string; all: Statement[] }) {
  const mine = all.filter((s) => s.kind === `yoga.${name}` || s.kind === `yoga.${name} weak`);
  const rest = all.filter((s) => !mine.includes(s));
  const weak = mine[0]?.kind.endsWith(' weak');
  return (
    <>
      <p className="ask-lead">{mine.length === 0 ? `No clear ${name} yoga is found in your chart.` : weak ? `Yes, but ${name} yoga is under pressure in your chart.` : `Yes, ${name} yoga is in your chart.`}</p>
      {mine.length > 0 && <Statements items={mine} />}
      {rest.length > 0 && <details className="pred-why"><summary>Other yogas in your chart ({rest.length})</summary><Statements items={rest} /></details>}
    </>
  );
}

function WhenLead({ periods, years }: { periods: Period[]; years: number }) {
  const top = periods.filter((x) => x.level !== 'light');
  return (
    <p className="ask-lead">
      {top.length > 0 ? `Your chart marks ${top.length === 1 ? 'one stronger period' : `${top.length} stronger periods`} in the next ${years} years.`
        : periods.length > 0 ? `No strong period is marked in the next ${years} years. These lighter ones come closest.`
          : `Your chart does not mark a period for this in the next ${years} years.`}
    </p>
  );
}

/** A past event to check, or a coming time: says plainly when the chart does not mark it. */
function TimeAnswer({ a, ask }: { a: AskedTime; ask: PredictionQuestion }) {
  const { topic } = ask;
  const time = timeName(a);
  if (a.too_young) return <p className="ask-lead">Love, marriage and career dates are only worked out from adult age, so {time} cannot be checked.</p>;
  if (a.failed) return <p role="alert">The dates could not be worked out just now. Please try again later.</p>;

  if (a.events.length === 0) {
    const dasas = a.then.filter((n) => n.level !== 'Transit');
    const moves = a.then.filter((n) => n.level === 'Transit');
    return (
      <>
        <p className="ask-lead">{a.then.length > 0 ? `These dasas ${a.past ? 'were' : 'will be'} running in ${time}.` : `No dasa in ${time} is linked to this area.`}</p>
        <NowList items={dasas.length > 4 ? dasas.filter((n) => n.level !== 'Phase') : dasas} />
        {dasas.length > 4 && dasas.some((n) => n.level === 'Phase') && (
          <details className="pred-why"><summary>Shorter phases in {time}</summary><NowList items={dasas.filter((n) => n.level === 'Phase')} /></details>
        )}
        {moves.length > 0 && <details className="pred-why"><summary>Guruvu (Jupiter) and Shani (Saturn) in {time}</summary><NowList items={moves} /></details>}
        <p>To check an event, name it with the time. For example: “Did I change jobs in {a.from.slice(0, 4)}?”</p>
      </>
    );
  }

  const asked = a.events.filter((e) => !topic.events || topic.events.includes(e.event));
  // With a break-up, healing is only a side note: the answer is about the break-up itself.
  const main = topic.id === 'breakup' && asked.some((e) => e.event === 'breakup') ? asked.filter((e) => e.event === 'breakup') : asked;
  const marked = main.filter((e) => e.mark === 'marked');
  const light = main.filter((e) => e.mark === 'light');
  const none = main.filter((e) => e.mark === 'none');
  const names = (xs: typeof main) => list(xs.map((e) => lower(e.label)));
  if (main.length === 0) return <p className="ask-lead">A chart cannot tell whether a relationship will end, so this is not predicted.</p>;

  const seen = new Set<string>();
  const unique = (xs: Period[]) => xs.filter((x) => { const k = x.from + x.to + x.label; return seen.has(k) ? false : (seen.add(k), true); });
  const near = unique(none.flatMap((e) => e.nearest));
  return (
    <>
      <p className="ask-lead">
        {ask.asksWhen && !ask.when ? (marked.length > 0 ? `In the last four years, your chart marks these times for ${names(marked)}.`
          : light.length > 0 ? `No clear time is marked for ${names(light)} in the last four years. These lighter ones come closest.`
            : `Your chart does not mark a time for ${names(none)} in the last four years.`)
          : ask.open ? (marked.length > 0 ? `${time} is marked for ${names(marked)}.`
            : light.length > 0 ? `${time} is lightly marked for ${names(light)}.` : `Nothing stands out in ${time} for ${names(none)}.`)
          : marked.length > 0 ? `Yes. Your chart marks ${time} for ${names(marked)}.`
          : light.length > 0 ? `Only lightly. ${time} is one of the weaker periods for ${names(light)}.`
            : `No. Your chart does not mark ${time} for ${names(none)}.`}
      </p>
      <PeriodList items={best(unique([...marked, ...light].flatMap((e) => e.periods)), 4)} />
      {marked.length + light.length > 0 && none.length > 0 && <p>Not marked at that time: {names(none)}.</p>}
      {marked.length + light.length === 0 && near.length > 0 && <><p><b>The nearest marked periods</b></p><PeriodList items={near.slice(0, 3)} /></>}
      {a.past && !ask.open && !(ask.asksWhen && !ask.when) && marked.length + light.length === 0 && <p>If the event did happen then, the chart missed it. A small error in birth time can also move these dates.</p>}
      {a.then.length > 0 && <details className="pred-why"><summary>Dasas running at that time</summary><NowList items={a.then} /></details>}
    </>
  );
}
