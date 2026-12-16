import { cookies } from 'next/headers';

import { dict, LOCALE_COOKIE, toLocale, type Locale } from './index';
import { ACCT } from './ui-account';

/** The visitor's chosen language, from the picker's cookie. */
export async function getLocale(): Promise<Locale> {
  return toLocale((await cookies()).get(LOCALE_COOKIE)?.value);
}

export async function getDict() {
  const locale = await getLocale();
  return { locale, t: dict(locale), a: ACCT[locale] };
}
