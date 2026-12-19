'use client';

import { useEffect, useState } from 'react';

import { localToday } from '@/components/BirthFields';
import { profilePlace } from '@/lib/account-client';
import { fmtDate } from '@/lib/glossary';
import { useI18n } from '@/lib/i18n/client';
import type { Profile } from '@/lib/profile-types';
import { useSettings } from '@/lib/settings-client';
import type { Quality, TodayPayload } from '@/lib/today-types';

const CHIP: Record<Quality, string> = { good: 'good', bad: 'careful', neutral: '', weak: '' };

/** Signed-in home: the account owner's day in short. The full reading is on Your Day Today. */
export function MyDay({ profile }: { profile: Profile }) {
  const { t, locale, name, rasi } = useI18n();
  const { settings, ready } = useSettings();
  const [data, setData] = useState<TodayPayload | null>(null);
  const [failed, setFailed] = useState(false);
  const { date, time, placeId, fold } = profile;
  const cityId = ready ? (settings.homePlace ?? profilePlace(profile)).id : null;

  useEffect(() => {
    if (!cityId) return;
    const ctl = new AbortController();
    setData(null);
    setFailed(false);
    fetch('/api/today', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ birth: { date, time, placeId, fold }, day: localToday(), cityId }),
      signal: ctl.signal,
    })
      .then((res) => (res.ok ? (res.json() as Promise<TodayPayload>) : Promise.reject(new Error('today'))))
      .then(setData)
      .catch(() => { if (!ctl.signal.aborted) setFailed(true); });
    return () => ctl.abort();
  }, [date, time, placeId, fold, cityId]);

  if (failed) return null; // the greeting and the button to the full page are still there
  if (!data) return <div className="my-day waiting" role="status"><span className="sr-only">{t.today.readingDay}</span></div>;

  const r = data.response.reading;
  const v = t.today.verdict[r.headline.verdict];
  const main = r.windows.find((w) => w.start === r.headline.window_start) ?? r.windows[0];
  const tara = r.tara_guide?.[main.tara.number - 1];
  return (
    <div className={`my-day ${r.headline.verdict}`}>
      <p className="my-day-title">{v.title}</p>
      <p className="my-day-line">{v.line}</p>
      <dl>
        <div>
          <dt>{t.chart.janmaNak}</dt>
          <dd>{name('nakshatra', r.janma.nakshatra)}, {r.janma.pada}</dd>
          <dd className="sub">{rasi(r.janma.rasi)}</dd>
        </div>
        <div>
          <dt>{t.today.taraToday}</dt>
          <dd>{name('tara', main.tara.name)}</dd>
          <dd><span className={`chip ${CHIP[main.tara.quality]}`}>{t.today.quality[main.tara.quality]}</span></dd>
        </div>
        {r.dasa && (
          <div>
            <dt>{t.today.dasaNow}</dt>
            <dd>{name('graha', r.dasa.maha.lord)} / {name('graha', r.dasa.antar.lord)}</dd>
            <dd className="sub">{t.today.untilT(fmtDate(r.dasa.antar.end))}</dd>
          </div>
        )}
      </dl>
      {/* The engine writes this line in English only. */}
      {locale === 'en' && tara?.good_for && <p className="my-day-good"><b>{t.today.goodFor}:</b> {tara.good_for}</p>}
      {r.chandrashtamam_today && <p className="my-day-good"><b>{t.today.chandrashtamam}</b></p>}
    </div>
  );
}
