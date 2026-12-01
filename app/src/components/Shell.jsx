// The one shell for the whole prototype: top bar, side nav, page header, footer.
// Launchpad screens render inside .lp, where Tailwind applies and shell.css does not.
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { A, Ms, asset } from './skills.jsx';
import { LANGS, NAV, pageInfo } from './nav.js';
import Toaster from './Toast.jsx';
import { useStore, setRole } from '../state/store.js';

function RoleSwitcher() {
  const { role } = useStore();
  const navigate = useNavigate();
  const go = r => {
    setRole(r);
    navigate(r === 'mentor' ? '/mentor' : '/launchpad');
  };
  return (
    <div className="lp">
      <div className="flex flex-none items-center gap-1 rounded-full bg-surface-c p-1" role="group" aria-label="Prototype: switch role">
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
    </div>
  );
}

function Menu({ id, icon, label, open, setOpen, scroll, children }) {
  return (
    <div className="menu-anchor">
      <button className="icon-btn" aria-label={label} aria-expanded={open === id}
        onClick={e => { e.stopPropagation(); setOpen(open === id ? null : id); }}><Ms>{icon}</Ms></button>
      <div className={`menu${scroll ? ' menu-scroll' : ''}${open === id ? ' open' : ''}`} role="menu" inert={open !== id}>{children}</div>
    </div>
  );
}

function TopBar({ launchpad, expanded, onMenu }) {
  const [open, setOpen] = useState(null);
  useEffect(() => {
    const close = () => setOpen(null);
    const onKey = e => e.key === 'Escape' && close();
    document.addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('click', close); document.removeEventListener('keydown', onKey); };
  }, []);
  return (
    <header className="topbar" id="topbar">
      <button className="icon-btn" id="menu-toggle" aria-label="Menu" aria-controls="rail" onClick={onMenu}><Ms>{expanded ? 'menu_open' : 'menu'}</Ms></button>
      <Link className="logo" to="/" aria-label="Google Skills"><img src={asset('shared/logo.png')} alt="Google Skills" width="128" height="24" /></Link>
      <form className="topbar-search" role="search" onSubmit={e => e.preventDefault()}>
        <input type="search" placeholder="What do you want to learn today?" aria-label="Search" />
        <button className="icon-btn" aria-label="Search"><Ms>search</Ms></button>
      </form>
      <div className="topbar-actions">
        {launchpad ? <RoleSwitcher /> : (
          <>
            <Menu id="help" icon="help_outline" label="Help options" open={open} setOpen={setOpen}>
              {['Help Center', 'Contact Us', 'Report Illegal Content'].map(l => <A key={l} role="menuitem">{l}</A>)}
            </Menu>
            <Menu id="lang" icon="language" label="Language options" open={open} setOpen={setOpen} scroll>
              {LANGS.map(l => <A key={l} role="menuitem" className={l === 'English' ? 'selected' : undefined}>{l}</A>)}
            </Menu>
          </>
        )}
        <Link className="btn btn-tonal rm-build" to="/goals" aria-label="Build a Roadmap"><Ms>route</Ms><span className="rm-build-label">Build a Roadmap</span></Link>
        {!launchpad && <><A className="btn btn-text">Sign in</A><A className="btn btn-filled">Join</A></>}
      </div>
    </header>
  );
}

