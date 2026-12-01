// Builds a Google Calendar "add event" URL.
//
// The prototype runs in a sandboxed frame where downloads are blocked, so an
// .ics file would silently fail. A calendar template URL opens in a new tab and
// works for real: the user lands on Google Calendar with the event pre-filled
// and clicks Save. That makes "add to calendar" demonstrable live rather than
// something to film.
const TIMES = { '9:00 AM': 9, '10:00 AM': 10, '11:00 AM': 11, '12:00 PM': 12,
  '4:00 PM': 16, '4:30 PM': 16.5, '5:00 PM': 17, '5:30 PM': 17.5, '6:00 PM': 18,
  '6:30 PM': 18.5, '7:00 PM': 19, '7:30 PM': 19.5, '8:00 PM': 20 };

function stamp(isoDate, hourFloat) {
  const h = Math.floor(hourFloat);
  const m = Math.round((hourFloat - h) * 60);
  const d = isoDate.replace(/-/g, '');
  return `${d}T${String(h).padStart(2, '0')}${String(m).padStart(2, '0')}00`;
}

export function calendarUrl({ title, isoDate, time, details, meetCode, location }) {
  // Google Calendar has no parameter that creates a Meet conference, so the
  // link is written into both location and details, which is where Calendar
  // shows a joinable link for an externally created meeting.
  const meetUrl = meetCode ? `https://meet.google.com/${meetCode}` : null;
  const place = location || meetUrl || 'Google Meet';
  const body = [details, meetUrl ? `Join: ${meetUrl}` : null].filter(Boolean).join('\n\n');
  const start = TIMES[time] ?? 18;
  const end = start + 0.5; // every session is 30 minutes
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${stamp(isoDate, start)}/${stamp(isoDate, end)}`,
    details: body,
    location: place,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

// Maps a weekday name to the next date with that weekday, so a calendar event
// lands on a real upcoming day rather than a hardcoded one.
export function nextDateFor(dayName, from = new Date()) {
  const order = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const want = order.indexOf(dayName);
  if (want < 0) return from.toISOString().slice(0, 10);
  const todayIdx = (from.getDay() + 6) % 7; // JS Sunday=0 -> Monday=0
  const delta = (want - todayIdx + 7) % 7 || 7;
  const d = new Date(from.getTime());
  d.setDate(d.getDate() + delta);
  return d.toISOString().slice(0, 10);
}
