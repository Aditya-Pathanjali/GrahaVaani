import Link from 'next/link';

import { messages } from '@/lib/i18n';
import { ROUTES } from '@/lib/routes';

export default function LandingPage() {
  const t = messages();
  return (
    <section className="placeholder">
      <h1>GrahaVaani</h1>
      <p>{t.tagline}</p>
      <Link className="cta" href={ROUTES.birth.path}>
        {t.start}
      </Link>
    </section>
  );
}
