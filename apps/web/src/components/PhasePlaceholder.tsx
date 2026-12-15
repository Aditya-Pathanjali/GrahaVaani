import { messages } from '@/lib/i18n';
import { ROUTES, type RouteKey } from '@/lib/routes';

/** Placeholder for a page not built yet; shows which phase delivers it. */
export function PhasePlaceholder({ route }: { route: RouteKey }) {
  const r = ROUTES[route];
  return (
    <section className="placeholder">
      <h1>{r.title}</h1>
      <p>{messages().comingInPhase(r.phase)}</p>
    </section>
  );
}
