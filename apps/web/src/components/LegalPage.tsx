import Link from 'next/link';

import { getDict } from '@/lib/i18n/server';
import { LEGAL } from '@/lib/i18n/ui-legal';
import { LEGAL_UPDATED, PRIVACY, TERMS } from '@/lib/legal';
import { ROUTES } from '@/lib/routes';

/** The Terms or the Privacy Policy: a short version in the reader's language, then the full text. */
export async function LegalPage({ doc }: { doc: 'privacy' | 'terms' }) {
  const { locale, t } = await getDict();
  const l = LEGAL[locale];
  const updated = new Intl.DateTimeFormat(`${locale}-IN`, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${LEGAL_UPDATED}T00:00:00Z`));
  return (
    <article className="legal">
      <h1>{locale === 'en' ? ROUTES[doc].title : t[doc]}</h1>
      <p className="muted">{l.updated}: {updated}</p>
      <section className="panel" aria-labelledby="legal-short">
        <h2 id="legal-short">{l.short}</h2>
        <ul>{l[doc].map((x) => <li key={x}>{x}</li>)}</ul>
        {l.fullInEnglish && <p className="muted">{l.fullInEnglish}</p>}
      </section>
      <div lang="en">
        {(doc === 'privacy' ? PRIVACY : TERMS).map((s) => (
          <section key={s.id} id={s.id}>
            <h2>{s.title}</h2>
            {s.body.map((b, i) => (typeof b === 'string'
              ? <p key={i}>{b}</p>
              : <ul key={i}>{b.map((x) => <li key={x}>{x}</li>)}</ul>))}
          </section>
        ))}
      </div>
      <p><Link href={ROUTES.contact.path}>{l.questions}</Link></p>
    </article>
  );
}
