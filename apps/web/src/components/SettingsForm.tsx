'use client';

// The Settings page (decision D27): time zone, clock, home city, panchangam style, language, text size.
import { useEffect, useId, useMemo, useState } from 'react';

import { PlaceSearch } from '@/components/BirthFields';
import { LanguagePicker } from '@/components/LanguagePicker';
import { STYLE_FOR } from '@/components/PanchangView';
import { useAccount } from '@/lib/account-client';
import { useI18n } from '@/lib/i18n/client';
import { SET } from '@/lib/i18n/ui-settings';
import { DEFAULT_SETTINGS, PANCH_STYLES, TEXT_SIZES, type PanchStyle, type Settings, type TextSize } from '@/lib/settings';
import { makeClock, useSettings, zoneOffset } from '@/lib/settings-client';

/** Asked for most by readers abroad; listed first. */
const COMMON_ZONES = [
  'Asia/Kolkata', 'Europe/London', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'America/Toronto', 'Australia/Sydney', 'Australia/Melbourne', 'Pacific/Auckland', 'Asia/Dubai', 'Asia/Qatar',
  'Asia/Riyadh', 'Asia/Singapore', 'Asia/Kuala_Lumpur', 'Europe/Berlin', 'Europe/Paris', 'Europe/Amsterdam',
  'Europe/Dublin', 'Africa/Johannesburg', 'Africa/Nairobi', 'Asia/Kathmandu', 'Asia/Colombo', 'Asia/Tokyo',
];

function allZones(): string[] {
  try {
    const list = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.('timeZone');
    if (list?.length) return list;
  } catch { /* old browser */ }
  return COMMON_ZONES;
}

export function SettingsForm() {
  const { t, locale } = useI18n();
  const { me } = useAccount();
  const { settings, ready, update } = useSettings();
  const s = SET[locale];
  const ids = useId();
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [deviceZone, setDeviceZone] = useState('');
  const [now, setNow] = useState(0);
  const [picking, setPicking] = useState(false);

  useEffect(() => {
    try { setDeviceZone(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch { /* unknown */ }
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const zones = useMemo(() => {
    const all = allZones();
    const rest = all.filter((z) => !COMMON_ZONES.includes(z)).sort();
    return { common: COMMON_ZONES, rest };
  }, []);

  async function save(patch: Partial<Settings>) {
    setStatus(null);
    const err = await update(patch);
    setStatus(err ? { ok: false, text: err } : { ok: true, text: `✓ ${s.saved}` });
  }

  if (!ready) return <p className="muted">{t.common.loading}</p>;

  const mode = settings.timeZone === 'place' || settings.timeZone === 'device' ? settings.timeZone : 'other';
  const showPicker = mode === 'other' || picking;
  const chosen = mode === 'other' ? settings.timeZone : '';
  const preview = makeClock(settings);
  const previewZone = preview.zone;

  return (
    <div className="settings">
      <p className="muted small">{me ? s.keptAccount : s.keptBrowser}</p>
      {status && <p className={status.ok ? 'success' : 'error'} role={status.ok ? 'status' : 'alert'}>{status.text}</p>}

      <section className="panel">
        <h2>{s.times}</h2>
        <fieldset className="field">
          <legend>{s.showIn}</legend>
          <label className="check">
            <input type="radio" name={`${ids}-tz`} checked={mode === 'place' && !picking}
              onChange={() => { setPicking(false); void save({ timeZone: 'place' }); }} />
            {s.placeOwn}
          </label>
          <label className="check">
            <input type="radio" name={`${ids}-tz`} checked={mode === 'device' && !picking}
              onChange={() => { setPicking(false); void save({ timeZone: 'device' }); }} />
            {s.device(deviceZone || '…')}
          </label>
          <label className="check">
            <input type="radio" name={`${ids}-tz`} checked={showPicker} onChange={() => setPicking(true)} />
            {s.other}
          </label>
        </fieldset>

        {showPicker && (
          <div className="field">
            <label htmlFor={`${ids}-zone`}>{s.zone}</label>
            <select id={`${ids}-zone`} value={chosen}
              onChange={(e) => { if (e.target.value) { setPicking(false); void save({ timeZone: e.target.value }); } }}>
              <option value="">{t.match.choose}</option>
              <optgroup label="★">
                {zones.common.map((z) => <option key={z} value={z}>{z.replace(/_/g, ' ')} · {zoneOffset(z, now)}</option>)}
              </optgroup>
              <optgroup label="A–Z">
                {zones.rest.map((z) => <option key={z} value={z}>{z.replace(/_/g, ' ')}</option>)}
              </optgroup>
            </select>
          </div>
        )}
        <p className="hint">{s.zoneHint}</p>
        {previewZone && now > 0 && (
          <p className="small"><b>{previewZone}</b> · {zoneOffset(previewZone, now)} · {s.nowThere(preview.time(new Date(now).toISOString()))}</p>
        )}

        <fieldset className="field">
          <legend>{s.format}</legend>
          <div className="segmented">
            <label className={settings.hour12 ? 'on' : ''}>
              <input type="radio" name={`${ids}-h`} checked={settings.hour12} onChange={() => void save({ hour12: true })} /> {s.h12}
            </label>
            <label className={settings.hour12 ? '' : 'on'}>
              <input type="radio" name={`${ids}-h`} checked={!settings.hour12} onChange={() => void save({ hour12: false })} /> {s.h24}
            </label>
          </div>
        </fieldset>
      </section>

      <section className="panel">
        <h2>{s.home}</h2>
        <PlaceSearch key={settings.homePlace?.id ?? 'none'} place={settings.homePlace} label={t.common.city}
          onChange={(p) => { if (p) void save({ homePlace: p }); }} />
        <p className="hint">{settings.homePlace ? s.homeHint : `${s.homeDefault} ${s.homeHint}`}</p>
      </section>

      <section className="panel">
        <h2>{t.panch.style}</h2>
        <div className="field">
          <label htmlFor={`${ids}-style`} className="sr-only">{t.panch.style}</label>
          <select id={`${ids}-style`} value={settings.panchStyle ?? ''}
            onChange={(e) => void save({ panchStyle: (e.target.value || null) as PanchStyle | null })}>
            <option value="">{s.styleAuto}: {t.panch.styles[STYLE_FOR[locale]]}</option>
            {PANCH_STYLES.map((p) => <option key={p} value={p}>{t.panch.styles[p]}</option>)}
          </select>
        </div>
      </section>

      <section className="panel">
        <h2>{s.look}</h2>
        <div className="field">
          <span className="label-like">{t.language}</span>
          <LanguagePicker />
        </div>
        <fieldset className="field">
          <legend>{s.textSize}</legend>
          <div className="segmented">
            {TEXT_SIZES.map((z: TextSize) => (
              <label key={z} className={settings.textSize === z ? 'on' : ''}>
                <input type="radio" name={`${ids}-size`} checked={settings.textSize === z} onChange={() => void save({ textSize: z })} />
                {' '}{s.sizes[z]}
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      <button type="button" className="secondary" onClick={async () => {
        setPicking(false);
        const err = await update({ ...DEFAULT_SETTINGS });
        setStatus(err ? { ok: false, text: err } : { ok: true, text: s.resetDone });
      }}>{s.reset}</button>
    </div>
  );
}
