// The one shell for the whole prototype: top bar, side nav, page header, footer.
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { A, Ms, asset } from './skills.jsx';
import { LANGS, NAV, pageInfo } from './nav.js';

function Menu({ id, icon, label, open, setOpen, scroll, children }) {
  return (
    <div className="menu-anchor">
      <button className="icon-btn" aria-label={label} aria-expanded={open === id}
        onClick={e => { e.stopPropagation(); setOpen(open === id ? null : id); }}><Ms>{icon}</Ms></button>
      <div className={`menu${scroll ? ' menu-scroll' : ''}${open === id ? ' open' : ''}`} role="menu" inert={open !== id}>{children}</div>
    </div>
  );
}

function TopBar({ expanded, onMenu, searchOpen, onSearchClose, searchRef }) {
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
      <form className={`topbar-search${searchOpen ? ' open' : ''}`} role="search" onSubmit={e => e.preventDefault()}
        onBlur={e => !e.currentTarget.contains(e.relatedTarget) && onSearchClose()}>
        <input ref={searchRef} type="search" placeholder="What do you want to learn today?" aria-label="Search" />
        <button className="icon-btn" aria-label="Search"><Ms>search</Ms></button>
      </form>
      <div className="topbar-actions">
        <Menu id="help" icon="help_outline" label="Help options" open={open} setOpen={setOpen}>
          {['Help Center', 'Contact Us', 'Report Illegal Content'].map(l => <A key={l} role="menuitem">{l}</A>)}
        </Menu>
        <Menu id="lang" icon="language" label="Language options" open={open} setOpen={setOpen} scroll>
          {LANGS.map(l => <A key={l} role="menuitem" className={l === 'English' ? 'selected' : undefined}>{l}</A>)}
        </Menu>
        <A className="btn btn-text">Sign in</A><A className="btn btn-filled">Join</A>
      </div>
    </header>
  );
}

// Roadmap has its own logo (the outline of chip-roadmap.svg); every other icon is a Google Symbol.
function NavIcon({ name }) {
  if (name !== 'roadmap-logo') return <Ms>{name}</Ms>;
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
      <path transform="translate(3 3) scale(1.5)" vectorEffect="non-scaling-stroke"
        d="M6 0H10A2 2 0 0 1 10 4A.5 .5 0 0 0 9.6 4.8A2 2 0 0 1 8 8A.5 .5 0 0 0 7.6 8.8A2 2 0 0 1 6 12H2A2 2 0 0 1 2 8A.5 .5 0 0 0 2.4 7.2A2 2 0 0 1 4 4A.5 .5 0 0 0 4.4 3.2A2 2 0 0 1 6 0Z" />
    </svg>
  );
}

// Sub menus only show in the wide nav: picking a group in the narrow one widens it.
function RailGroup({ item, current, expanded, onExpand }) {
  const on = item.children.some(c => c.id === current);
  const [picked, setOpen] = useState(on);
  const open = picked && expanded;
  useEffect(() => { if (on) setOpen(true); }, [on]);
  const chevron = <Ms className="chevron">{open ? 'arrow_drop_up' : 'arrow_drop_down'}</Ms>;
  return (
    <div className={`rail-group${open ? ' open' : ''}`}>
      <button className={`rail-item${on ? ' active' : ''}`} aria-expanded={open} onClick={() => { setOpen(!open); if (!expanded) onExpand(); }}>
        <span className="rail-icon"><NavIcon name={item.icon} />{!expanded && chevron}</span>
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

  // The nav's search button puts you in the top bar's search field (on narrow screens it shows it first).
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef(null);
  useEffect(() => { if (searchOpen) searchRef.current?.focus(); }, [searchOpen]);

  const expanded = mobile || wide;
  return (
    <div className={`gs${drawer ? ' rail-open' : ''}`} data-rail={expanded ? 'expanded' : 'compact'}>
      <a className="skip-link" href="#main" onClick={e => { e.preventDefault(); const m = document.getElementById('main'); m?.focus(); m?.scrollIntoView(); }}>Jump to content</a>
      <TopBar expanded={!mobile && wide} onMenu={() => (mobile ? setDrawer(d => !d) : setWide(w => !w))}
        searchOpen={searchOpen} onSearchClose={() => setSearchOpen(false)} searchRef={searchRef} />
      <div className="shell">
        <nav className="rail" id="rail" aria-label="Primary" inert={mobile && !drawer}>
          {mobile // phones have no Sign in in the top bar, so it stays here
            ? <A className="fab fab-labeled"><Ms>login</Ms><span className="fab-label">Sign in</span></A>
            : <button className="fab" aria-label="Search" onClick={() => setSearchOpen(true)}><Ms>search</Ms></button>}
          {NAV.map(n => n.children
            ? <RailGroup key={n.id} item={n} current={info.id} expanded={expanded} onExpand={() => setWide(true)} />
            : (
              <A key={n.id} to={n.to} className={`rail-item${n.id === info.id ? ' active' : ''}`} aria-current={n.id === info.id ? 'page' : undefined}>
                <span className="rail-icon"><NavIcon name={n.icon} /></span><span className="rail-label">{n.label}</span>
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
                  {info.parent && <li><A to={info.parent.to}>{info.parent.label}</A><Ms className="crumb-arrow">navigate_next</Ms></li>}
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
          {children}
          <footer className="footer">
            <Link className="footer-logo" to="/"><img src={asset('shared/logo.png')} alt="Google Skills" width="128" height="24" /></Link>
            <div className="footer-row">
              {NAV.slice(0, 3).map(n => <A key={n.id} to={n.to}>{n.label}</A>)}
              {['Subscriptions', 'Activities', 'Achievements', 'Settings', 'Sign in or Join'].map(l => <A key={l}>{l}</A>)}
            </div>
            <div className="footer-row">
              <A className="yt"><Ms>video_youtube</Ms>Youtube</A>
              {['Help Center', 'Terms', 'Privacy'].map(l => <A key={l}>{l}</A>)}
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
