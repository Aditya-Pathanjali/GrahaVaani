'use client';

import { useState } from 'react';

import { fmtDate, graha, ordinal, rasi } from '@/lib/glossary';
import type { Item, KootaName, MatchPayload, MoonFacts, Orientation } from '@/lib/match-types';
import { useI18n } from '@/lib/i18n/client';

type Key = 'A' | 'B';

const KOOTAS: { key: KootaName; name: string; te: string; about: string }[] = [
  { key: 'varna', name: 'Varna', te: 'వర్ణ', about: 'shown as a score only' },
  { key: 'vashya', name: 'Vashya', te: 'వశ్య', about: 'mutual attraction and influence' },
  { key: 'tara', name: 'Tara (Dina)', te: 'తార', about: 'birth-star harmony, counted both ways' },
  { key: 'yoni', name: 'Yoni', te: 'యోని', about: 'nature and temperament' },
  { key: 'graha_maitri', name: 'Graha Maitri', te: 'గ్రహ మైత్రి', about: 'friendship of the Moon-sign lords' },
  { key: 'gana', name: 'Gana', te: 'గణ', about: 'Deva, Manushya or Rakshasa temperament' },
  { key: 'bhakoota', name: 'Bhakoota', te: 'భకూట', about: 'relation between the two Moon signs' },
  { key: 'nadi', name: 'Nadi', te: 'నాడి', about: 'constitution (Adi, Madhya, Antya)' },
];

const BAND_EN: Record<string, string> = {
  'ati uttamam': 'Excellent',
  uttamam: 'Good',
  madhyamam: 'Average',
  'unsuitable (alpam)': 'Low',
  unfavourable: 'Unfavourable',
};

const OVERALL_EN: Record<string, string> = {
  'chala anukulam': 'Very favourable',
  'madhyamam — jagratta tho anukulam': 'Average: workable with care',
  'pandit tho vivaramga sampradinchandi — lopalu teevramainavi': 'Serious flaws: discuss in detail with a pandit',
};

const STATUS_EN: Record<string, string> = {
  'raddu (parihara)': 'cancelled by parihara',
  'parshvikamga raddu (balaheenamaina parihara)': 'partly cancelled (weak parihara)',
  nilustundi: 'stands',
};

const LIFE_EN: Record<string, string> = {
  anyonyata_harmony: 'Harmony (anyonyata)',
  prema_affection: 'Affection (prema)',
  sambhashana: 'Communication (sambhashana)',
  kutumbam_in_laws: 'Family and in-laws (kutumbam)',
  arthikam_after_marriage: 'Finances after marriage (arthikam)',
  bhagyam_after_marriage: 'Fortune after marriage (bhagyam)',
};

/** Value shown for each person in a koota row; bride/groom are the table orientation, not a judgement. */
/** Engine evidence lines name kootas by key ("graha_maitri 5/5"); show the koota's name instead. */
const KOOTA_NAME = new Map(KOOTAS.map((k) => [k.key as string, k.name]));
function readable(line: string): string {
  return line.replace(/\b([a-z]+(?:_[a-z]+)*)(?= \d+(?:\.\d+)?\/\d+)/g, (w) => KOOTA_NAME.get(w) ?? w);
}

function sides(o: Orientation, key: KootaName): Record<Key, string> {
  const k = o.ashtakoota.kootas[key];
  const byRole = (bride?: string, groom?: string): Record<Key, string> =>
    ({ [o.bride]: bride ?? '—', [o.groom]: groom ?? '—' }) as Record<Key, string>;
  switch (key) {
    case 'varna':
      return { A: '—', B: '—' };
    case 'tara':
      return byRole(`partner's star is ${ordinal(k.count_bride_to_groom ?? 0)}`, `partner's star is ${ordinal(k.count_groom_to_bride ?? 0)}`);
    case 'graha_maitri':
      return byRole(k.bride_lord, k.groom_lord);
    case 'bhakoota': {
      const [bg, gb] = (k.relation ?? '/').split('/');
      return byRole(`partner's sign is ${ordinal(Number(bg))}`, `partner's sign is ${ordinal(Number(gb))}`);
    }
    default:
      return byRole(k.bride, k.groom);
  }
}

