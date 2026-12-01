// Launchpad prototype state.
//
// The one store for the whole prototype:
//
//   localStorage  "roadmap.items"    the learner's saved roadmaps
//   localStorage  "roadmap.signedIn" mock sign-in flag
//   sessionStorage "skills-flow-v1"  in-flight roadmap answers
//   localStorage  "launchpad.v1"     mentors, pods, bookings, help requests
//   localStorage  "labs.v1"          lab progress and Interview Lens answers, per lab
//
// One rule drives the shape here: there is a single world, and Learner and
// Mentor are two views onto it. A session booked as a learner appears on the
// mentor's dashboard because both read the same `bookings` array.

import { useSyncExternalStore } from 'react';
import { PATH_LIBRARY, SEED_EVENTS, SEED_MESSAGES, SEED_PODS } from '../data/catalog.js';
import { MENTORS } from '../data/mentors.js';

const RM_KEY = 'roadmap.items';
const SIGN_KEY = 'roadmap.signedIn';
const FLOW_KEY = 'skills-flow-v1';
const LP_KEY = 'launchpad.v1';
const LABS_KEY = 'labs.v1';

let storageOk = true;
const mem = {};

function rd(key, area) {
  try {
    return (area || localStorage).getItem(key);
  } catch {
    storageOk = false;
    return key in mem ? mem[key] : null;
  }
}
function wr(key, value, area) {
  try {
    (area || localStorage).setItem(key, value);
  } catch {
    storageOk = false;
    mem[key] = value;
  }
}
function parse(raw, fallback) {
  if (raw == null) return fallback;
  try {
    const v = JSON.parse(raw);
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

export const isStorageOk = () => storageOk;

// ------------------------------------------------------------------ defaults
const LP_DEFAULTS = {
  role: 'learner', // 'learner' | 'mentor'
  activePathId: 'pm',
  myPaths: ['pm'],
  customPaths: [],
  bookings: [], // shared by both views
  shareContext: true,
  feedback: [],
  focusSkills: [],
  helpRequest: null, // sent from the Interview Lens
  learnerZone: 'ET',
  learnerAvailability: [
    { day: 'Tue', from: 17, to: 20 },
    { day: 'Thu', from: 17, to: 21 },
    { day: 'Sat', from: 10, to: 13 },
  ],
  mentorZone: 'ET',
  mentorAvailability: [
    { day: 'Tue', from: 17, to: 19 },
    { day: 'Thu', from: 18, to: 20 },
  ],
  mentorPaused: false,
  myPodIds: ['pm-12'],
  pods: [],
  podMessages: {},
  podEvents: {},
  podSettings: { reminders: true, visibility: 'Pod members only' },
  drafts: {},
};

export function getLP() {
  return { ...LP_DEFAULTS, ...parse(rd(LP_KEY), {}) };
}
function setLP(patch) {
  const next = { ...getLP(), ...patch };
  wr(LP_KEY, JSON.stringify(next));
  emit();
  return next;
}

// -------------------------------------------------------------------- paths
export const ALL_PATHS = PATH_LIBRARY;
export const allPathsFor = lp => [...PATH_LIBRARY, ...(lp.customPaths || [])];
const pathById = (lp, id) => allPathsFor(lp).find(p => p.id === id) || PATH_LIBRARY[0];

export function getPaths() {
  const lp = getLP();
  return lp.myPaths.map(id => pathById(lp, id)).filter(Boolean);
}

export const setActivePath = id => setLP({ activePathId: id, focusSkills: [], pathPickedAt: new Date().toISOString() });

export function addPath(id) {
  const lp = getLP();
  if (lp.myPaths.includes(id)) return setActivePath(id);
  return setLP({ myPaths: [...lp.myPaths, id], activePathId: id, focusSkills: [], pathPickedAt: new Date().toISOString() });
}

export function removePath(id) {
  const lp = getLP();
  const myPaths = lp.myPaths.filter(p => p !== id);
  if (!myPaths.length) return;
  setLP({
    myPaths,
    customPaths: (lp.customPaths || []).filter(p => p.id !== id),
    activePathId: lp.activePathId === id ? myPaths[0] : lp.activePathId,
  });
}

export function createCustomPath({ title, skills }) {
  const lp = getLP();
  const id = 'custom-' + Date.now().toString(36);
  const path = {
    id,
    title,
    custom: true,
    roadmap: `${title} (your path)`,
    course: 'Pick your first course from the catalog',
    currentModule: skills[0] || 'Getting started',
    badges: [],
    skills,
    done: [],
  };
  setLP({
    customPaths: [...(lp.customPaths || []), path],
    myPaths: [...lp.myPaths, id],
    activePathId: id,
    focusSkills: [],
    pathPickedAt: new Date().toISOString(),
  });
  return path;
}

// ----------------------------------------------------------------- roadmap
function roadmapFromPath(path) {
  const done = new Set(path.done || []);
  return {
    id: 'path-' + path.id,
    goalId: path.id,
    pathId: path.id,
    title: path.title,
    custom: !!path.custom,
    isDemo: true,
    roadmapName: path.roadmap,
    currentCourse: path.course,
    currentModule: path.currentModule,
    badges: [...(path.badges || [])],
    gaps: (path.skills || []).map(skill => ({
      skill,
      demand: done.has(skill) ? 'Covered' : 'High',
      status: done.has(skill) ? 'Done' : skill === path.currentModule ? 'In progress' : 'Not started',
      source: 'Role listings',
    })),
    updatedAt: new Date().toISOString(),
  };
}

function withFocus(roadmap) {
  const focus = getLP().focusSkills || [];
  if (!focus.length) return roadmap;
  const gaps = [...(roadmap.gaps || [])];
  for (const f of focus) {
    const i = gaps.findIndex(g => g.skill.toLowerCase() === f.skill.toLowerCase());
    if (i >= 0) gaps[i] = { ...gaps[i], status: 'In progress', source: f.source, fromMentor: true };
    else gaps.push({ skill: f.skill, demand: 'Flagged', status: 'In progress', source: f.source, fromMentor: true });
  }
  return { ...roadmap, gaps, focusSkills: focus };
}

export function progressOf(roadmap) {
  // Mentor-flagged focus areas are guidance, not curriculum: they show on the
  // roadmap but do not enlarge the denominator, so taking a mentor's advice
  // never makes a completion percentage go down.
  const gaps = (roadmap?.gaps || []).filter(g => !g.fromMentor);
  if (!gaps.length) return 0;
  return Math.round((gaps.filter(g => g.status === 'Done').length / gaps.length) * 100);
}

// The roadmap the learner built in the goals flow (Playgrounds/roadmap.html), newest
// first. Picking a path inside Launchpad afterwards takes over from it.
function journeyRoadmap(lp, list) {
  const r = (Array.isArray(list) ? list : [])
    .filter(x => x.flowAt)
    .sort((a, b) => b.flowAt.localeCompare(a.flowAt))[0];
  return r && !(lp.pathPickedAt > r.flowAt) ? r : null;
}

// Sample mentors and pods only exist for pm, swe, data and ux. Other paths borrow the
// closest one until pod 3 adds their own.
const NEAREST_GOAL = { cloud: 'swe', sec: 'swe', devops: 'swe', ml: 'data', ba: 'data' };

export function getRoadmap() {
  const lp = getLP();
  const journey = journeyRoadmap(lp, parse(rd(RM_KEY), null));
  if (journey) {
    const open = (journey.gaps || []).filter(g => g.status !== 'Done' && g.source !== 'Mentor feedback');
    const base = roadmapFromPath(pathById(lp, journey.pathId));
    // The module the learner chose to start, while it is still open, otherwise the first open one.
    const started = open.find(g => g.skill === journey.startedModule);
    const currentModule = (started || open[0])?.skill || journey.currentModule || base.currentModule;
    return withFocus({
      ...base,
      ...journey,
      isDemo: false,
      fromFlow: true,
      roadmapName: `${journey.title} roadmap`,
      currentModule,
      currentCourse: currentModule,
      badges: journey.badges || [],
      goalId: NEAREST_GOAL[journey.pathId] || journey.pathId,
    });
  }
  if (lp.pathPickedAt) return withFocus(roadmapFromPath(pathById(lp, lp.activePathId)));
  const base = roadmapFromPath(pathById(lp, lp.activePathId));
  const list = parse(rd(RM_KEY), null);
  if (Array.isArray(list) && list.length) {
    const r = list[0];
    return withFocus({
      ...base,
      ...r,
      isDemo: false,
      badges: r.badges || base.badges,
      currentModule:
        r.currentModule || (r.gaps || []).find(g => g.status === 'In progress')?.skill || base.currentModule,
      currentCourse: r.currentCourse || base.currentCourse,
      title: r.title || (r.roles && r.roles[0]) || base.title,
      pathId: base.pathId,
      goalId: base.goalId,
    });
  }
  return withFocus(base);
}

// Answers given so far in the roadmap flow (goals, documents, strengths, roadmap).
const FLOW_DEFAULTS = { docs: {}, role: 'Cloud Engineer', timeline: '1 month', hours: '', readyDate: '', customHours: '', jd: null };
export const getFlow = () => ({ ...FLOW_DEFAULTS, ...parse(rd(FLOW_KEY, sessionStorage), {}) });
export function setFlow(patch) {
  wr(FLOW_KEY, JSON.stringify({ ...getFlow(), ...patch }), sessionStorage);
  emit();
}

// Saved roadmaps, shared by the roadmap pages and Launchpad.
export const getSavedRoadmaps = () => {
  const list = parse(rd(RM_KEY), []);
  return Array.isArray(list) ? list : [];
};
export function upsertRoadmap(item) {
  const list = getSavedRoadmaps();
  const i = list.findIndex(r => r.id === item.id);
  wr(RM_KEY, JSON.stringify(i >= 0 ? list.map((r, n) => (n === i ? item : r)) : [item, ...list]));
  emit();
}

// -------------------------------------------------------------------- labs
const LAB_DEFAULTS = {
  panel: 'collapsed', expanded: null, revealed: [], checked: [], completed: false, endsAt: null, status: 'to-learn',
};
const allLabs = () => parse(rd(LABS_KEY), {});
export const getLabState = id => ({ ...LAB_DEFAULTS, ...allLabs()[id] });
export function saveLab(id, patch) {
  wr(LABS_KEY, JSON.stringify({ ...allLabs(), [id]: { ...getLabState(id), ...patch } }));
  emit();
}

// A gap as the lab outcome leaves it: 'interview-ready' | 'needs-help' | 'to-learn'.
// touched keeps a finished one listed as a module in Launchpad.
export function withLabStatus(gap, status) {
  if (status === 'interview-ready') return { ...gap, status: 'Done', touched: true, fromLab: true };
  if (status === 'needs-help') return { ...gap, status: 'Partial', touched: true, fromLab: true };
  return gap.fromLab ? { ...gap, status: 'To learn', touched: false, fromLab: false } : gap;
}
export function setLabStatus(lab, status, patch) {
  const list = getSavedRoadmaps().map(r => (r.flowAt && lab.roadmapRoles.includes(r.roleKey)
    ? { ...r, gaps: r.gaps.map(g => (g.skill === lab.skill ? withLabStatus(g, status) : g)), updatedAt: new Date().toISOString() }
    : r));
  wr(RM_KEY, JSON.stringify(list));
  saveLab(lab.id, { ...patch, status });
}
export const sendHelpRequest = request => setLP({ helpRequest: { ...request, createdAt: new Date().toISOString() } });
export const clearHelpRequest = () => setLP({ helpRequest: null });

// Puts the job description and lab demo back to the start.
export function resetLens(labs) {
  for (const lab of labs) setLabStatus(lab, 'to-learn');
  wr(RM_KEY, JSON.stringify(getSavedRoadmaps().map(r => (r.flowAt
    ? { ...r, startedModule: undefined, gaps: r.gaps.map(g => (g.touched ? { ...g, status: 'To learn', touched: false } : g)) } : r))));
  wr(LABS_KEY, '{}');
  setFlow({ jd: null });
  clearHelpRequest();
}
// Lessons ticked off on a course page, by module.
export const getLessons = skill => getLabState('course:' + skill).lessons || [];
export const setLessons = (skill, lessons) => saveLab('course:' + skill, { lessons });
// For modules without a lab, which have no Lens to finish them.
export function setModuleDone(roadmapId, skill, done) {
  const r = getSavedRoadmaps().find(x => x.id === roadmapId);
  if (r) upsertRoadmap({ ...r, gaps: r.gaps.map(g => (g.skill === skill ? { ...g, status: done ? 'Done' : 'To learn', touched: done } : g)) });
}
export function startModule(roadmapId, skill) {
  const r = getSavedRoadmaps().find(x => x.id === roadmapId);
  if (r) upsertRoadmap({ ...r, startedModule: skill });
}

export const isSignedIn = () => rd(SIGN_KEY) !== 'false'; // mock: signed in unless set to false

// ------------------------------------------------------------------- role
export const setRole = role => setLP({ role });
export const setShareContext = v => setLP({ shareContext: !!v });

// In the demo you view the mentor side as whichever mentor was booked most
// recently, so a session booked as a learner is waiting when you flip the
// toggle. With nothing booked, you are the first mentor in the list.
export function activeMentor(lp = getLP()) {
  const last = lp.bookings[0];
  return MENTORS.find(m => m.id === last?.mentorId) || MENTORS[0];
}

// --------------------------------------------------------------- bookings
function makeMeetCode() {
  const a = 'abcdefghijkmnopqrstuvwxyz';
  const pick = n => Array.from({ length: n }, () => a[Math.floor(Math.random() * a.length)]).join('');
  return `${pick(3)}-${pick(4)}-${pick(3)}`;
}

export function addBooking(booking) {
  const lp = getLP();
  const item = {
    id: 'bk-' + Date.now().toString(36),
    createdAt: new Date().toISOString(),
    status: 'confirmed',
    meetCode: makeMeetCode(),
    ...booking,
  };
  setLP({ bookings: [item, ...lp.bookings] });
  return item;
}

export const cancelBooking = id => setLP({ bookings: getLP().bookings.filter(b => b.id !== id) });

// -------------------------------------------------------------- feedback
export function sendFeedback(fb) {
  const lp = getLP();
  const item = { id: 'fb-' + Date.now().toString(36), sentAt: new Date().toISOString(), ...fb };
  setLP({ feedback: [item, ...lp.feedback] });

  const flagged = fb.skills || [];
  if (flagged.length) {
    const existing = getLP().focusSkills || [];
    const names = new Set(existing.map(f => f.skill.toLowerCase()));
    const added = flagged
      .filter(skill => !names.has(skill.toLowerCase()))
      .map(skill => ({ skill, source: 'Mentor feedback', addedAt: new Date().toISOString() }));
    if (added.length) setLP({ focusSkills: [...existing, ...added] });

    const list = parse(rd(RM_KEY), null);
    if (Array.isArray(list) && list.length) {
      const target = journeyRoadmap(getLP(), list) || list[0];
      const r = { ...target };
      const gaps = [...(r.gaps || [])];
      for (const skill of flagged) {
        const i = gaps.findIndex(g => g.skill.toLowerCase() === skill.toLowerCase());
        if (i >= 0) gaps[i] = { ...gaps[i], status: 'Partial', source: 'Mentor feedback' };
        else gaps.push({ skill, demand: 'Flagged', status: 'Partial', source: 'Mentor feedback', fromMentor: true });
      }
      r.gaps = gaps;
      r.updatedAt = new Date().toISOString();
      wr(RM_KEY, JSON.stringify(list.map(x => (x === target ? r : x))));
    }
  }
  emit();
  return item;
}

export const saveDraft = (menteeId, draft) =>
  setLP({ drafts: { ...getLP().drafts, [menteeId]: { ...draft, savedAt: new Date().toISOString() } } });

// ----------------------------------------------------------- availability
export const setLearnerZone = z => setLP({ learnerZone: z });
export const setLearnerAvailability = w => setLP({ learnerAvailability: w });
export const setMentorZone = z => setLP({ mentorZone: z });
export const setMentorAvailability = w => setLP({ mentorAvailability: w });
export const setMentorPaused = v => setLP({ mentorPaused: !!v });

// ------------------------------------------------------------------ pods
export const allPods = (lp = getLP()) => [...SEED_PODS, ...(lp.pods || [])];
// The sample pod the prototype starts in is for product managers, so it is left out
// when the learner arrives from the goals flow with a different role.
export const getMyPods = (lp = getLP()) => {
  const r = getRoadmap();
  return allPods(lp).filter(
    p => lp.myPodIds.includes(p.id) && !(p.mine && r.fromFlow && p.pathId !== r.goalId)
  );
};

export function joinPod(id) {
  const lp = getLP();
  if (lp.myPodIds.includes(id)) return;
  setLP({ myPodIds: [...lp.myPodIds, id] });
}

export function leavePod(id) {
  const lp = getLP();
  setLP({
    myPodIds: lp.myPodIds.filter(p => p !== id),
    pods: (lp.pods || []).filter(p => p.id !== id),
  });
}

export function createPod({ name, pathId, weeklySlot, zone }) {
  const lp = getLP();
  const id = 'pod-' + Date.now().toString(36);
  const pod = {
    id, name, pathId, weeklySlot, zone, createdByMe: true, streakWeeks: 0,
    members: [{ name: 'Alex R. (you)', initials: 'AR', index: 0, progress: 60, module: 'Module 4', you: true }],
  };
  setLP({ pods: [...(lp.pods || []), pod], myPodIds: [...lp.myPodIds, id] });
  return pod;
}

export const getMessages = (podId, lp = getLP()) => lp.podMessages[podId] || SEED_MESSAGES[podId] || [];

export function postMessage(podId, text) {
  const lp = getLP();
  const list = getMessages(podId, lp);
  const msg = {
    id: 'msg-' + Date.now().toString(36),
    who: 'Alex R. (you)', initials: 'AR', index: 0, text, at: 'just now', mine: true,
  };
  setLP({ podMessages: { ...lp.podMessages, [podId]: [...list, msg] } });
  return msg;
}

export const getEvents = (podId, lp = getLP()) => lp.podEvents[podId] || SEED_EVENTS[podId] || [];

export function proposeEvent(podId, event) {
  const lp = getLP();
  const list = getEvents(podId, lp);
  const item = { id: 'ev-' + Date.now().toString(36), going: ['Alex R. (you)'], proposed: true, ...event };
  setLP({ podEvents: { ...lp.podEvents, [podId]: [...list, item] } });
  return item;
}

export function toggleGoing(podId, eventId) {
  const lp = getLP();
  const me = 'Alex R. (you)';
  const list = getEvents(podId, lp).map(e =>
    e.id !== eventId
      ? e
      : { ...e, going: e.going.includes(me) ? e.going.filter(g => g !== me) : [...e.going, me] }
  );
  setLP({ podEvents: { ...lp.podEvents, [podId]: list } });
}

export const setPodSettings = patch => setLP({ podSettings: { ...getLP().podSettings, ...patch } });

export function resetPrototype() {
  try {
    localStorage.removeItem(LP_KEY);
  } catch {
    delete mem[LP_KEY];
  }
  emit();
}

// ------------------------------------------------------------------ toast
const toastListeners = new Set();
let toastSeq = 0;
export function toast(message) {
  const item = { id: ++toastSeq, message };
  toastListeners.forEach(fn => fn(item));
  return item;
}
export function onToast(fn) {
  toastListeners.add(fn);
  return () => toastListeners.delete(fn);
}

// -------------------------------------------------------------- subscribe
const listeners = new Set();
function emit() {
  listeners.forEach(fn => fn());
}
function subscribe(fn) {
  listeners.add(fn);
  const onStorage = () => {
    markDirty();
    fn();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', onStorage);
  };
}

let snap = null;
let snapDirty = true;
const markDirty = () => {
  snapDirty = true;
};
listeners.add(markDirty);

function getSnapshot() {
  if (snapDirty || snap === null) {
    const lp = getLP();
    snap = {
      ...lp,
      roadmap: getRoadmap(),
      paths: getPaths(),
      myPods: getMyPods(lp),
      allPods: allPods(lp),
      mentor: activeMentor(lp),
      flow: getFlow(),
      labs: allLabs(),
      signedIn: isSignedIn(),
      storageOk,
    };
    snapDirty = false;
  }
  return snap;
}

export function useStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
