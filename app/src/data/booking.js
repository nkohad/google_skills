// Everything a booking needs: session types, reviews, calendars, and what you can share.
// Reviews and calendar events are examples.
import { ROADMAPS, READY, report } from './roadmaps.js';
import { score, getCourse, slug } from './courses.js';
import { HELP } from './mentors.js';

// Everyone offers "unstuck". The rest depend on what the mentor helps with.
export const SESSIONS = {
  interviews: ['Mock interview', 'Answer real questions, then hear what landed and what didn’t.', 'record_voice_over'],
  resume: ['Resume review', 'Go through it line by line, the way a hiring team would.', 'description'],
  portfolio: ['Portfolio review', 'Pick what to lead with and how to talk about it.', 'space_dashboard'],
  career: ['Career advice', 'Talk through roles, next steps and what the work is like.', 'explore'],
  linkedin: ['LinkedIn review', 'Make your profile easier for recruiters to find.', 'person_search'],
  offers: ['Offer review', 'Compare offers and prepare to negotiate.', 'handshake'],
  unstuck: ['Get unstuck', 'Work through a lab, a project or a decision together.', 'construction'],
};
export const typesOf = m => [...m.help, 'unstuck'];
export const typeName = id => SESSIONS[id]?.[0] ?? HELP[id];

const SAID = {
  interviews: [['Tess R.', 5, 'I went in dreading the technical round. We ran two questions, and the feedback was specific enough that I fixed my biggest habit that week.'], ['Kai M.', 4, 'Felt like the real thing. I’d have liked more time at the end, but the notes were great.']],
  resume: [['Nia P.', 5, 'We cut my resume in half and it got stronger. I finally understand what a hiring team reads first.'], ['Leo S.', 5, 'Honest without being harsh. Every comment came with an example of how to rewrite the line.']],
  portfolio: [['Maya D.', 5, 'I had six projects and no story. I left with two projects and a clear way to talk about each.'], ['Femi A.', 4, 'Really practical. We reordered everything and wrote a new intro together.']],
  career: [['Iris W.', 5, 'I couldn’t tell which role fit me. Hearing what a normal week looks like made the choice easy.'], ['Hugo B.', 5, 'Kind, direct and clearly prepared. They had read my note before we met.']],
  linkedin: [['Pia K.', 5, 'Small changes to my headline and summary, and recruiters started writing within days.'], ['Eli F.', 4, 'Clear checklist of what to fix. Easy to follow on my own afterward.']],
  offers: [['Sol V.', 5, 'I had never negotiated before. We practiced the call and I asked for what I wanted.'], ['Gia N.', 5, 'Helped me see past the salary and compare the two offers properly.']],
};
const WHEN = ['2 weeks ago', 'Last month', '2 months ago'];
export function reviewsOf(m) {
  const k = m.id.charCodeAt(0) + m.id.length;
  const all = [0, 1].flatMap(n => m.help.map((h, i) => ({ help: h, said: SAID[h][(k + i + n) % 2] })));
  return all.slice(0, 3).map(({ help, said: [name, stars, text] }, i) => ({ help, name, stars, text, when: WHEN[i] }));
}

export function aboutOf(m) {
  const [[role, company]] = m.jobs, before = m.jobs[1];
  const job = role.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase()), an = /^[aeiou]/i.test(role) ? 'an' : 'a';
  return m.peer
    ? `I’m a student a year ahead of you. I interned as ${an} ${job} at ${company}, and I remember exactly what the search felt like. Ask me the things you’d rather not ask a recruiter.`
    : `I’m ${an} ${job} at ${company}${before ? `, and before that I worked at ${before[1]}` : ''}. I like sessions with one clear question. Send me some context first and we’ll spend the whole time on you.`;
}

