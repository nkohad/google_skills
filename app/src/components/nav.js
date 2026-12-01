// Where everything lives. Pages still to be moved over open an in-app note (/soon/...).
export const NAV = [
  { id: 'home', label: 'Home', icon: 'home', to: '/' },
  { id: 'catalog', label: 'Catalog', icon: 'book_2', to: '/soon/catalog' },
  { id: 'paths', label: 'Paths', icon: 'conversion_path', to: '/soon/paths' },
  { id: 'students', label: 'For Students', icon: 'school', to: '/soon/students' },
  { id: 'collections', label: 'Collections', icon: 'category', children: [
    { id: 'ai-boost-bites', label: 'AI Boost Bites', to: '/soon/ai-boost-bites' },
    { id: 'cloud', label: 'Cloud', to: '/soon/cloud' },
    { id: 'deepmind', label: 'DeepMind' },
  ] },
  { id: 'credentials', label: 'Credentials', icon: 'license', children: [
    { id: 'certificate', label: 'Certificate', to: '/soon/certificate' },
    { id: 'skill-badge', label: 'Skill badge', to: '/soon/skill-badge' },
    { id: 'certification', label: 'Certification', to: '/soon/certification' },
  ] },
  { id: 'roadmaps', label: 'Roadmaps', icon: 'route', to: '/soon/roadmaps' },
  { id: 'launchpad', label: 'Launchpad', icon: 'rocket_launch', children: [
    { id: 'lp-home', label: 'Overview', to: '/launchpad' },
    { id: 'lp-mentors', label: 'Mentors', to: '/mentors' },
    { id: 'lp-pods', label: 'Pods', to: '/pods' },
    { id: 'lp-course', label: 'My course', to: '/course' },
  ] },
  { id: 'subscriptions', label: 'Subscriptions', icon: 'subscriptions' },
  { id: 'organizations', label: 'Organizations', icon: 'corporate_fare', to: '/soon/organizations' },
];

const FLOW_PAGES = ['goals', 'documents', 'strengths', 'roadmap'];

// What the shell should show for a URL: active nav item, breadcrumb, console banner.
export function pageInfo(pathname) {
  const [first = '', second] = pathname.split('/').filter(Boolean);
  if (!first) return { id: 'home', console: true };
  if (first === 'soon') return { id: second };
  if (FLOW_PAGES.includes(first)) return { id: 'roadmaps', crumb: 'Your roadmap' };
  if (first === 'lab') return { id: 'roadmaps' }; // the lab page draws its own breadcrumb
  if (first === 'course') return { id: 'lp-course' }; // draws its own breadcrumb
  const lp = { launchpad: 'lp-home', mentors: 'lp-mentors', booked: 'lp-mentors', pods: 'lp-pods', pod: 'lp-pods', course: 'lp-course', mentor: 'lp-mentor' }[first];
  return { id: lp, launchpad: true };
}

export const navLabel = id => NAV.flatMap(n => [n, ...(n.children || [])]).find(n => n.id === id)?.label;

export const LANGS = ['العربية', 'Deutsch', 'English', 'español (Latinoamérica)', 'français', 'français (Canada)', 'עברית',
  'bahasa Indonesia', 'italiano', '日本語', '한국어', 'polski', 'português (Brasil)', 'português (Portugal)',
  'русский', 'Türkçe', 'українська', '简体中文', '繁體中文'];