function ItemList({ items, kind }: { items: Item[]; kind: 'good' | 'flaw' }) {
  if (!items.length) return <p className="muted">None.</p>;
  return (
    <ul className={`items ${kind}`}>
      {items.map((it, i) => (
        <li key={`${it.item}-${i}`}>
          <b>{it.item}</b>
          {it.status ? <span className="muted"> · {STATUS_EN[it.status] ?? it.status}</span> : null}
          {it.why?.length ? <div className="muted small">Why: {it.why.join('; ')}</div> : null}
          {it.parihara?.length ? <div className="small">Parihara: {it.parihara.join('; ')}</div> : null}
        </li>
      ))}
    </ul>
  );
}

function MoonRow({ label, m, info }: { label: string; m: MoonFacts; info: string }) {
  const { name } = useI18n();
  return (
    <div className="card">
      <h3>{label}</h3>
      <p className="big">{name('nakshatra', m.nakshatra)}, {m.pada}</p>
      <p>{rasi(m.rasi)} Moon sign · lord {graha(m.lord)}</p>
      <p className="muted small">Gana {m.gana} · Nadi {m.nadi} · Yoni {m.yoni} · Rajju {m.rajju}</p>
      <p className="muted small">{info}</p>
    </div>
  );
}

function OrientationView({ o }: { o: Orientation }) {
  const { t } = useI18n();
  const a = o.ashtakoota;
  const c = o.confidence;
  const s = o.south;
  const pct = Math.round((a.total / a.max) * 100);
  const rajjuOf = (k: Key) => (k === o.bride ? s.rajju.bride : s.rajju.groom);
  return (
    <>
      <section className="score-head">
        <div className="score-ring" style={{ ['--pct' as string]: `${pct}%` }} aria-hidden="true">
          <span>{a.total}</span>
          <small>/ {a.max}</small>
        </div>
        <div>
          <p className="big">
            {a.total} of {a.max} gunas · {BAND_EN[a.band] ?? a.band} <span className="muted">({a.band})</span>
          </p>
          <p className="verdict">{OVERALL_EN[o.overall] ?? o.overall} <span className="muted">({o.overall})</span></p>
          <p>
            Confidence <b>{c.final}%</b> ({c.band})
          </p>
        </div>
      </section>

      <section>
        <h2>{t.match.ashtakoota}</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>{t.match.col.koota}</th><th>{t.match.person1}</th><th>{t.match.person2}</th><th className="num">{t.match.col.score}</th><th>{t.match.col.notes}</th></tr>
            </thead>
            <tbody>
              {KOOTAS.map(({ key, name, te, about }) => {
                const k = a.kootas[key];
                const v = sides(o, key);
                const dosha = a.doshas.find((d) => d.koota === key);
                return (
                  <tr key={key} className={dosha ? 'flaw-row' : undefined}>
                    <td><b>{name}</b> <span lang="te">{te}</span><div className="muted small">{about}</div></td>
                    <td>{v.A}</td>
                    <td>{v.B}</td>
                    <td className="num">
                      <span className="meter" aria-hidden="true"><span style={{ width: `${(k.score / k.max) * 100}%` }} /></span>
                      {k.score}/{k.max}
                    </td>
                    <td className="small">
                      {dosha ? <><b>{dosha.kind}</b>: {STATUS_EN[dosha.status] ?? dosha.status}</> : null}
                      {k.dosha ? <div>{k.dosha}</div> : null}
                      {k.mahavaira ? <div>Maha vaira yoni</div> : null}
                      {k.parihara.length ? <div>Parihara: {k.parihara.join('; ')}</div> : null}
                      {k.notes?.length ? <div>{k.notes.join('; ')}</div> : null}
                    </td>
                  </tr>
                );
              })}
              <tr className="total-row">
                <td>{t.match.col.total}</td><td /><td /><td className="num">{a.total}/{a.max}</td><td>{BAND_EN[a.band] ?? a.band}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>{t.match.south}</h2>
        <ul className="checks">
          <li className={s.rajju.dosha ? 'bad' : 'good'}>
            <b>Rajju</b>:{' '}
            {s.rajju.dosha
              ? `both in ${s.rajju.bride} rajju (Rajju dosham)`
              : `different rajju (Person 1 ${rajjuOf('A')}, Person 2 ${rajjuOf('B')})`}
          </li>
          <li className={s.vedha.dosha ? 'bad' : 'good'}><b>Vedha</b>: {s.vedha.dosha ? 'the two stars obstruct each other (Vedha dosham)' : 'no vedha'}</li>
          <li className={s.mahendra.ok ? 'good' : 'neutral'}><b>Mahendra</b>: {s.mahendra.ok ? 'present' : 'not present'} (star count {s.mahendra.count})</li>
          <li className={s.stree_deergha.level === 'adhamam' ? 'bad' : s.stree_deergha.level === 'uttamam' ? 'good' : 'neutral'}>
            <b>Stree Deergha</b>: {s.stree_deergha.level} (star count {s.stree_deergha.count})
          </li>
          {s.eka_nakshatra && <li className="neutral"><b>Eka nakshatram</b>: both have the same birth star; families often follow their own panchangam here.</li>}
        </ul>
      </section>

      <section className="two-col">
        <div>
          <h2>{t.match.goodPoints}</h2>
          <ItemList items={o.goods} kind="good" />
        </div>
        <div>
          <h2>{t.match.watch}</h2>
          <ItemList items={o.flaws} kind="flaw" />
        </div>
      </section>

      <section>
        <h2>{t.match.confidence} {c.final}% ({c.band})</h2>
        <p className="arith">
          Evidence E = 40 + 8 × {c.supports.length} supports − 8 × {c.contradictions.length} contradictions → {c.E}{' '}
          (kept within 10–85). Data ceiling D = {c.D}. Final = min(E, D) = <b>{c.final}%</b>.
        </p>
        <div className="two-col small">
          <div><b>Supports</b><ul>{c.supports.map((x) => <li key={x}>{readable(x)}</li>)}</ul></div>
          <div><b>Contradictions</b>{c.contradictions.length ? <ul>{c.contradictions.map((x) => <li key={x}>{readable(x)}</li>)}</ul> : <p className="muted">None.</p>}</div>
        </div>
      </section>
    </>
  );
}

