'use client';

import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { localToday } from '@/components/BirthFields';
import { BirthForm } from '@/components/BirthForm';
import { PastEvents } from '@/components/PastEvents';
import { NowList, PeriodList, RunningCards, Statements, ToneTag } from '@/components/PredictionParts';
import { ProfileEditor } from '@/components/ProfileEditor';
import { ProfileSwitcher } from '@/components/ProfilesManager';
import { SampleChart } from '@/components/SampleChart';
import { postJson, useAccount } from '@/lib/account-client';
import { fmtDate, fmtTime } from '@/lib/glossary';
import { useI18n } from '@/lib/i18n/client';
import { PREDICTIONS } from '@/lib/i18n/ui-predictions';
import type { AreaId, AreaReading, Band, PredictionDetail, PredictionsResponse } from '@/lib/predictions-types';
import { ROUTES } from '@/lib/routes';
import { useChart } from '@/lib/use-chart';

type Gender = 'male' | 'female' | 'other';
type Loaded<T> = { key: string; data: T } | { key: string; error: string } | null;

const BAND: Record<Band, { label: string; css: string }> = {
  strong: { label: 'Strong support', css: 'favourable' },
  moderate: { label: 'Good support', css: 'favourable' },
  mixed: { label: 'Mixed', css: '' },
  light: { label: 'Needs effort', css: 'effort' },
};
const FACTOR: Record<string, string> = { F1: 'the house', F2: 'the main planet', F3: 'the divisional chart', F6: 'yogas' };

const NEXT = 'Next sub-period';

/** Life areas in columns: each card is as tall as its text, and the next one fills the shortest column. */
function CardColumns({ children }: { children: React.ReactNode }) {
  const grid = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = grid.current;
    if (!el) return;
    const cells = [...el.children] as HTMLElement[];
    const fit = () => cells.forEach((c) => { c.style.gridRowEnd = `span ${Math.ceil(((c.firstElementChild as HTMLElement).offsetHeight + 16) / 4)}`; });
    el.classList.add('fitted');
    fit();
    const seen = new ResizeObserver(fit);
    cells.forEach((c) => c.firstElementChild && seen.observe(c.firstElementChild));
    return () => seen.disconnect();
  }, [children]);
  return <div className="pred-grid" ref={grid}>{children}</div>;
}

function AreaCard({ area, onOpen, label }: { area: AreaReading; onOpen: () => void; label: string }) {
  const band = area.band ? BAND[area.band] : null;
  return (
    <article className="panel pred-card">
      <h2>{area.title}{band && area.id !== 'character' && <span className={`dasa-tone ${band.css}`}>{band.label}</span>}</h2>
      {area.unavailable ? <p className="muted">This area could not be worked out just now. Please try again later.</p> : (
        <>
          <p className="pred-headline">{area.headline}</p>
          {area.now_lead && <p className="pred-now"><b>Right now</b><ToneTag tone={area.now_tone} /><br />{area.now_lead}</p>}
          <ul className="pred-short">{area.statements?.map((s) => <li key={s.text}>{s.text}</li>)}</ul>
          <button type="button" className="secondary" onClick={onOpen} aria-label={`${label}: ${area.title}`}>{label}</button>
        </>
      )}
    </article>
  );
}

/** The running dasas across the full width, above every life area. */
function RightNow({ area, onOpen, label }: { area: AreaReading; onOpen: () => void; label: string }) {
  const next = area.now?.filter((n) => n.level === NEXT) ?? [];
  return (
    <section className="panel pred-hero" lang="en">
      <h2>Right now</h2>
      {area.unavailable ? <p className="muted">The current period could not be worked out just now. Please try again later.</p> : (
        <>
          <p className="pred-headline">{area.headline}</p>
          <RunningCards items={area.now?.filter((n) => n.level !== NEXT) ?? []} />
          {area.statements && area.statements.length > 0 && <><h3>Slow planets now</h3><ul className="pred-short pred-cols">{area.statements.map((s) => <li key={s.text}>{s.text}</li>)}</ul></>}
          {next.length > 0 && <><h3>Coming next</h3><NowList items={next} /></>}
          <button type="button" className="secondary" onClick={onOpen} aria-label={`${label}: ${area.title}`}>{label}</button>
        </>
      )}
    </section>
  );
}

