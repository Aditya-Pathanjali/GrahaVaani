import { GRAHA_INFO, RASI_INFO, RASIS } from '@/lib/glossary';

/** Fixed-sign South Indian chakram, Meenam top-left (requirements §11). Row/col per rasi index. */
const CELL: Record<number, [number, number]> = {
  11: [1, 1], 0: [1, 2], 1: [1, 3], 2: [1, 4],
  10: [2, 1], 3: [2, 4],
  9: [3, 1], 4: [3, 4],
  8: [4, 1], 7: [4, 2], 6: [4, 3], 5: [4, 4],
};

export type Placement = { graha: string; vakram?: boolean };

export function SouthIndianChart({
  title,
  signName,
  lagnaLabel = 'Lagnam',
  lagna,
  placements,
}: {
  title: string;
  /** Local sign names; when absent the engine names are shown with the Telugu script below. */
  signName?: (engineName: string) => string;
  lagnaLabel?: string;
  lagna: number;
  placements: Record<number, Placement[]>;
}) {
  return (
    <div className="chakram" role="img" aria-label={describe(title, lagna, placements)}>
      {RASIS.map((name, i) => {
        const [row, col] = CELL[i];
        const here = placements[i] ?? [];
        return (
          <div key={name} className={`house${i === lagna ? ' lagna' : ''}`} style={{ gridRow: row, gridColumn: col }}>
            <span className="rasi-name">{signName ? signName(name) : name}</span>
            <span className="grahas">
              {i === lagna && <b className="g lagna-mark">La</b>}
              {here.map((p) => (
                <b key={p.graha} className="g" title={`${p.graha} (${GRAHA_INFO[p.graha]?.en ?? ''})${p.vakram ? ', vakram' : ''}`}>
                  {GRAHA_INFO[p.graha]?.abbr ?? p.graha}
                  {p.vakram ? <sup>V</sup> : null}
                </b>
              ))}
            </span>
          </div>
        );
      })}
      <div className="center" style={{ gridRow: '2 / 4', gridColumn: '2 / 4' }}>
        <strong>{title}</strong>
        <span>{lagnaLabel}: {signName ? signName(RASIS[lagna]) : RASIS[lagna]}</span>
        {!signName && <span lang="te">{RASI_INFO[RASIS[lagna]]?.te}</span>}
      </div>
    </div>
  );
}

function describe(title: string, lagna: number, placements: Record<number, Placement[]>): string {
  const parts = RASIS.map((name, i) => {
    const gs = (placements[i] ?? []).map((p) => p.graha + (p.vakram ? ' vakram' : ''));
    if (i === lagna) gs.unshift('Lagnam');
    return gs.length ? `${name}: ${gs.join(', ')}` : null;
  }).filter(Boolean);
  return `${title} South Indian chart. ${parts.join('; ')}.`;
}