export function MatchView({ payload }: { payload: MatchPayload }) {
  const { t } = useI18n();
  const { people, response } = payload;
  const r = response.result;
  // Non male+female pairs are computed in both orientations; the lower result leads (requirements §8).
  const ordered = [...r.orientations].sort((x, y) => x.ashtakoota.total - y.ashtakoota.total);
  const [tab, setTab] = useState(0);
  const o = ordered[Math.min(tab, ordered.length - 1)];
  const kuja = r.kuja_dosham;
  const cross = r.cross_chart;
  const info = (k: Key) => {
    const p = response.partners[k];
    return p.mode === 'birth' ? `${people[k].summary} · UTC${p.tz_offset_applied}` : people[k].summary;
  };

  return (
    <article className="match-result">
      <h2 className="result-title">{t.match.result}</h2>

      <section className="cards two">
        <MoonRow label={t.match.person1} m={r.data.A.moon} info={info('A')} />
        <MoonRow label={t.match.person2} m={r.data.B.moon} info={info('B')} />
      </section>
      {[...r.data.A.flags, ...r.data.B.flags].length > 0 && (
        <div className="notice small">
          {r.data.A.flags.map((f) => <p key={`a${f}`}>Person 1: {f}</p>)}
          {r.data.B.flags.map((f) => <p key={`b${f}`}>Person 2: {f}</p>)}
        </div>
      )}

      {ordered.length > 1 && (
        <div className="notice">
          <p>
            The koota tables are read in a fixed direction, so for this pair both directions were computed. The lower
            result is shown first.
          </p>
          <div className="tabs" role="tablist">
            {ordered.map((x, i) => (
              <button key={x.label} role="tab" aria-selected={i === tab} className={i === tab ? 'on' : ''} onClick={() => setTab(i)}>
                {i === 0 ? 'Lower' : 'Other'}: {x.ashtakoota.total}/36
              </button>
            ))}
          </div>
        </div>
      )}

      <OrientationView o={o} />

      {kuja && (
        <section>
          <h2>{t.match.kuja}</h2>
          <p><b>{kuja.verdict}</b>{kuja.mismatch ? ' · the two charts differ' : ''}</p>
          {kuja.papa_samya.length > 0 && <p className="small">Papa samyam: {kuja.papa_samya.join('; ')}</p>}
          <div className="two-col">
            {(['A', 'B'] as Key[]).map((k) => (
              <div key={k}>
                <h3>{k === 'A' ? t.match.person1 : t.match.person2}: {kuja[k].net ? 'dosham present after exceptions' : 'no net dosham'}</h3>
                <ul className="small">
                  {(['Lagnam', 'Chandrudu', 'Shukrudu'] as const).map((ref) => {
                    const d = kuja[k].detail[ref];
                    return (
                      <li key={ref}>
                        From {graha(ref)}: Kujudu in {ordinal(d.house)}{d.dosha_sthiti ? ' (dosha house)' : ''}
                        {d.exceptions.length ? ` · exceptions: ${d.exceptions.join('; ')}` : ''}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {cross && (
        <section>
          <h2>{t.match.married}</h2>
          <p className="hint">Each chart scored 0–10 on its own (5 is neutral). These are tendencies, not predictions.</p>
          <div className="table-wrap">
            <table>
              <thead><tr><th>{t.match.col.area}</th><th className="num">{t.match.person1}</th><th className="num">{t.match.person2}</th></tr></thead>
              <tbody>
                {Object.keys(LIFE_EN).map((k) => (
                  <tr key={k}>
                    <td>{LIFE_EN[k]}</td>
                    <td className="num">{cross.married_life.A[k] ?? '—'}</td>
                    <td className="num">{cross.married_life.B[k] ?? '—'}</td>
                  </tr>
                ))}
                <tr>
                  <td>Marriage promise / tempo</td>
                  <td className="num">{cross.promise.A.promise} / {cross.promise.A.tempo}</td>
                  <td className="num">{cross.promise.B.promise} / {cross.promise.B.tempo}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {r.joint_strain_periods && r.joint_strain_periods.length > 0 && (
        <section>
          <h2>{t.match.gentle}</h2>
          <p className="hint">Times in the next 10 years when both dasas are under strain together. Avoid big joint decisions in a hurry then.</p>
          <ul className="plain">
            {r.joint_strain_periods.map((p) => (
              <li key={p.from}>{fmtDate(p.from)} – {fmtDate(p.to)} <span className="muted">(Person 1 {p.A}; Person 2 {p.B})</span></li>
            ))}
          </ul>
        </section>
      )}

      <section className="method">
        <h2>{t.common.howComputed}</h2>
        <p>
          Andhra standard koota tables, {r.method.ayanamsa} ayanamsa, engine {response.engine_version}. Different
          panchangams disagree on a few Vashya, Gana and Yoni cells, so a family panchangam may show a slightly different
          total. In the notes, A is Person 1 and B is Person 2.
        </p>
      </section>
    </article>
  );
}