function Detail({ d }: { d: PredictionDetail }) {
  const { area, periods } = d;
  const band = area.band ? BAND[area.band] : null;
  const f = area.factors;
  // A dated period that has already begun belongs to today, not to what is coming.
  const today = localToday();
  const running = periods.filter((x) => x.from <= today);
  const coming = periods.filter((x) => x.from > today);
  return (
    <>
      <p className="pred-headline">{area.headline}{band && area.id !== 'character' && <span className={`dasa-tone ${band.css}`}>{band.label}</span>}</p>
      {area.facts && area.facts.length > 0 && (
        <dl className="pred-facts">{area.facts.map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>
      )}
      <h3>Right now</h3>
      {area.now_lead && <p className="pred-headline">{area.now_lead}<ToneTag tone={area.now_tone} /></p>}
      {running.length > 0 && <><p>Marked in your chart at this time:</p><PeriodList items={running} /></>}
      <RunningCards items={area.now?.filter((n) => n.level !== NEXT) ?? []} />
      {area.id === 'now' && <><h3>Slow planets now</h3><Statements items={area.statements ?? []} /></>}
      {area.id !== 'now' && area.id !== 'character' && (
        <>
          <h3>Coming periods</h3>
          {d.periods_failed ? <p>The dates could not be worked out just now. Please try again later.</p>
            : coming.length === 0 ? <p>No later period is marked for this area in the next few years.</p> : (
              <>
                <p className="hint">These dates are not certain. Please check before you rely on them.</p>
                <PeriodList items={coming} />
                {d.shift_days > 0 && <p className="hint">If the birth time is 2 minutes off, these dates move by about {d.shift_days} days.</p>}
              </>
            )}
        </>
      )}
      {area.id === 'now' && ([
        ['Coming periods', [...(area.now?.filter((n) => n.level === NEXT) ?? []), ...(area.moves ?? [])].sort((x, y) => (x.from ?? '').localeCompare(y.from ?? ''))],
        ['Saturn phases', area.phases], ['Life stages ahead', area.later],
      ] as const).map(([name, items]) => items && items.length > 0 && (
        <section key={name}><h3>{name}</h3><NowList items={items} /></section>
      ))}
      {area.yogas && area.yogas.length > 0 && <><h3>Yogas in your chart</h3><Statements items={area.yogas} /></>}
      {area.meters && area.meters.length > 0 && (
        <>
          <h3>{area.id === 'love' ? 'Relationship strengths' : 'Married life'}</h3>
          <ul className="pred-meters">
            {area.meters.map((m) => (
              <li key={m.label}>
                <span><b>{m.label}</b> {m.score}/10</span>
                <meter min={0} max={10} value={m.score} aria-label={m.label} />
                <span className="muted">{m.text}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {area.id !== 'now' && <><h3>What your chart says</h3><Statements items={(area.statements ?? []).filter((s) => !area.yogas?.some((y) => y.kind === s.kind))} /></>}
      {f && area.id !== 'character' && (
        <details className="pred-why">
          <summary>How the support level is worked out</summary>
          <p>
            Start at 40, add 8 for each support ({f.supports.map((x) => FACTOR[x]).join(', ') || 'none'}), take away 8 for each point against
            ({f.contradictions.map((x) => FACTOR[x]).join(', ') || 'none'}){f.strong_lord && ', add 4 for a strong ruling planet'}. That gives {f.evidence}, limited to {f.cap} by the
            birth time. It shows how far the signs in your chart agree. It is not the chance of something happening.
          </p>
        </details>
      )}
    </>
  );
}

export function PredictionsView({ initialArea }: { initialArea: AreaId | null }) {
  const { t, a, locale } = useI18n();
  const p = PREDICTIONS[locale];
  const { setActive } = useAccount();
  const { me, active, chart, error, setGuest } = useChart();
  const [editing, setEditing] = useState(false);
  const [guestGender, setGuestGender] = useState<Gender | ''>('');
  const [page, setPage] = useState<Loaded<PredictionsResponse>>(null);
  const [area, setArea] = useState<AreaId | null>(initialArea);
  const [detail, setDetail] = useState<Loaded<PredictionDetail>>(null);
  const [retry, setRetry] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);

  const b = chart?.birth;
  const gender = active?.gender ?? (guestGender || undefined);
  const body = b?.placeId ? JSON.stringify({ date: b.date, time: b.time, placeId: b.placeId, today: localToday(), fold: b.fold ?? undefined, gender }) : '';
  const pageKey = body && `${body}#${retry}`;
  const detailKey = body && area ? `${area}|${pageKey}` : '';

  useEffect(() => {
    if (!body) return;
    let live = true;
    postJson<PredictionsResponse>('/api/predictions', JSON.parse(body)).then((res) => {
      if (live) setPage(res.ok ? { key: pageKey, data: res.data } : { key: pageKey, error: res.data.message ?? 'The predictions could not be worked out.' });
    });
    return () => { live = false; };
  }, [body, pageKey]);

  useEffect(() => {
    if (!detailKey) return;
    let live = true;
    postJson<PredictionDetail>(`/api/predictions/${area}`, JSON.parse(body)).then((res) => {
      if (live) setDetail(res.ok ? { key: detailKey, data: res.data } : { key: detailKey, error: res.data.message ?? 'This area could not be worked out.' });
    });
    return () => { live = false; };
  }, [detailKey, area, body]);

  // The address keeps only the area's name, never birth details.
  const open = useCallback((id: AreaId | null) => {
    setArea(id);
    window.history.replaceState(null, '', id ? `${ROUTES.predictions.path}?area=${id}` : ROUTES.predictions.path);
    window.scrollTo(0, 0);
    requestAnimationFrame(() => heading.current?.focus());
  }, []);

  if (me && !active) {
    return (
      <div className="panel">
        <p className="lead">{a.profiles.empty}</p>
        <h2>{a.profiles.addFirst}</h2>
        <ProfileEditor firstProfile onDone={(x) => setActive(x.id)} />
      </div>
    );
  }
  if (error) return (<><ProfileSwitcher label={a.profiles.readingFor} /><p className="error" role="alert">{error}</p></>);
  if (chart === undefined) return <p className="placeholder">{t.common.loading}</p>;
  if (!chart || editing || !b?.placeId) {
    return (
      <div className="form-beside">
        <div className="panel">
          <h2>{editing ? a.profiles.anotherPerson : t.today.enterBirth}</h2>
          <BirthForm submitLabel={p.generate} onSaved={(c) => { setGuest(c); setEditing(false); open(null); }} />
          {editing && <button type="button" className="secondary" onClick={() => setEditing(false)}>{a.profiles.cancel}</button>}
          <p className="hint">{a.profiles.guestNote} <Link href="/signup">{a.nav.signUp}</Link> · <Link href="/login?next=/predictions">{a.nav.signIn}</Link></p>
        </div>
        <SampleChart />
      </div>
    );
  }

  const shown = page?.key === pageKey ? page : null;
  const one = detail?.key === detailKey ? detail : null;
  const again = <button type="button" className="secondary" onClick={() => setRetry((n) => n + 1)}>Try again</button>;
  const title = area && ((one && 'data' in one && one.data.area.title) || (shown && 'data' in shown && shown.data.areas.find((x) => x.id === area)?.title) || p.details);
  const note = shown && 'data' in shown ? shown.data.birth_time_note : '';

  return (
    <>
      {active ? <ProfileSwitcher label={a.profiles.readingFor} /> : (
        <div className="profile-switcher guest-birth">
          <p><b>{a.profiles.readingFor}:</b> {b.name ? <><b>{b.name}</b>, </> : null}{fmtDate(b.date)} · {fmtTime(b.time)} · {b.place}</p>
          <div className="guest-actions"><button type="button" className="link-button" onClick={() => setEditing(true)}>{a.profiles.anotherPerson}</button></div>
        </div>
      )}
      <p className="notice pred-notice" role="note">{p.notice}{note && <> {note}</>}</p>
      {p.englishOnly && <p className="hint">{p.englishOnly}</p>}

      {area ? (
        <section className="panel pred-detail" lang="en">
          <button type="button" className="link-button" onClick={() => open(null)}>← {p.back}</button>
          <h2 ref={heading} tabIndex={-1}>{title}</h2>
          {area === 'marriage' && !active && (
            <label className="pred-gender">Gender (optional). Tradition looks at a different planet for men and women.
              <select value={guestGender} onChange={(e) => setGuestGender(e.target.value as Gender | '')}>
                <option value="">Not given</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
              </select>
            </label>
          )}
          {!one ? <p className="placeholder" role="status">{p.loading}</p>
            : 'error' in one ? <><p className="error" role="alert">{one.error}</p>{again}</>
              : one.data.area.unavailable ? <><p>This area could not be worked out just now.</p>{again}</>
                : (
                  <>
                    {area !== 'character' && <PastEvents key={detailKey} body={body} areas={[{ id: area, title: one.data.area.title }]} />}
                    <Detail d={one.data} />
                  </>
                )}
        </section>
      ) : !shown ? <p className="placeholder" role="status">{p.loading}</p>
        : 'error' in shown ? <><p className="error" role="alert">{shown.error}</p>{again}</> : (
          <div className="pred-page" lang="en">
            <PastEvents key={pageKey} body={body} areas={shown.data.areas.filter((x) => x.id !== 'character' && !x.unavailable)} />
            {shown.data.areas.filter((x) => x.id === 'now').map((x) => <RightNow key={x.id} area={x} label={p.details} onOpen={() => open(x.id)} />)}
            <h2 className="pred-section">Your life areas</h2>
            <CardColumns>
              {shown.data.areas.filter((x) => x.id !== 'now').map((x) => <div key={x.id}><AreaCard area={x} label={p.details} onOpen={() => open(x.id)} /></div>)}
            </CardColumns>
          </div>
        )}
      <p className="pred-ask"><Link href={ROUTES.ask.path}>{p.askLink} →</Link></p>
    </>
  );
}
