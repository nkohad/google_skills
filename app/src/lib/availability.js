// Availability and timezone matching.
//
// Everything is normalised to "minutes since Monday 00:00 UTC" so a mentor in
// Pacific time and a learner in Eastern time can be compared directly. Windows
// are stored in each person's own local time, which is how they think about
// their week, and converted only when comparing.

export const ZONES = [
  { id: 'ET', label: 'Eastern Time (ET)', offset: -5 },
  { id: 'CT', label: 'Central Time (CT)', offset: -6 },
  { id: 'MT', label: 'Mountain Time (MT)', offset: -7 },
  { id: 'PT', label: 'Pacific Time (PT)', offset: -8 },
  { id: 'GMT', label: 'UK (GMT)', offset: 0 },
  { id: 'CET', label: 'Central Europe (CET)', offset: 1 },
  { id: 'IST', label: 'India (IST)', offset: 5.5 },
];

export const zone = id => ZONES.find(z => z.id === id) || ZONES[0];
export const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// Half-hour grid from 7am to 10pm, which is when a student or a working
// mentor realistically meets.
export const HOUR_START = 7;
export const HOUR_END = 22;

export function hourLabel(h) {
  const whole = Math.floor(h);
  const mins = h % 1 ? '30' : '00';
  const suffix = whole >= 12 ? 'PM' : 'AM';
  const display = whole % 12 === 0 ? 12 : whole % 12;
  return `${display}:${mins} ${suffix}`;
}

export function parseHour(label) {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(label.trim());
  if (!m) return null;
  let h = parseInt(m[1], 10) % 12;
  if (/pm/i.test(m[3])) h += 12;
  return h + (m[2] === '30' ? 0.5 : 0);
}

const WEEK = 7 * 24 * 60;
const mod = (n, m) => ((n % m) + m) % m;

// A window is { day: 'Thu', from: 18, to: 20 } in the owner's local time.
// Returns [startUtcMin, endUtcMin), possibly wrapping past the end of the week.
function toUtcRange(win, offset) {
  const dayIdx = DAY_NAMES.indexOf(win.day);
  if (dayIdx < 0) return null;
  const localStart = dayIdx * 24 * 60 + win.from * 60;
  const localEnd = dayIdx * 24 * 60 + win.to * 60;
  const shift = -offset * 60; // local -> UTC
  return [localStart + shift, localEnd + shift];
}

function overlapMinutes(a, b) {
  // Compare on a doubled week so a range that wraps still intersects.
  let total = 0;
  for (const shift of [-WEEK, 0, WEEK]) {
    const s = Math.max(a[0], b[0] + shift);
    const e = Math.min(a[1], b[1] + shift);
    if (e > s) total += e - s;
  }
  return total;
}

// Minutes per week where both people are free. 0 means no overlap at all.
export function sharedMinutes(mentorWindows, mentorZoneId, learnerWindows, learnerZoneId) {
  if (!mentorWindows?.length || !learnerWindows?.length) return null; // unknown, not zero
  const mo = zone(mentorZoneId).offset;
  const lo = zone(learnerZoneId).offset;
  let total = 0;
  for (const mw of mentorWindows) {
    const mr = toUtcRange(mw, mo);
    if (!mr) continue;
    for (const lw of learnerWindows) {
      const lr = toUtcRange(lw, lo);
      if (!lr) continue;
      total += overlapMinutes(mr, lr);
    }
  }
  return total;
}

// Expands a mentor's windows into bookable 30-minute slots, expressed in the
// viewer's timezone so a learner never has to do the arithmetic themselves.
export function slotsForViewer(mentorWindows, mentorZoneId, viewerZoneId) {
  const mo = zone(mentorZoneId).offset;
  const vo = zone(viewerZoneId).offset;
  const byDay = {};

  for (const win of mentorWindows || []) {
    const range = toUtcRange(win, mo);
    if (!range) continue;
    for (let t = range[0]; t + 30 <= range[1]; t += 30) {
      const viewerMin = mod(t + vo * 60, WEEK);
      const dayIdx = Math.floor(viewerMin / (24 * 60));
      const hour = (viewerMin % (24 * 60)) / 60;
      const day = DAY_NAMES[dayIdx];
      (byDay[day] ||= []).push({ hour, label: hourLabel(hour) });
    }
  }
  for (const d of Object.keys(byDay)) {
    byDay[d].sort((a, b) => a.hour - b.hour);
    const seen = new Set();
    byDay[d] = byDay[d].filter(s => (seen.has(s.label) ? false : seen.add(s.label)));
  }
  return byDay;
}

export function describeWindows(windows, zoneId) {
  if (!windows?.length) return 'No hours set';
  return (
    windows
      .slice()
      .sort((a, b) => DAY_NAMES.indexOf(a.day) - DAY_NAMES.indexOf(b.day))
      .map(w => `${w.day} ${hourLabel(w.from)}-${hourLabel(w.to)}`)
      .join(', ') + ` ${zoneId}`
  );
}

export function totalHours(windows) {
  return (windows || []).reduce((n, w) => n + Math.max(0, w.to - w.from), 0);
}
