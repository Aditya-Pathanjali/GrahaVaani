'use client';

/**
 * Alerts on Your Day Today: a reminder some minutes before each time to avoid starts, and when the
 * day's verdict or Tarabalam changes with the Moon's star. Everything runs in this browser tab from
 * the reading already on the page: no account, no server, nothing stored but the choices below and
 * which alerts were already shown. Works while the page is open (also in a background tab). Alerts
 * that would arrive between 22:00 and 06:00 (this device's clock) are skipped.
 */
import { useEffect, useMemo, useState } from 'react';

import { useTimeRows } from '@/components/PanchangView';
import { useI18n } from '@/lib/i18n/client';
import { ALERTS } from '@/lib/i18n/ui-alerts';
import { useClock } from '@/lib/settings-client';
import type { TodayPayload } from '@/lib/today-types';

type Lead = 15 | 30 | 60;
type Prefs = { on: boolean; lead: Lead; bad: boolean; change: boolean };
type Perm = NotificationPermission | 'unsupported';
type AlertEvent = { key: string; kind: 'bad' | 'change'; at: number; iso: string; title: (mins: number) => string; body: string; label: string };

const PREFS_KEY = 'gv-alerts';
const SENT_KEY = 'gv-alerts-sent';
const DEFAULTS: Prefs = { on: false, lead: 30, bad: true, change: true };
const LEADS: Lead[] = [15, 30, 60];
const DAY_MS = 86_400_000;

/** The same moment minutes earlier, keeping the ISO string's own UTC offset so it formats in the place's time. */
function earlier(iso: string, minutes: number): string {
  const off = /([+-])(\d\d):(\d\d)$/.exec(iso);
  const mins = off ? (off[1] === '-' ? -1 : 1) * (Number(off[2]) * 60 + Number(off[3])) : 0;
  const local = new Date(Date.parse(iso) - minutes * 60_000 + mins * 60_000).toISOString().slice(0, 19);
  return off ? `${local}${off[0]}` : `${local}Z`;
}

/** 22:00 to 06:00 on this device's clock. */
const isQuiet = (ms: number) => { const h = new Date(ms).getHours(); return h >= 22 || h < 6; };

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...(JSON.parse(raw) as T) } : fallback;
  } catch {
    return fallback;
  }
}

/** Shows a system notification through the service worker when there is one (needed on Android). */
async function show(title: string, body: string, tag: string) {
  const options: NotificationOptions = { body, tag, icon: '/icon.svg' };
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) { await reg.showNotification(title, options); return; }
  } catch { /* fall back below */ }
  try { new Notification(title, options); } catch { /* the in-page banner still shows */ }
}

