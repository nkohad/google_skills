// Every course and lab that a card can open. A page is made from the card: its title,
// duration, description and badge, plus three labs from the course's subject.
import { ACTIVITIES } from './builder.js';
import { CATEGORIES } from './home.js';
import { SUBJECTS } from './labs.js';
import { lensFor } from './lens.js';
import { READY, ROADMAPS, report } from './roadmaps.js';

export const slug = title => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const known = new Map();
// Cards call this too, so a card from any page can be opened.
export function remember(a) {
  if (a.type === 'course' || a.type === 'lab') {
    const key = `${a.type}/${slug(a.title)}`, old = known.get(key);
    known.set(key, { ...a, ...old, progress: a.progress ?? old?.progress });
  }
}
Object.values(ROADMAPS).forEach(r => r.skills.forEach(s => [...(s.learn || []), ...(s.prove || [])].forEach(remember)));
CATEGORIES.forEach(c => c.cards.forEach(({ type, title, description, duration, skillBadge }) => remember({ type: type.toLowerCase(), title, description, duration, skillBadge })));
Object.values(ACTIVITIES).forEach(({ type, title, description, minutes, skillBadge }) =>
  remember({ type, title, description, skillBadge, duration: [minutes >= 60 && `${Math.floor(minutes / 60)} hour${minutes >= 120 ? 's' : ''}`, minutes % 60 > 0 && `${minutes % 60} minutes`].filter(Boolean).join(' ') }));

// An address we don't know (a card from a page not loaded yet): the title comes from the address.
const find = (type, id) => known.get(`${type}/${id}`) ?? { type, title: id.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase()) };
const subject = title => SUBJECTS.find(s => s.match.test(title));
const makeLab = ([title, description, minutes, tasks], i, all) => ({ title, description, minutes, tasks, lens: lensFor(all[0][0], i, title, tasks) });
const levelOf = a => a.difficulty ?? a.description?.match(/\b(introductory|intermediate|advanced)\b/i)?.[1].toLowerCase();

// Three labs. In a skill badge course, the third is the challenge lab.
export function getCourse(id) {
  const a = find('course', id);
  const labs = subject(a.title).labs.map(makeLab);
  if (a.skillBadge) {
    labs[2] = {
      ...labs[2], title: `${a.title}: Challenge Lab`, challenge: true,
      description: `This challenge lab tests your skills and knowledge from the labs in the ${a.title} skill badge. You should be familiar with the content of the labs before attempting this lab.`,
    };
  }
  return { ...a, id, level: levelOf(a), labs: labs.map((l, i) => ({ ...l, n: i + 1, level: levelOf(a), key: `${id}/${i + 1}`, to: `/courses/${id}/labs/${i + 1}` })) };
}
// A lab that isn't part of a course.
export function getLab(id) {
  const a = find('lab', id);
  const { labs } = subject(a.title);
  return { ...makeLab(labs[0], 0, labs), ...a, level: levelOf(a), key: `lab/${id}` };
}

// How a lab fits the roadmap you're on: your own, or the example until you build one.
// s is the skill that this activity (a course, or a lab on its own) builds, if it's there.
export function onRoadmap(type, id) {
  const key = ROADMAPS.mine ? 'mine' : 'data-analyst', r = ROADMAPS[key];
  const s = r.skills.find(x => [...(x.learn || []), ...(x.prove || [])].some(c => c.type === type && slug(c.title) === id));
  return { r, to: `/roadmaps/${key}`, s, have: s?.level >= READY, gain: s ? report(r).gain(s) : 0 };
}

export const linkTo = ({ type, title }) => (type === 'course' ? `/courses/${slug(title)}` : type === 'lab' ? `/labs/${slug(title)}` : undefined);

// Which checkpoints are done, kept in this browser.
const KEY = 'gs-labs';
let done = {};
try { done = JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { /* none saved */ }
export const checkpoints = key => done[key] ?? [false, false, false];
export function saveCheckpoints(key, list) {
  done = { ...done, [key]: list };
  try { localStorage.setItem(KEY, JSON.stringify(done)); } catch { /* kept until reload */ }
}
export const POINTS = [30, 30, 40];
export const score = key => checkpoints(key).reduce((n, d, i) => n + (d ? POINTS[i] : 0), 0);
// 0 to 1. An example course that is already under way never shows less than its example.
export const courseProgress = id => {
  const c = getCourse(id);
  return Math.max(c.progress ?? 0, c.labs.reduce((n, l) => n + score(l.key), 0) / 300);
};

// Breadcrumb, as on the live site: the course, then the lab.
export function crumbsFor(pathname) {
  const [, kind, id, , n] = pathname.split('/');
  if (kind === 'labs' && id) return { crumb: getLab(id).title };
  if (kind !== 'courses' || !id) return null;
  const c = getCourse(id), lab = c.labs[n - 1];
  return lab ? { parent: { label: c.title, to: `/courses/${id}` }, crumb: lab.title } : { crumb: c.title };
}
