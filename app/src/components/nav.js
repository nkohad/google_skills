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
  { id: 'roadmap', label: 'Roadmap', icon: 'roadmap-logo' },
  { id: 'launchpad', label: 'Launchpad', icon: 'rocket_launch' },
  { id: 'subscriptions', label: 'Subscriptions', icon: 'subscriptions' },
  { id: 'organizations', label: 'Organizations', icon: 'corporate_fare' },
];

// What the shell shows for a URL: active nav item, breadcrumb (crumb), console banner.
const PAGES = {
  '/': { id: 'home', console: true },
};
export const pageInfo = pathname => PAGES[pathname] || {};

export const LANGS = ['العربية', 'Deutsch', 'English', 'español (Latinoamérica)', 'français', 'français (Canada)', 'עברית',
  'bahasa Indonesia', 'italiano', '日本語', '한국어', 'polski', 'português (Brasil)', 'português (Portugal)',
  'русский', 'Türkçe', 'українська', '简体中文', '繁體中文'];
