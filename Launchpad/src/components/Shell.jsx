// The Google Skills app shell: top bar, side rail, footer.
// Mirrors Playgrounds/shared/shell.js (same nav items, same active-item
// behaviour) so moving between the HTML playgrounds and this app feels
// like one site. The role switcher is the one addition, and it is marked
// as a prototype control rather than dressed up as a real feature.
//
// Below the md breakpoint the rail becomes a drawer behind the menu button,
// because the live site does the same and because a hidden rail with no
// drawer leaves a phone with no navigation at all.

import { useEffect, useState } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { Icon, IconButton, Avatar } from './ui.jsx';
import Toaster from './Toast.jsx';
import { useStore, setRole } from '../state/store.js';

// Nav. In-app destinations always work. The plain-HTML playgrounds only exist
// when this app is built inside nkohad/google_skills next to them, so they are
// opt-in via VITE_WITH_PLAYGROUNDS and left out otherwise rather than shipped
// as links that 404.
const WITH_PLAYGROUNDS = import.meta.env.VITE_WITH_PLAYGROUNDS === '1';
const HTML = p => `../../Playgrounds/${p}`;

// Launchpad is the nav item; everything else is a subsection of it, the way
// other areas of Skills are curated. The mentor side is deliberately not a nav
// item: it is a demo POV switch, and lives in the top-bar pill only.
const LAUNCHPAD = { id: 'launchpad', label: 'Launchpad', icon: 'rocket_launch', to: '/' };
const SUB_NAV = [
  { id: 'mentors', label: 'Mentors', icon: 'person_search', to: '/mentors' },
  { id: 'pods', label: 'Pods', icon: 'group', to: '/pods' },
  { id: 'course', label: 'My course', icon: 'play_circle', to: '/course' },
];

const PLAYGROUND_NAV = [
  { id: 'home', label: 'Home', icon: 'home', href: HTML('homepage.html') },
  { id: 'catalog', label: 'Catalog', icon: 'book_2', href: HTML('catalog.html') },
  { id: 'students', label: 'For Students', icon: 'school', href: HTML('students.html') },
  { id: 'roadmaps', label: 'Roadmaps', icon: 'route', href: HTML('roadmaps.html') },
];

function RoleSwitcher() {
  const { role } = useStore();
  const navigate = useNavigate();
  const go = r => {
    setRole(r);
    navigate(r === 'mentor' ? '/mentor' : '/');
  };
  return (
    <div
      className="flex flex-none items-center gap-1 rounded-full bg-surface-c p-1"
      role="group"
      aria-label="Prototype: switch role"
    >
      <span className="hidden label-small pl-2 pr-1 text-on-surface-variant lg:inline">Viewing as</span>
      {['learner', 'mentor'].map(r => (
        <button
          key={r}
          type="button"
          onClick={() => go(r)}
          aria-pressed={role === r}
          className={`cursor-pointer rounded-full px-2.5 py-1.5 label-medium capitalize transition-colors sm:px-3 ${
            role === r ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-high'
          }`}
        >
          {r}
        </button>
      ))}
    </div>
  );
}

function NavItems({ drawer = false, onNavigate }) {
  const { pathname } = useLocation();
  const inLaunchpad = true; // every route in this app is under Launchpad

  const subActive = item => {
    if (item.to === '/mentors') return pathname.startsWith('/mentors') || pathname.startsWith('/booked');
    if (item.to === '/pods') return pathname.startsWith('/pods') || pathname.startsWith('/pod');
    return pathname.startsWith(item.to);
  };

  const row = (item, { active, sub }) => {
    const inner = (
      <>
        <span
          className={`relative grid flex-none place-items-center rounded-full transition-colors ${
            sub ? 'h-7 w-11' : 'h-8 w-14'
          } ${active ? 'bg-[var(--color-primary-container)]' : 'group-hover:bg-surface-c'}`}
        >
          <Icon
            name={item.icon}
            size={sub ? 19 : 22}
            filled={active}
            className={active ? 'text-[var(--color-on-primary-container)]' : 'text-on-surface-variant'}
          />
        </span>
        <span
          className={`leading-tight ${sub ? 'label-small' : 'label-small'} ${
            drawer ? 'text-left' : 'px-1 text-center'
          } ${active ? 'font-medium text-on-surface' : 'text-on-surface-variant'}`}
        >
          {item.label}
        </span>
      </>
    );
    const cls = drawer
      ? `group flex w-full items-center gap-3 rounded-full py-2 no-underline hover:bg-surface-low ${sub ? 'pl-5 pr-2' : 'px-2'}`
      : 'group flex w-full flex-col items-center gap-1 py-1.5 no-underline';

    return item.href ? (
      <a key={item.id} href={item.href} className={cls} onClick={onNavigate}>
        {inner}
      </a>
    ) : (
      <NavLink key={item.id} to={item.to} end={item.to === '/'} className={cls} onClick={onNavigate}>
        {inner}
      </NavLink>
    );
  };

  return (
    <>
      {row(LAUNCHPAD, { active: pathname === '/', sub: false })}

      {/* subsections, visually tied to the parent */}
      <div
        className={`relative flex w-full flex-col ${drawer ? 'gap-0.5 pl-3' : 'gap-0.5'}`}
      >
        <span
          aria-hidden="true"
          className={`absolute top-1 bottom-1 w-px bg-surface-highest ${drawer ? 'left-6' : 'left-3'}`}
        />
        {SUB_NAV.map(item => row(item, { active: subActive(item), sub: true }))}
      </div>

      {WITH_PLAYGROUNDS && (
        <>
          <span className="my-1 h-px w-10 bg-surface-highest" aria-hidden="true" />
          {PLAYGROUND_NAV.map(item => row(item, { active: false, sub: false }))}
        </>
      )}
    </>
  );
}

