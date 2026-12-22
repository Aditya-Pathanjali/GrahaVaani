import { localToday } from '@/components/BirthFields';
import { fmtDate } from '@/lib/glossary';
import type { NowItem, Period, Statement } from '@/lib/predictions-types';

/** The pieces a prediction is shown with, on the Predictions page and in Ask. */
const TONE = { '1': { label: 'Helps', css: 'favourable' }, '0': { label: 'Trait', css: '' }, '-1': { label: 'Take care', css: 'effort' } } as const;
const PERIOD_TONE = { favourable: 'Supportive', mixed: 'Mixed', effort: 'Needs effort' } as const;
const LEVEL = { strong: 'Strong period', good: 'Good period', light: 'Lighter period' } as const;

const month = (iso: string) => fmtDate(iso).split(' ').slice(1).join(' ');
export const months = (from: string, to: string) => (month(from) === month(to) ? month(from) : `${month(from)} to ${month(to)}`);
const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

/** "Now", "in 1 year 8 months" or "2 years ago", in whole months. */
function distance(from: string, to: string, today: string): string {
  if (from <= today && to >= today) return 'Now';
  const at = (iso: string) => Number(iso.slice(0, 4)) * 12 + Number(iso.slice(5, 7));
  const n = Math.abs(at(from > today ? from : to) - at(today));
  if (n === 0) return from > today ? 'Later this month' : 'Earlier this month';
  const text = [n >= 12 && count(Math.floor(n / 12), 'year'), n % 12 > 0 && count(n % 12, 'month')].filter(Boolean).join(' ');
  return from > today ? `In ${text}` : `${text} ago`;
}

export function Why({ s }: { s: { why: string; rule?: string } }) {
  return (
    <details className="pred-why">
      <summary>Why?</summary>
      <p>{s.why}{s.rule && <span className="muted"> Rule: {s.rule}</span>}</p>
    </details>
  );
}

export function ToneTag({ tone }: { tone?: NowItem['tone'] | null }) {
  return tone ? <span className={`dasa-tone ${tone === 'mixed' ? '' : tone}`}>{PERIOD_TONE[tone]}</span> : null;
}

export function Statements({ items }: { items: Statement[] }) {
  return (
    <ul className="pred-list">
      {items.map((s) => {
        const tone = TONE[String(s.tone) as keyof typeof TONE];
        return (
          <li key={s.kind + s.text}>
            <p><span className={`dasa-tone ${tone.css}`}>{tone.label}</span> {s.text}</p>
            <Why s={s} />
          </li>
        );
      })}
    </ul>
  );
}

function Focus({ n }: { n: NowItem }) {
  if (!n.focus) return <p>{n.text}{n.flavour && ` ${n.flavour}`}</p>;
  return (
    <>
      <p className="pred-focus-label">In focus</p>
      <ul className="pred-focus">{n.focus.map((x) => <li key={x}>{x}</li>)}</ul>
      <p>{n.note}</p>
    </>
  );
}

/** What is running today, side by side, each with how far along it is. */
export function RunningCards({ items }: { items: NowItem[] }) {
  const today = localToday();
  return (
    <ul className="pred-running">
      {items.map((n) => {
        const [a, b, t] = [n.from ?? today, n.until, today].map((x) => Date.parse(x));
        const done = b > a ? Math.min(100, Math.max(0, Math.round(((t - a) / (b - a)) * 100))) : 100;
        return (
          <li key={n.level + n.lord + n.from}>
            <p className="pred-level">{n.level}</p>
            <p className="pred-lord">{n.lord}<ToneTag tone={n.tone} /></p>
            <progress max={100} value={done} aria-label={`${n.level}: how much has passed`} />
            <p className="pred-span"><span>{n.from && fmtDate(n.from)}</span><span>{fmtDate(n.until)}</span></p>
            <Focus n={n} />
            <Why s={n} />
          </li>
        );
      })}
    </ul>
  );
}

function Row({ from, to, css, children }: { from: string; to: string; css: string; children: React.ReactNode }) {
  return (
    <li className={css}>
      <p className="pred-when"><b>{months(from, to)}</b><span>{distance(from, to, localToday())}</span></p>
      <div>{children}</div>
    </li>
  );
}

/** Dated events on a time line. */
export function PeriodList({ items }: { items: Period[] }) {
  return (
    <ol className="pred-time">
      {items.map((p) => (
        <Row key={p.from + p.label} from={p.from} to={p.to} css={p.care ? 'effort' : p.level === 'light' ? '' : 'favourable'}>
          <p className="pred-title">{p.label}<span className={`dasa-tone ${p.care ? 'effort' : p.level === 'light' ? '' : 'favourable'}`}>{p.care ? 'Take care' : LEVEL[p.level]}</span></p>
          <p>{p.text}{p.peak && month(p.from) !== month(p.to) && <> Strongest around {month(p.peak)}.</>}</p>
          <Why s={p} />
        </Row>
      ))}
    </ol>
  );
}

/** Dasas, planet moves and phases on the same kind of time line. */
export function NowList({ items }: { items: NowItem[] }) {
  return (
    <ol className="pred-time">
      {items.map((n) => (
        <Row key={n.level + n.lord + n.from} from={n.from ?? localToday()} to={n.until} css={n.tone === 'mixed' ? '' : n.tone ?? ''}>
          <p className="pred-title">{n.level}: {n.lord}<ToneTag tone={n.tone} /></p>
          <p>{n.text}{n.flavour && ` ${n.flavour}`}</p>
          <Why s={n} />
        </Row>
      ))}
    </ol>
  );
}
