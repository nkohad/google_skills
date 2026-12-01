import { builtRoadmaps } from '../data/buildRoadmap.js'; // also adds them to ROADMAPS
import { findPod } from '../data/podRoom.js';
import { crumbsFor } from '../data/courses.js';
import { MENTORS } from '../data/launchpad.js';
import { ROADMAPS } from '../data/roadmaps.js';

// The side nav. An item with no `to` is not built yet: it shows but goes nowhere.
// When a page is built, give its item a `to` and add the route in App.jsx.
export const NAV = [
  { id: 'home', label: 'Home', icon: 'home', to: '/' },
  { id: 'catalog', label: 'Catalog', icon: 'book_2' },
  { id: 'paths', label: 'Paths', icon: 'conversion_path' },
  { id: 'collections', label: 'Collections', icon: 'category', children: [
    { id: 'ai-boost-bites', label: 'AI Boost Bites' },
    { id: 'cloud', label: 'Cloud' },
    { id: 'deepmind', label: 'DeepMind' },
  ] },
  { id: 'credentials', label: 'Credentials', icon: 'license', children: [
    { id: 'certificate', label: 'Certificate' },
    { id: 'skill-badge', label: 'Skill badge' },
    { id: 'certification', label: 'Certification' },
  ] },
  { id: 'roadmap', label: 'Roadmap', icon: 'roadmap-logo', to: '/roadmaps/mine' },
  { id: 'launchpad', label: 'Launchpad', icon: 'rocket_launch', children: [
    { id: 'launchpad-overview', label: 'Overview', to: '/launchpad' },
    { id: 'mentors', label: 'Mentors', to: '/launchpad/mentors' },
    { id: 'pods', label: 'Pods', to: '/launchpad/pods' },
  ] },
  { id: 'subscriptions', label: 'Subscriptions', icon: 'subscriptions' },
  { id: 'organizations', label: 'Organizations', icon: 'corporate_fare' },
];

// What the shell shows for a URL: active nav item, breadcrumb (crumb), console banner.
const PAGES = {
  '/': { id: 'home', console: true },
  '/launchpad': { id: 'launchpad-overview', crumb: 'Launchpad', console: true },
  '/launchpad/mentors': { id: 'mentors', parent: { label: 'Launchpad', to: '/launchpad' }, crumb: 'Mentors', console: true },
  '/launchpad/pods': { id: 'pods', parent: { label: 'Launchpad', to: '/launchpad' }, crumb: 'Pods', console: true },
  // like every tab on the live site, the breadcrumb is the tab's name
  ...Object.fromEntries(['new', 'mine'].map(id => [`/roadmaps/${id}`, { id: 'roadmap', crumb: 'Roadmap', console: true }])),
  // one roadmap: Roadmap, then its title (parent is the link before the current page)
  ...Object.fromEntries(Object.entries(ROADMAPS).map(([id, r]) => [`/roadmaps/${id}`, { id: 'roadmap', parent: { label: 'Roadmap', to: '/roadmaps/mine' }, crumb: r.title, console: true }])),
};
const courseInfo = pathname => { const c = crumbsFor(pathname); return c ? { ...c, console: true } : {}; };
// Your own roadmap: Roadmap, then the role. The company is in the page's details.
export const pageInfo = pathname => {
  const pod = findPod(pathname.match(/^\/launchpad\/pods\/([^/]+)$/)?.[1]);
  if (pod) return { id: 'pods', parent: { label: 'Pods', to: '/launchpad/pods' }, crumb: pod.name, console: true };
  // a mentor, their booking page, or a session you booked
  const [, at, sub] = pathname.match(/^\/launchpad\/mentors\/([^/]+)(?:\/([^/]+))?$/) || [];
  if (at) {
    const m = MENTORS.find(x => x.id === at);
    const parent = m && sub ? { label: m.name, to: `/launchpad/mentors/${m.id}` } : { label: 'Mentors', to: '/launchpad/mentors' };
    return { id: 'mentors', parent, crumb: at === 'sessions' ? 'Your session' : sub ? 'Book a session' : m?.name, console: true };
  }
  const id = pathname.match(/^\/roadmaps\/([^/]+)(?:\/evaluation)?$/)?.[1];
  const r = id === 'mine' ? ROADMAPS.mine : builtRoadmaps().find(x => x.id === id);
  return r
    ? { id: 'roadmap', parent: { label: 'Roadmap', to: '/roadmaps/mine' }, crumb: r.role, console: true }
    : PAGES[pathname] || courseInfo(pathname);
};

export const LANGS = ['العربية', 'Deutsch', 'English', 'español (Latinoamérica)', 'français', 'français (Canada)', 'עברית',
  'bahasa Indonesia', 'italiano', '日本語', '한국어', 'polski', 'português (Brasil)', 'português (Portugal)',
  'русский', 'Türkçe', 'українська', '简体中文', '繁體中文'];
