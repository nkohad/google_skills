// Turns the builder's answers into a roadmap. Runs in the browser; nothing is sent anywhere.
import { ACTIVITIES, SKILLS, SWE, TOPICS, topicOf } from './builder.js';
import { ROADMAPS } from './roadmaps.js';

const PATTERNS = SKILLS.map(s => [s.id, new RegExp(`(?<![a-z0-9])(?:${s.match.source})(?![a-z0-9])`, 'gi')]);

// Every skill phrase in a text: the ids, and where each phrase is.
export function readSkills(text) {
  const ids = [], found = [], phrase = {};
  for (const [id, re] of PATTERNS) {
    const hits = [...text.matchAll(re)];
    if (hits.length) { ids.push(id); phrase[id] = hits[0][0].replace(/\s+/g, ' '); }
    hits.forEach(m => found.push([m.index, m.index + m[0].length]));
  }
  found.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const marks = [];
  for (const r of found) {
    const last = marks.at(-1);
    if (last && r[0] < last[1]) last[1] = Math.max(last[1], r[1]);
    else marks.push([...r]);
  }
  return { ids, marks, phrase };
}

export const EMPTY = { topic: '', role: '', company: '', jd: '', removed: [], resume: '', have: {}, when: 'weeks', weeks: 4, date: '', hours: 6 };

export const daysUntil = date => Math.round((new Date(`${date}T00:00`) - new Date().setHours(0, 0, 0, 0)) / 864e5);
export const hoursText = min => {
  const h = Math.floor(min / 60), m = min % 60;
  return [h && `${h} hour${h > 1 ? 's' : ''}`, m && `${m} minutes`].filter(Boolean).join(' ') || '0 hours';
};

export function plan(a) {
  const topic = TOPICS.find(t => t.id === a.topic);
  const fromJd = readSkills(a.jd).ids;
  const knownRole = topic && Object.keys(topic.roles).find(r => r.toLowerCase() === a.role.trim().toLowerCase());
  const base = topic ? topic.roles[knownRole || Object.keys(topic.roles).find(r => r !== SWE)] : [];
  const source = fromJd.length ? 'job' : knownRole ? 'role' : 'topic';
  const asked = SKILLS.filter(s => (fromJd.length ? fromJd : base).includes(s.id));
  const inResume = readSkills(a.resume).ids;
  const has = s => a.have[s.id] ?? inResume.includes(s.id);

  const skills = asked.filter(s => !a.removed.includes(s.id)).map(s => ({ ...s, state: has(s) ? 'have' : s.activity ? 'stop' : 'gap' }));

  // One activity can teach several skills: it is one stop.
  const stops = [];
  for (const s of skills.filter(s => s.state === 'stop')) {
    const same = stops.find(x => x.id === s.activity);
    if (same) same.skills.push(s.label);
    else stops.push({ id: s.activity, skills: [s.label], ...ACTIVITIES[s.activity] });
  }
  const days = a.when === 'date' ? (a.date ? Math.max(0, daysUntil(a.date)) : 0) : a.weeks * 7;
  const budget = Math.round(days / 7 * a.hours * 60);
  const needed = stops.reduce((n, s) => n + s.minutes, 0);

  // Too little time: cover the most skills. Stops that teach more, then shorter ones, go first.
  let left = budget;
  const fits = new Set();
  for (const s of [...stops].sort((x, y) => y.skills.length - x.skills.length || x.minutes - y.minutes)) {
    if (s.minutes <= left) { left -= s.minutes; fits.add(s.id); }
  }
  const now = stops.filter(s => fits.has(s.id)), later = stops.filter(s => !fits.has(s.id));
  for (const s of skills) if (s.state === 'stop' && !fits.has(s.activity)) s.state = 'later';
  return { asked, skills, source, now, later, budget, needed, days, gaps: skills.filter(s => s.state === 'gap') };
}

// What the review animation checks off.
export const reviewed = a => [
  a.jd.trim() ? { icon: 'description', title: 'Your job description' } : { icon: 'work', title: 'Your target role' },
  a.resume.trim() ? { icon: 'badge', title: 'Your resume' } : { icon: 'checklist', title: 'Your skills' },
  { icon: 'event', title: 'Your time' },
];

