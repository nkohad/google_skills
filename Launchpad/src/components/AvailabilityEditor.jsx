// A week grid you drag or click to set your hours. Used by both sides:
// mentors set when they can take sessions, learners set when they can attend.
// Windows are stored in the owner's own timezone.

import { useRef, useState } from 'react';
import { Chip, Icon } from './ui.jsx';
import { DAY_NAMES, HOUR_END, HOUR_START, ZONES, hourLabel, totalHours } from '../lib/availability.js';

const SLOTS = [];
for (let h = HOUR_START; h < HOUR_END; h += 0.5) SLOTS.push(h);

const inWindows = (windows, day, h) =>
  (windows || []).some(w => w.day === day && h >= w.from && h < w.to);

// Rebuilds tidy merged windows from the set of selected half-hour cells.
function windowsFromCells(cells) {
  const out = [];
  for (const day of DAY_NAMES) {
    let start = null;
    for (let i = 0; i <= SLOTS.length; i++) {
      const h = SLOTS[i];
      const on = h !== undefined && cells.has(`${day}|${h}`);
      if (on && start === null) start = h;
      if (!on && start !== null) {
        out.push({ day, from: start, to: SLOTS[i - 1] + 0.5 });
        start = null;
      }
    }
  }
  return out;
}

function cellsFromWindows(windows) {
  const set = new Set();
  for (const day of DAY_NAMES) for (const h of SLOTS) if (inWindows(windows, day, h)) set.add(`${day}|${h}`);
  return set;
}

export default function AvailabilityEditor({ windows, zoneId, onChange, onZoneChange, accent = 'primary' }) {
  const [cells, setCells] = useState(() => cellsFromWindows(windows));
  const painting = useRef(null);

  const commit = next => {
    setCells(new Set(next));
    onChange(windowsFromCells(next));
  };

  const apply = (day, h, mode) => {
    const key = `${day}|${h}`;
    const next = new Set(cells);
    if (mode === 'add') next.add(key);
    else next.delete(key);
    commit(next);
  };

  const start = (day, h) => {
    const mode = cells.has(`${day}|${h}`) ? 'remove' : 'add';
    painting.current = mode;
    apply(day, h, mode);
  };

  const enter = (day, h) => {
    if (painting.current) apply(day, h, painting.current);
  };

  const hours = totalHours(windowsFromCells(cells));
  const on = accent === 'pod' ? 'bg-purple' : 'bg-primary';

  return (
    <div
      className="flex flex-col gap-3"
      onPointerUp={() => (painting.current = null)}
      onPointerLeave={() => (painting.current = null)}
    >
      <div className="flex flex-wrap items-center gap-3">
        <label className="label-large text-on-surface-variant" htmlFor="tz">
          Your timezone
        </label>
        <select
          id="tz"
          value={zoneId}
          onChange={e => onZoneChange(e.target.value)}
          className="rounded-xl border border-outline-variant bg-surface px-3 py-2 body-medium"
        >
          {ZONES.map(z => (
            <option key={z.id} value={z.id}>
              {z.label}
            </option>
          ))}
        </select>
        <Chip tone={hours ? 'positive' : 'warn'} className="ml-auto">
          {hours ? `${hours} hours a week · ${hours * 2} slots` : 'No hours selected'}
        </Chip>
      </div>

      <p className="body-small text-on-surface-variant">
        Click a cell, or drag across several, to mark when you are free. Times are in {zoneId}.
      </p>

      <div className="overflow-x-auto">
        <div className="min-w-[520px] select-none">
          <div className="grid grid-cols-[56px_repeat(7,1fr)] gap-1">
            <span />
            {DAY_NAMES.map(d => (
              <span key={d} className="pb-1 text-center label-medium text-on-surface-variant">
                {d}
              </span>
            ))}
          </div>

          {SLOTS.map((h, i) => (
            <div key={h} className="grid grid-cols-[56px_repeat(7,1fr)] items-center gap-1">
              <span className="pr-1 text-right body-small text-on-surface-variant">
                {h % 1 === 0 ? hourLabel(h).replace(':00', '') : ''}
              </span>
              {DAY_NAMES.map(d => {
                const sel = cells.has(`${d}|${h}`);
                return (
                  <button
                    key={d + h}
                    type="button"
                    aria-label={`${d} ${hourLabel(h)}${sel ? ', selected' : ''}`}
                    aria-pressed={sel}
                    onPointerDown={e => {
                      e.preventDefault();
                      start(d, h);
                    }}
                    onPointerEnter={() => enter(d, h)}
                    className={`h-4 cursor-pointer rounded-[3px] transition-colors ${
                      sel ? on : 'bg-surface-high hover:bg-surface-highest'
                    } ${i % 2 === 0 ? '' : 'opacity-95'}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {hours === 0 && (
        <p className="flex items-center gap-2 body-small text-[#b06000]">
          <Icon name="info" size={16} />
          With no hours set, nobody can book you.
        </p>
      )}
    </div>
  );
}
