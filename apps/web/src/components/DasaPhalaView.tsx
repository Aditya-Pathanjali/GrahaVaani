'use client';

import type { DasaFactor, DasaJudgement } from '@/lib/chart-types';
import { fmtDate } from '@/lib/glossary';
import { useI18n } from '@/lib/i18n/client';
import { DASA } from '@/lib/i18n/ui-dasa';

/** Words one engine factor (decisions D22, D23) in the current language. */
export function useSay() {
  const { locale, graha, rasi } = useI18n();
  const d = DASA[locale];
  const hs = (h: number[] | undefined) => (h ?? []).join(', ');
  return (f: DasaFactor): string => {
    const g = f.graha ? graha(f.graha) : '';
    const n = f.count ? d.ord(f.count) : '';
    switch (f.code) {
      case 'lagna_lord': return d.f.lagna_lord(g);
      case 'yogakaraka': return d.f.yogakaraka(g, hs(f.houses));
      case 'trikona_lord': return d.f.trikona_lord(g, hs(f.houses));
      case 'dusthana_lord': return d.f.dusthana_lord(g, hs(f.houses));
      case 'viparita_raja': return d.f.viparita_raja(g, hs(f.houses), f.yoga ?? '');
      case 'kendradhipatya': return d.f.kendradhipatya(g, hs(f.houses));
      case 'in_kendra_trikona': return d.f.in_kendra_trikona(d.ord(f.house ?? 0));
      case 'in_11': return d.f.in_11();
      case 'in_dusthana': return d.f.in_dusthana(d.ord(f.house ?? 0));
      case 'strong_d1': return d.f.strong_d1(f.dignity ?? '');
      case 'neecha_d1': return d.f.neecha_d1();
      case 'shatru_d1': return d.f.shatru_d1();
      case 'vargottama': return d.f.vargottama();
      case 'strong_d9': return d.f.strong_d9(rasi(f.rasi ?? ''), f.state === 'uchcha');
      case 'neecha_d9': return d.f.neecha_d9(rasi(f.rasi ?? ''));
      case 'combust': return d.f.combust(f.weight === 0);
      case 'vakram': return d.f.vakram();
      case 'node_dispositor': return d.f.node_dispositor(g, hs(f.houses));
      case 'ad_kendra_trikona': return d.f.ad_kendra_trikona(n);
      case 'ad_dusthana': return d.f.ad_dusthana(n);
      case 'ad_other': return d.f.ad_other(n);
      case 'pd_kendra_trikona': return d.f.pd_kendra_trikona(n);
      case 'pd_dusthana': return d.f.pd_dusthana(n);
      case 'pd_other': return d.f.pd_other(n);
      case 'natural_friends': return d.f.natural_friends();
      case 'same_lord': return d.f.same_lord();
      case 'pd_same_lord': return d.f.pd_same_lord();
      default: return f.code;
    }
  };
}

/** Theme, areas, supports, cautions and score of one period. */
export function PeriodBody({ j, theme = false }: { j: DasaJudgement; theme?: boolean }) {
  const { locale } = useI18n();
  const d = DASA[locale];
  const say = useSay();
  const list = (w: (x: number) => boolean) => j.factors.filter((f) => w(f.weight)).map(say);
  const groups: [string, string[]][] = [
    [d.supports, list((x) => x > 0)],
    [d.watch, list((x) => x < 0)],
    [d.notes, list((x) => x === 0)],
  ];
  return (
    <>
      {theme && d.lordText[j.lord] && (
        <div className="dasa-general">
          <p className="dasa-focus">{d.lordText[j.lord].focus}</p>
          <p><b>{d.bringsLabel}:</b> {d.lordText[j.lord].brings}</p>
          <p><b>{d.careLabel}:</b> {d.lordText[j.lord].care}</p>
        </div>
      )}
      <h4 className="dasa-inchart">{d.inChart}</h4>
      <p>{d.toneLine[j.tone]}</p>
      <p><b>{d.areas}:</b> {j.areas.map((h) => `${d.house[h]} (${d.ord(h)})`).join('; ')}</p>
      {groups.map(([label, items]) =>
        items.length ? (
          <div key={label}>
            <b>{label}</b>
            <ul>{items.map((s, i) => <li key={i}>{s}</li>)}</ul>
          </div>
        ) : null,
      )}
      <p className="hint">{d.score(j.score > 0 ? `+${j.score}` : String(j.score))}</p>
    </>
  );
}

export function ToneBadge({ tone }: { tone: DasaJudgement['tone'] }) {
  const { locale } = useI18n();
  return <span className={`dasa-tone ${tone}`}>{DASA[locale].tone[tone]}</span>;
}

/** A maha or antar dasa card. */
export function PeriodCard({ title, j }: { title: string; j: DasaJudgement }) {
  const { locale } = useI18n();
  const d = DASA[locale];
  return (
    <div className={`dasa-card ${j.tone}`}>
      <h3>{title} <ToneBadge tone={j.tone} /></h3>
      <p className="muted">{d.range(fmtDate(j.start), fmtDate(j.end))}</p>
      <PeriodBody j={j} theme />
    </div>
  );
}
