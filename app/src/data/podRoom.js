// What you see once a pod is open: its people, this week's pairs, its events and chat.
// Every person is invented.
import { SKILLS } from './builder.js';
import { PODS, loadPods, toneOf } from './pods.js';
import { READY, ROADMAPS, report } from './roadmaps.js';

export const findPod = (id, s = loadPods()) => [...s.created, ...PODS].find(p => p.id === id);
export const inPod = (p, s) => !!p.own || s.joined.includes(p.id);

const FIRST = { A: 'Ana', B: 'Bea', C: 'Cam', D: 'Dani', E: 'Eli', F: 'Femi', G: 'Gia', H: 'Hugo', I: 'Iris', J: 'Jo', K: 'Kai', L: 'Leo', M: 'Maya', N: 'Nia', O: 'Omar', P: 'Pia', R: 'Ravi', S: 'Sol', T: 'Tess', V: 'Vic', Y: 'Yara', Z: 'Zoe' };
// How far each member is from the pod's average. Each row adds up to about 0.
const SPREAD = { 2: [8, -8], 3: [14, -4, -10], 4: [19, -6, 0, -14], 5: [16, -9, 4, -14, 3] };
const STAGES = ['Resume', 'Applications', 'Interviews']; // for a pod that's for any role
const label = id => SKILLS.find(s => s.id === id)?.label;

// The group's roadmap. A pod you created follows your own, if you have one.
const stepsOf = p => (p.skills.length ? p.skills.map(label)
  : p.own && ROADMAPS.mine ? ROADMAPS.mine.skills.slice(0, 5).map(x => x.name) : STAGES);

// Each step, who is on it now, and how many are past it.
export function groupRoadmap(p, people) {
  const steps = stepsOf(p);
  const has = name => ROADMAPS.mine?.skills.some(x => x.name === name && x.level >= READY);
  return steps.map((name, i) => {
    const here = people.filter(m => m.on === name);
    const past = people.filter(m => (m.you ? has(name) : steps.indexOf(m.on) > i)).length;
    return { name, here, past, state: here.length ? 'now' : past ? 'done' : 'next' };
  });
}

// progress: % of their roadmap. on: the skill they are working on.
export function members(p, s) {
  const steps = stepsOf(p);
  const others = p.members.map((initials, i) => {
    const progress = p.average + SPREAD[p.members.length][i];
    return { initials, tone: toneOf(p.members, i), first: FIRST[initials[0]], name: `${FIRST[initials[0]]} ${initials[1]}.`, progress, on: steps[Math.min(steps.length - 1, Math.floor(progress / 100 * steps.length))] };
  });
  if (!inPod(p, s)) return others;
  const r = ROADMAPS.mine;
  const you = { you: true, initials: 'You', first: 'You', name: 'You', progress: r ? report(r).percent : null, on: r?.skills.find(x => x.level < READY)?.name };
  return [you, ...others];
}

// The skill most of them are on, and how many.
export function together(people) {
  const n = {};
  people.forEach(m => { if (m.on) n[m.on] = (n[m.on] || 0) + 1; });
  const [on, count] = Object.entries(n).sort((a, b) => b[1] - a[1])[0] || [];
  return { on, count: count || 0 };
}

// This week's pairs. Everyone but the first person moves one seat a week, so over the
// weeks each person meets everyone else. An odd one out observes.
export function pairs(people, week = Math.floor(Date.now() / 6048e5)) {
  const seats = people.length % 2 ? [...people, null] : [...people];
  const rest = seats.slice(1), k = rest.length ? week % rest.length : 0;
  const ring = [seats[0], ...rest.slice(k), ...rest.slice(0, k)];
  const all = ring.slice(0, ring.length / 2).map((a, i) => [a, ring[ring.length - 1 - i]]);
  return { pairs: all.filter(x => x[0] && x[1]), observer: all.find(x => !x[0] || !x[1])?.find(Boolean) };
}

export const prompts = p => [
  ...p.skills.slice(0, 3).map(id => `Tell me about your experience with ${/^([A-Z]{2}|Python|Kubernetes|Terraform|Gen)/.test(label(id)) ? label(id) : label(id).replace(/^./, c => c.toLowerCase())}. What would you do differently now?`),
  'Walk me through a project you’re proud of. What was your part in it?',
  `Why do you want ${p.role ? `to work as ${/^[aeiou]/i.test(p.role) ? 'an' : 'a'} ${p.role.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase())}` : 'this job'}?`,
];

// Messages, events and reminders, kept in this browser.
const KEY = 'gs-pod-rooms';
const all = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
export const loadRoom = id => ({ messages: [], events: [], remind: true, ...all()[id] });
export function saveRoom(id, room) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...all(), [id]: room })); } catch { /* kept until reload */ }
}