export default function Shell({ children }) {
  const { storageOk } = useStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the drawer on navigation and on Escape.
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = e => e.key === 'Escape' && setDrawerOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  return (
    <div className="flex min-h-screen flex-col bg-surface-low">
      <a className="skip-link" href="#main">
        Jump to content
      </a>

      <header className="sticky top-0 z-50 flex h-16 flex-none items-center gap-2 border-b border-surface-highest bg-surface px-3 sm:gap-4 sm:px-5">
        <IconButton
          name="menu"
          label={drawerOpen ? 'Close main menu' : 'Open main menu'}
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen(v => !v)}
          className="md:pointer-events-none md:opacity-60"
        />
        <Link
          to="/"
          className="title-large whitespace-nowrap font-medium text-on-surface no-underline"
        >
          Google Skills
        </Link>

        <div className="mx-auto hidden min-w-0 max-w-xl flex-1 lg:block">
          <div className="flex h-11 items-center gap-2.5 rounded-full bg-surface-c px-4">
            <label htmlFor="shell-search" className="sr-only">
              Search
            </label>
            <input
              id="shell-search"
              placeholder="What do you want to learn today?"
              className="body-medium min-w-0 flex-1 bg-transparent outline-none placeholder:text-on-surface-variant"
            />
            <Icon name="search" size={20} className="text-on-surface-variant" />
          </div>
        </div>

        <div className="ml-auto flex min-w-0 items-center gap-2 sm:gap-3">
          <RoleSwitcher />
          <span className="hidden items-center gap-1.5 label-large xl:inline-flex">
            <Icon name="star" size={20} filled className="text-[#f9ab00]" />
            230
          </span>
          <Avatar initials="AR" size={32} index={0} className="hidden sm:inline-grid" />
        </div>
      </header>

      <div className="flex flex-1 items-stretch">
        {/* Rail: permanent from md up, drawer below it */}
        <nav
          aria-label="Main"
          className="hidden w-24 flex-none flex-col items-center gap-1 border-r border-surface-highest bg-surface py-3 md:flex"
        >
          <NavItems />
        </nav>

        {drawerOpen && (
          <>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 top-16 z-[190] cursor-default bg-black/32 md:hidden"
            />
            <nav
              aria-label="Main"
              className="fixed left-0 top-16 bottom-0 z-[195] flex w-56 flex-col gap-1 overflow-y-auto border-r border-surface-highest bg-surface p-3 elev-2 md:hidden"
            >
              <NavItems drawer onNavigate={() => setDrawerOpen(false)} />
            </nav>
          </>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          {!storageOk && (
            <p className="m-4 rounded-xl bg-amber-container px-4 py-3 body-small text-[#b06000]">
              This browser is blocking storage, so bookings and feedback will not be remembered
              after you leave the page.
            </p>
          )}
          <main id="main" tabIndex={-1} className="min-w-0 flex-1 px-4 pb-14 pt-6 sm:px-6 lg:px-8">
            {children}
          </main>
          <footer className="border-t border-surface-highest px-6 py-6 body-small text-on-surface-variant lg:px-8">
            Launchpad prototype. Mentors, reviews and sessions on these screens are sample data.
          </footer>
        </div>
      </div>

      <Toaster />
    </div>
  );
}