// Your Google Calendar. Connecting is simulated: the week below repeats.
const KEY = 'gs-calendar-connected';
export const loadCalendar = () => { try { return localStorage.getItem(KEY) === 'yes'; } catch { return false; } };
export const saveCalendar = on => { try { localStorage.setItem(KEY, on ? 'yes' : 'no'); } catch { /* kept until reload */ } };
const WEEK = {
  1: [[16, 17, 'Study group'], [10, 11.5, 'Statistics']], 2: [[12, 13, 'Lunch with Sam'], [17, 18, 'Office hours']], 3: [[16, 17, 'Study group'], [10, 11.5, 'Statistics'], [18, 18.5, 'Gym']],
  4: [[17, 18, 'Office hours'], [14, 15, 'Library shift']], 5: [[12, 13, 'Lunch with Sam'], [18, 19.5, 'Dinner']], 6: [[10, 12, 'Library shift']], 0: [[18, 19, 'Call home']],
};
// What you have on at that time, if anything.
export function busyAt(t) {
  const d = new Date(t), h = d.getHours() + d.getMinutes() / 60;
  return WEEK[d.getDay()].find(([from, to]) => h < to && h + .5 > from)?.[2];
}
export const clock = t => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
export const LENGTH = 30 * 60e3;
export const longDay = t => new Date(t).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
export const zone = () => new Date().toLocaleTimeString('en-US', { timeZoneName: 'long' }).replace(/^.*[AP]M\s/, '');

// What a mentor sees when you share your progress: [id, icon, title, text].
export function progressOf(g) {
  const own = g && !g.example ? g : ROADMAPS.mine;
  const r = own && report(own);
  const list = own ? own.skills : [];
  const labs = list.flatMap(s => [...(s.learn || []), ...(s.prove || [])]).filter(c => c.type === 'course').flatMap(c => getCourse(slug(c.title)).labs);
  const done = labs.filter(l => score(l.key) === 100).length;
  const names = a => a.slice(0, 3).map(s => s.name).join(', ');
  const role = own ? `${own.role}${own.company ? ` at ${own.company}` : ''}`.replace(/^./, c => c.toUpperCase()) : 'Software engineer at Google';
  const have = own ? names(list.filter(s => s.level >= READY)) : 'Python, Databases';
  const next = own ? names(r.build) : 'Cloud, Kubernetes';
  return [
    ['roadmap', 'conversion_path', 'Roadmap', `${role}, ${own ? r.percent : 42}% there`],
    ['skills', 'checklist', 'Skills', [have && `Has ${have}`, next && `Working on ${next}`].filter(Boolean).join('. ')],
    ['activity', 'science', 'Courses and labs', own ? `${done} of ${labs.length} labs complete` : '4 of 9 labs complete'],
  ];
}

// The session as a calendar event.
const stamp = t => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, '');
const details = (m, s) => [`30 minutes with ${m.name} on Google Meet.`, s.stuck && `Stuck on: ${s.stuck}`, s.question && `Note: ${s.question}`].filter(Boolean).join('\n\n');
const titleOf = (m, s) => `${typeName(s.help)} with ${m.name}`;
export const googleLink = (m, s) => `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: titleOf(m, s), dates: `${stamp(s.time)}/${stamp(s.time + LENGTH)}`, details: details(m, s), location: 'Google Meet' })}`;
export function downloadIcs(m, s) {
  const esc = t => t.replace(/([\;,])/g, '\\$1').replace(/\r?\n/g, '\\n');
  const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Skills prototype//EN', 'BEGIN:VEVENT', `UID:${s.id}@prototype.example`, `DTSTAMP:${stamp(Date.now())}`, `DTSTART:${stamp(s.time)}`, `DTEND:${stamp(s.time + LENGTH)}`, `SUMMARY:${esc(titleOf(m, s))}`, `DESCRIPTION:${esc(details(m, s))}`, 'LOCATION:Google Meet', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
  a.download = 'mentor-session.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// Links into Launchpad that say what you're stuck on. The text is in the address, so it
// survives a new tab, and every page up to the booking passes it on.
export const stuckLink = (stuck, help) => `/launchpad/mentors?${new URLSearchParams({ ...(help && { help }), stuck })}`;
export const carry = (path, params, more = {}) => {
  const q = new URLSearchParams(more);
  for (const k of ['stuck', 'help']) if (params.get(k) && !q.has(k)) q.set(k, params.get(k));
  return `${path}${q.size ? `?${q}` : ''}`;
};
