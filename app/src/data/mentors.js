// What mentors help with, when they are free, the sessions you booked, and the
// Launchpad-wide roadmap setting. The mentors themselves are in launchpad.js.
import { MENTORS } from './launchpad.js';

export const HELP = {
  interviews: 'Mock interviews', resume: 'Resumes', portfolio: 'Portfolios',
  career: 'Career advice', linkedin: 'LinkedIn profiles', offers: 'Job offers',
};

export const experience = m => (m.peer ? 0 : m.jobs.reduce((n, j) => n + j[2], 0));

// Times are example ones, always in the days ahead of today.
const at = (days, hour) => { const d = new Date(); d.setHours(Math.floor(hour), (hour % 1) * 60, 0, 0); d.setDate(d.getDate() + days); return d.getTime(); };
export function slots(m, sessions = []) {
  const taken = sessions.map(s => s.time);
  const list = [];
  for (let d = 0; d < 35; d++) {
    if (![0, 2, 5].includes(d % 7)) continue; // three days a week
    // on two of every three of those days, the first hour too
    const hours = d % 3 === 1 ? [1, 2, 2.5] : [0, .5, 1, 2, 2.5];
    hours.forEach(h => list.push(at(m.next + d, m.hour + h)));
  }
  return list.filter(t => !taken.includes(t));
}
export const dayText = t => new Date(t).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
export const timeText = t => `${dayText(t)}, ${new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;

// Sessions, kept in this browser. New visitors start with two mentors.
const KEY = 'gs-mentor-sessions';
let kept = null; // when storage is blocked
export function loadSessions() {
  if (kept) return kept;
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(s)) return s.filter(x => MENTORS.some(m => m.id === x.mentor));
  } catch { /* none saved */ }
  return [
    { id: 's1', mentor: 'elena', help: 'resume', time: at(2, 18) },
    { id: 's2', mentor: 'marcus', help: 'interviews', time: at(-12, 16) },
  ];
}
export function saveSessions(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { kept = s; }
}

// The people you have met or are about to: soonest session first, then the latest past one.
export function myMentors(sessions) {
  const now = Date.now();
  return MENTORS.map(m => {
    const own = sessions.filter(s => s.mentor === m.id).sort((a, b) => a.time - b.time);
    return { m, upcoming: own.filter(s => s.time >= now), last: own.filter(s => s.time < now).at(-1) };
  }).filter(x => x.upcoming.length || x.last)
    .sort((a, b) => (a.upcoming[0]?.time ?? Infinity) - (b.upcoming[0]?.time ?? Infinity) || (b.last?.time ?? 0) - (a.last?.time ?? 0));
}

const byRating = (a, b) => b.m.rating - a.m.rating || b.m.ratings - a.m.ratings;
export const SORTS = {
  relevance: ['Relevance to my roadmap', (a, b) => b.match.percent - a.match.percent || b.match.relevant - a.match.relevant || byRating(a, b)],
  rating: ['Top rated', byRating],
  reviews: ['Most reviewed', (a, b) => b.m.ratings - a.m.ratings],
  experience: ['Most experienced', (a, b) => experience(b.m) - experience(a.m) || byRating(a, b)],
  soonest: ['Available soonest', (a, b) => (a.free ?? Infinity) - (b.free ?? Infinity) || byRating(a, b)],
};

// Which roadmap Launchpad matches to: its id, or 'off'. The first one until you choose.
const LINK = 'gs-launchpad-roadmap';
export const loadChoice = () => { try { return localStorage.getItem(LINK); } catch { return null; } };
export const saveChoice = id => { try { localStorage.setItem(LINK, id); } catch { /* kept until reload */ } };
// A roadmap you just built becomes the one in use, unless you turned matching off.
export const chooseNew = id => { if (loadChoice() !== 'off') saveChoice(id); };

// Each mentor's petal color, 0 to 5 (the pastels in pod.css). It is theirs on every page.
// Listed in the default order of the Mentors page, so neighbors there differ.
const TONES = ['priya', 'marcus', 'elena', 'nadia', 'omar', 'grace', 'ana', 'dev', 'sam', 'ravi', 'hana', 'theo', 'ivy', 'lena', 'mei', 'jonah', 'sara', 'luis'];
export const toneOfMentor = m => Math.max(0, TONES.indexOf(m.id)) % 6;

// Two letters, like everyone else's petal: Priya N. is PN.
export const initialsOf = m => m.name.split(' ').map(w => w[0]).join('').slice(0, 2);