// The answers as a roadmap, in the shape of ROADMAPS, so the one roadmap page shows it.
// demand: every skill weighs the same, since we don't know employers' demand for them.
// level: 100 or 0. A skill is counted or it isn't; we don't grade it.
// why: shown in place of the job postings sentence.
function toRoadmap(a) {
  const p = plan(a);
  const jd = readSkills(a.jd).phrase, cv = readSkills(a.resume).phrase;
  const skills = [];
  for (const s of p.skills) {
    const have = s.state === 'have', act = !have && ACTIVITIES[s.activity];
    const asked = jd[s.id] ? `The job asks for “${jd[s.id]}”.` : 'We suggest this skill for your role.';
    const got = cv[s.id] ? ` Your resume mentions “${cv[s.id]}”.` : ' You told us you have it.';
    // one course for two skills: one row, weighing as much as both
    const twin = act && skills.find(x => x.activity === s.activity && !x.level);
    if (twin) {
      twin.name += ` and ${s.label.toLowerCase()}`;
      twin.demand += 1;
      if (asked !== twin.why) twin.why += ` ${asked}`;
      continue;
    }
    const card = act && { type: act.type, title: act.title, description: act.description, duration: hoursText(act.minutes), skillBadge: act.skillBadge, ...(act.skillBadge && { credential: 'badge' }) };
    skills.push({
      id: s.id, name: s.label, demand: 1, level: have ? 100 : 0, why: have ? asked + got : asked, activity: s.activity,
      learn: card ? [card] : [], prove: [],
    });
  }
  const role = a.role.trim(), company = a.company.trim();
  // shown where other roadmaps say when they were updated
  const ready = a.when === 'date'
    ? `Ready by ${new Date(`${a.date}T00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`
    : `Ready in ${a.weeks} ${a.weeks === 1 ? 'week' : 'weeks'}`;
  // for the evaluation page. later: activities that don't fit the time given
  const fit = { source: p.source, by: ready.replace('Ready by', 'By').replace('Ready in', 'In'), later: p.later.map(s => s.id) };
  const known = Object.values(ROADMAPS).find(r => r.role.toLowerCase() === role.toLowerCase());
  return { mine: true, topic: a.topic, title: role, role, company, hours: a.hours, managed: 'Managed by you', updated: ready, plan: fit, skills, whole: known?.whole ?? [] };
}

// Roadmaps you have built, newest first. Each sits with the others under its own id, and the
// newest is also ROADMAPS.mine. Not enumerable, so lists of the roadmaps Skills offers don't
// include them.
const KEY = 'gs-roadmaps', OLD_KEY = 'gs-roadmap'; // the old key held a single roadmap
let built = [];
export const builtRoadmaps = () => built;
const put = (id, value) => Object.defineProperty(ROADMAPS, id, { value, configurable: true });
const set = list => {
  built = list;
  list.forEach(r => put(r.id, r));
  if (list.length) put('mine', list[0]);
};

// Adds a roadmap, or with the id of one you built, replaces that one. Returns its id.
// The job description and resume aren't saved. Only words matched in them (like "Excel") are.
export function saveRoadmap(a, id) {
  const editing = built.some(x => x.id === id);
  const r = { ...toRoadmap(a), id: editing ? id : `my-${Date.now()}` };
  set(editing ? built.map(x => (x.id === id ? r : x)) : [r, ...built]);
  try { localStorage.setItem(KEY, JSON.stringify(built)); } catch { /* storage blocked: kept until reload */ }
  return r.id;
}

// What an edit starts from when its answers are gone (after a reload).
export function answersFrom(id) {
  const r = built.find(x => x.id === id);
  if (!r) return EMPTY;
  return { ...EMPTY, topic: r.topic ?? topicOf(r.role)?.id ?? '', role: r.role, company: r.company, hours: r.hours };
}

try {
  localStorage.removeItem('gs-my-roadmap'); // an earlier format
  const old = JSON.parse(localStorage.getItem(OLD_KEY));
  const list = JSON.parse(localStorage.getItem(KEY)) ?? (old ? [{ ...old, id: 'my-first' }] : []);
  const good = list.filter(r => r?.id && r.skills?.length);
  good.forEach(r => r.skills.forEach(s => s.learn.forEach(c => { delete c.meta; }))); // saved before cards dropped their week line
  set(good);
} catch { /* none saved */ }