export function DayAlerts({ payload }: { payload: TodayPayload }) {
  const { t, locale, name } = useI18n();
  const L = ALERTS[locale];
  const { clock } = useClock();
  const { reading: r, panchang: p } = payload.response;
  const d = p.date;
  const { avoidRows } = useTimeRows(p);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULTS);
  const [perm, setPerm] = useState<Perm>('default');
  const [tick, setTick] = useState(0);
  const [banner, setBanner] = useState<{ title: string; body: string } | null>(null);

  useEffect(() => {
    const saved = readJson(PREFS_KEY, DEFAULTS);
    setPrefs(saved);
    const supported = typeof window !== 'undefined' && 'Notification' in window;
    setPerm(supported ? Notification.permission : 'unsupported');
    if (saved.on && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    setTick(Date.now());
    const timer = setInterval(() => setTick(Date.now()), 20_000);
    return () => clearInterval(timer);
  }, []);

  function save(next: Prefs) {
    setPrefs(next);
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(next)); } catch { /* private mode: this visit only */ }
  }

  async function turnOn(on: boolean) {
    if (on && perm === 'default') {
      if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
      setPerm(await Notification.requestPermission());
    }
    save({ ...prefs, on });
  }

  const events = useMemo<AlertEvent[]>(() => {
    const out: AlertEvent[] = [];
    avoidRows.forEach((row, i) => {
      for (const s of row.spans) {
        const span = `${clock(s.start, d)} – ${clock(s.end, d)}`;
        out.push({
          key: `b${i}|${s.start}`, kind: 'bad', at: Date.parse(s.start), iso: s.start, label: row.name,
          title: (mins) => L.badTitle(row.name, mins), body: L.badBody(row.name, span),
        });
      }
    });
    r.windows.forEach((w, i) => {
      const prev = r.windows[i - 1];
      if (!prev || (w.verdict === prev.verdict && w.tara.number === prev.tara.number)) return;
      const verdict = t.today.verdict[w.verdict].title;
      out.push({
        key: `c|${w.start}`, kind: 'change', at: Date.parse(w.start), iso: w.start, label: `${L.dayChange}: ${verdict}`,
        title: () => L.changeTitle(verdict, clock(w.start, d)), body: L.changeBody(name('tara', w.tara.name), w.tara.count),
      });
    });
    return out.sort((a, b) => a.at - b.at);
  }, [avoidRows, r.windows, clock, d, L, t, name]);

  const wanted = (e: AlertEvent) => (e.kind === 'bad' ? prefs.bad : prefs.change);
  const fireAt = (e: AlertEvent) => e.at - prefs.lead * 60_000;

  // Each tick: show every wanted alert whose reminder time has come and whose event has not started.
  useEffect(() => {
    if (!prefs.on || !tick) return;
    const sent = readJson<Record<string, number>>(SENT_KEY, {});
    let changed = false;
    for (const e of events) {
      if (!wanted(e) || sent[e.key] || tick < fireAt(e) || tick >= e.at || isQuiet(fireAt(e))) continue;
      const title = e.title(Math.max(1, Math.round((e.at - tick) / 60_000)));
      setBanner({ title, body: e.body });
      if (perm === 'granted') void show(title, e.body, e.key);
      sent[e.key] = e.at;
      changed = true;
    }
    if (changed) {
      for (const k of Object.keys(sent)) if (sent[k] < tick - 2 * DAY_MS) delete sent[k];
      try { localStorage.setItem(SENT_KEY, JSON.stringify(sent)); } catch { /* ignore */ }
    }
    // wanted and fireAt only read prefs, which is listed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, prefs, events, perm]);

  const next = tick ? events.find((e) => wanted(e) && e.at > tick && !isQuiet(fireAt(e))) : undefined;

  return (
    <section className="alerts-panel">
      <h2>{L.title}</h2>
      <p className="small muted">{L.lead}</p>
      <label className="check">
        <input type="checkbox" checked={prefs.on} onChange={(e) => void turnOn(e.target.checked)} />
        <b>{L.turnOn}</b>
      </label>
      {prefs.on && (
        <div className="alerts-options">
          <label>
            {L.howEarly}{' '}
            <select value={prefs.lead} onChange={(e) => save({ ...prefs, lead: Number(e.target.value) as Lead })}>
              {LEADS.map((n) => <option key={n} value={n}>{L.minutes(n)}</option>)}
            </select>
          </label>
          <label className="check">
            <input type="checkbox" checked={prefs.bad} onChange={(e) => save({ ...prefs, bad: e.target.checked })} />
            {L.kindBad}
          </label>
          <label className="check">
            <input type="checkbox" checked={prefs.change} onChange={(e) => save({ ...prefs, change: e.target.checked })} />
            {L.kindChange}
          </label>
          <p className="small muted">{L.quiet}</p>
          {perm === 'denied' && <p className="small notice">{L.blocked}</p>}
          {perm === 'unsupported' && <p className="small notice">{L.unsupported}</p>}
          <p className="small">
            {next ? L.next(next.label, clock(next.iso, d), clock(earlier(next.iso, prefs.lead), d)) : L.noneLeft}
          </p>
          {perm === 'granted' && (
            <button type="button" className="secondary" onClick={() => void show(L.testTitle, L.testBody, 'gv-test')}>{L.test}</button>
          )}
        </div>
      )}
      {prefs.on && banner && (
        <div className="notice alerts-banner" role="status">
          <p><b>{L.comingUp}: {banner.title}</b></p>
          <p className="small">{banner.body}</p>
          <button type="button" className="link-button alerts-close" aria-label="✕" onClick={() => setBanner(null)}>✕</button>
        </div>
      )}
    </section>
  );
}
