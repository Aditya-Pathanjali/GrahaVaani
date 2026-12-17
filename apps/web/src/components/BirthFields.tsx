'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

import { useI18n } from '@/lib/i18n/client';

export type PlaceHit = { id: number; label: string; lat: number; lon: number; tz: string };

export type TimeValue = { hour: string; minute: string; second: string; ampm: 'AM' | 'PM' | '' };

export const EMPTY_TIME: TimeValue = { hour: '', minute: '', second: '0', ampm: '' };

const pad = (n: number) => String(n).padStart(2, '0');

export function localToday(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Validated 24-hour HH:MM:SS, or an error message. */
export function timeTo24h(t: TimeValue): { ok: true; value: string } | { ok: false; error: string } {
  if (!t.hour || !t.minute || !t.ampm) return { ok: false, error: 'Enter the birth time with hour, minute and AM/PM.' };
  const h = Number(t.hour);
  const m = Number(t.minute);
  const s = Number(t.second || 0);
  if (!(h >= 1 && h <= 12 && m >= 0 && m <= 59 && s >= 0 && s <= 59)) return { ok: false, error: 'That time is not valid.' };
  return { ok: true, value: `${pad((h % 12) + (t.ampm === 'PM' ? 12 : 0))}:${pad(m)}:${pad(s)}` };
}

/** Hour : minute : second with an explicit AM/PM (requirements §11). */
export function TimeFields({
  value,
  onChange,
  legend,
}: {
  value: TimeValue;
  onChange: (t: TimeValue) => void;
  legend?: string;
}) {
  const ids = useId();
  const { t } = useI18n();
  const minuteRef = useRef<HTMLInputElement>(null);
  const secondRef = useRef<HTMLInputElement>(null);
  const set = (k: keyof TimeValue) => (v: string) => onChange({ ...value, [k]: v });
  const digits = (k: 'minute' | 'second') => (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value.replace(/\D/g, '');
    set(k)(v);
    if (k === 'minute' && v.length === 2) secondRef.current?.select();
  };
  // A 24-hour entry is folded into 12-hour + AM/PM: 17 → 05 PM, 00 → 12 AM.
  // Digits past the second (fast typing, or pasting "17:52") carry on into the minute.
  function onHour(e: React.ChangeEvent<HTMLInputElement>) {
    const all = e.target.value.replace(/\D/g, '');
    const v = all.slice(0, 2);
    const next: TimeValue = { ...value, hour: v };
    if (all.length > 2) next.minute = all.slice(2, 4);
    const h = Number(v);
    if (v.length === 2 && h >= 13 && h <= 23) Object.assign(next, { hour: pad(h - 12), ampm: 'PM' });
    else if (v.length === 2 && h === 0) Object.assign(next, { hour: '12', ampm: 'AM' });
    onChange(next);
    if (all.length > 2) minuteRef.current?.focus();
    else if (v.length === 2) minuteRef.current?.select();
  }
  return (
    <fieldset className="field">
      <legend>{legend ?? t.birth.timeOfBirth}</legend>
      <div className="time-row">
        <label className="sr-only" htmlFor={`${ids}-h`}>Hour</label>
        <input id={`${ids}-h`} inputMode="numeric" placeholder="HH" maxLength={5} value={value.hour} onChange={onHour}
          onFocus={(e) => e.target.select()} />
        <span aria-hidden="true">:</span>
        <label className="sr-only" htmlFor={`${ids}-m`}>Minute</label>
        <input id={`${ids}-m`} ref={minuteRef} inputMode="numeric" placeholder="MM" maxLength={2} value={value.minute}
          onChange={digits('minute')} onFocus={(e) => e.target.select()} />
        <span aria-hidden="true">:</span>
        <label className="sr-only" htmlFor={`${ids}-s`}>Second</label>
        <input id={`${ids}-s`} ref={secondRef} inputMode="numeric" placeholder="SS" maxLength={2} value={value.second}
          onChange={digits('second')} onFocus={(e) => e.target.select()} />
        <div className="ampm" role="radiogroup" aria-label="AM or PM">
          {(['AM', 'PM'] as const).map((v) => (
            <label key={v} className={value.ampm === v ? 'on' : ''}>
              <input type="radio" name={`${ids}-ampm`} value={v} checked={value.ampm === v} onChange={() => set('ampm')(v)} />
              {v}
            </label>
          ))}
        </div>
      </div>
      <p className="hint">{t.birth.timeHint}</p>
    </fieldset>
  );
}

/** City search over the GeoNames list (GET /api/places), keyboard accessible. */
export function PlaceSearch({
  place,
  onChange,
  label,
}: {
  place: PlaceHit | null;
  onChange: (p: PlaceHit | null) => void;
  label?: string;
}) {
  const ids = useId();
  const { t } = useI18n();
  const [query, setQuery] = useState(place?.label ?? '');
  const [hits, setHits] = useState<PlaceHit[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const seqRef = useRef(0);

  useEffect(() => {
    if (place && query === place.label) return;
    const q = query.trim();
    if (q.length < 2) {
      setHits([]);
      return;
    }
    const seq = ++seqRef.current;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/places?q=${encodeURIComponent(q)}`);
        const body = (await res.json()) as { places: PlaceHit[] };
        if (seq !== seqRef.current) return;
        setHits(body.places);
        setActive(body.places.length ? 0 : -1);
        setOpen(true);
      } catch {
        // network blip: keep the previous list
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [query, place]);

  function choose(p: PlaceHit) {
    onChange(p);
    setQuery(p.label);
    setOpen(false);
  }

  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (!open || !hits.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => (a + 1) % hits.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (a - 1 + hits.length) % hits.length);
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      choose(hits[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  const listId = `${ids}-places`;
  return (
    <div className="field place">
      <label htmlFor={`${ids}-place`}>{label ?? t.birth.placeOfBirth}</label>
      <input id={`${ids}-place`} type="text" autoComplete="off" placeholder={t.birth.placeholder}
        role="combobox" aria-expanded={open} aria-controls={listId} aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
        value={query}
        onChange={(e) => { setQuery(e.target.value); onChange(null); }}
        onKeyDown={onKey}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onFocus={() => hits.length && !place && setOpen(true)} />
      {open && hits.length > 0 && (
        <ul id={listId} role="listbox" className="suggestions">
          {hits.map((p, i) => (
            <li key={p.id} id={`${listId}-${i}`} role="option" aria-selected={i === active}
              className={i === active ? 'active' : ''}
              onMouseDown={(e) => { e.preventDefault(); choose(p); }}>
              {p.label}
            </li>
          ))}
        </ul>
      )}
      {open && query.trim().length >= 2 && hits.length === 0 && (
        <p className="hint">No match. Try the nearest larger town (cities over 15,000 people are listed).</p>
      )}
      {place && (
        <p className="hint">
          {place.lat.toFixed(4)}°, {place.lon.toFixed(4)}° · {t.common.timeZone} {place.tz}
        </p>
      )}
    </div>
  );
}