function RailGroup({ item, current, expanded }) {
  const on = item.children.some(c => c.id === current);
  const [open, setOpen] = useState(on);
  useEffect(() => { if (on) setOpen(true); }, [on]);
  const chevron = <Ms className="chevron">{open ? 'arrow_drop_up' : 'arrow_drop_down'}</Ms>;
  return (
    <div className={`rail-group${open ? ' open' : ''}`}>
      <button className={`rail-item${on ? ' active' : ''}`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="rail-icon"><Ms>{item.icon}</Ms>{!expanded && chevron}</span>
        <span className="rail-label">{item.label}</span>
        {expanded && chevron}
      </button>
      <div className="rail-sub"><div className="rail-sub-inner" inert={!open}>
        {item.children.map(c => (
          <A key={c.id} to={c.to} className={c.id === current ? 'active' : undefined} aria-current={c.id === current ? 'page' : undefined}>{c.label}</A>
        ))}
      </div></div>
    </div>
  );
}

const MOBILE = '(max-width: 720px)';

export default function Shell({ children }) {
  const { storageOk } = useStore();
  const { pathname } = useLocation();
  const info = pageInfo(pathname);
  const [wide, setWide] = useState(false); // desktop: labels beside icons
  const [drawer, setDrawer] = useState(false); // phone: nav over the page
  const [mobile, setMobile] = useState(() => window.matchMedia(MOBILE).matches);

  useEffect(() => {
    const mq = window.matchMedia(MOBILE);
    const on = () => { setMobile(mq.matches); setDrawer(false); };
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  useEffect(() => { setDrawer(false); }, [pathname]);
  useEffect(() => {
    if (!drawer) return;
    const onKey = e => e.key === 'Escape' && setDrawer(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawer]);

  const expanded = mobile || wide;
  return (
    <div className={`gs${drawer ? ' rail-open' : ''}`} data-rail={expanded ? 'expanded' : 'compact'}>
      <a className="skip-link" href="#main" onClick={e => { e.preventDefault(); const m = document.getElementById('main'); m?.focus(); m?.scrollIntoView(); }}>Jump to content</a>
      <TopBar launchpad={info.launchpad} expanded={!mobile && wide} onMenu={() => (mobile ? setDrawer(d => !d) : setWide(w => !w))} />
      <div className="shell">
        <nav className="rail" id="rail" aria-label="Primary" inert={mobile && !drawer}>
          <A className="fab" aria-label="Sign in"><Ms>login</Ms><span className="fab-label">Sign in</span></A>
          {NAV.map(n => n.children
            ? <RailGroup key={n.id} item={n} current={info.id} expanded={expanded} />
            : (
              <A key={n.id} to={n.to} className={`rail-item${n.id === info.id ? ' active' : ''}`} aria-current={n.id === info.id ? 'page' : undefined}>
                <span className="rail-icon"><Ms>{n.icon}</Ms></span><span className="rail-label">{n.label}</span>
              </A>
            ))}
        </nav>
        <div className="rail-scrim" onClick={() => setDrawer(false)} />
        <div className="page">
          {(info.crumb || info.console) && (
            <div className="page-main-banner">
              {info.crumb && (
                <div className="page-crumbs"><nav aria-label="Breadcrumb"><ol>
                  <li><Link className="icon-btn" to="/" aria-label="Home"><Ms className="filled">home_filled</Ms></Link><Ms className="crumb-arrow">navigate_next</Ms></li>
                  <li aria-current="page">{info.crumb}</li>
                </ol></nav></div>
              )}
              {info.console && (
                <aside className="console-banner" aria-label="Free trial">
                  <span>Apply your skills in Google Cloud console</span>
                  <A className="btn btn-outlined-white">Get started</A>
                </aside>
              )}
            </div>
          )}
          {!storageOk && (
            <p role="alert" style={{ margin: 16, padding: 16, borderRadius: 12, background: '#fef7e0' }}>
              This browser is blocking storage, so roadmaps, bookings and feedback will not be remembered after you leave.
            </p>
          )}
          {info.launchpad ? (
            <div className="lp min-h-screen bg-surface-low">
              <main id="main" tabIndex={-1} className="min-w-0 px-4 pb-14 pt-6 sm:px-6 lg:px-8">{children}</main>
              <p className="px-6 py-4 text-center body-small text-on-surface-variant">
                Launchpad prototype. Mentors, reviews and sessions on these screens are sample data.
              </p>
            </div>
          ) : children}
          <footer className="footer">
            <Link className="footer-logo" to="/"><img src={asset('shared/logo.png')} alt="Google Skills" width="128" height="24" /></Link>
            <div className="footer-row">
              {NAV.slice(0, 3).map(n => <Link key={n.id} to={n.to}>{n.label}</Link>)}
              {['Subscriptions', 'Activities', 'Achievements', 'Settings', 'Sign in or Join'].map(l => <A key={l}>{l}</A>)}
            </div>
            <div className="footer-row">
              <A className="yt"><Ms>video_youtube</Ms>Youtube</A>
              {['Help Center', 'Terms', 'Privacy'].map(l => <A key={l}>{l}</A>)}
            </div>
          </footer>
        </div>
      </div>
      <Toaster />
    </div>
  );
}
