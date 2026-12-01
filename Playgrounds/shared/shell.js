// Google Skills playgrounds: shared shell
//
// Builds the pieces every page shares, so a change here shows up on every playground:
//   <header id="topbar">   top app bar
//   <nav id="rail">        side nav, with the current page marked active
//   <div id="page-header"> breadcrumbs and the console banner
//   <footer id="footer">   footer
//
// Each page says what it is with attributes on <body>:
//   data-nav="catalog"            which nav item is active (an id from NAV below)
//   data-rail="compact|expanded"  the side nav look the live page uses
//   data-crumb="Catalog"          breadcrumb label; leave out for no breadcrumbs
//   data-console="off"            hide the "Apply your skills" banner
//
// It also wires up the shared interactions: menus, the nav toggle, accordions,
// the floating section nav, video dialogs and card reveal. Pages call
// Skills.card() to render activity cards.
(function () {
  if (new URLSearchParams(location.search).get('resetLens') === '1' && !location.pathname.endsWith('/roadmap-new.html')) {
    // Interview Lens / JD overlay: reset at the existing job-description step.
    location.replace(new URL('../roadmap-new.html?resetLens=1', document.currentScript.src));
    return;
  }
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Paths are relative to Playgrounds/, where the page files sit. Pages without a playground link to "#".
  const NAV = [
    { id: 'home', label: 'Home', icon: 'home', href: 'homepage.html' },
    { id: 'catalog', label: 'Catalog', icon: 'book_2', href: 'catalog.html' },
    { id: 'paths', label: 'Paths', icon: 'conversion_path', href: 'paths.html' },
    { id: 'students', label: 'For Students', icon: 'school', href: 'students.html' },
    { id: 'collections', label: 'Collections', icon: 'category', children: [
      { id: 'ai-boost-bites', label: 'AI Boost Bites', href: 'ai-boost-bites.html' },
      { id: 'cloud', label: 'Cloud', href: 'cloud.html' },
      { id: 'deepmind', label: 'DeepMind', href: '#' },
    ] },
    { id: 'credentials', label: 'Credentials', icon: 'license', children: [
      { id: 'certificate', label: 'Certificate', href: 'certificate.html' },
      { id: 'skill-badge', label: 'Skill badge', href: 'skill-badge.html' },
      { id: 'certification', label: 'Certification', href: 'certification.html' },
    ] },
    { id: 'roadmaps', label: 'Roadmaps', icon: 'route', href: 'roadmaps.html' },
    { id: 'launchpad', label: 'Launchpad', icon: 'rocket_launch', href: '../app/dist/index.html' },
    { id: 'subscriptions', label: 'Subscriptions', icon: 'subscriptions', href: '#' },
    { id: 'organizations', label: 'Organizations', icon: 'corporate_fare', href: 'organizations.html' },
  ];

  const LANGS = ['العربية', 'Deutsch', 'English', 'español (Latinoamérica)', 'français', 'français (Canada)', 'עברית',
    'bahasa Indonesia', 'italiano', '日本語', '한국어', 'polski', 'português (Brasil)', 'português (Portugal)',
    'русский', 'Türkçe', 'українська', '简体中文', '繁體中文'];

  const body = document.body;
  const current = body.dataset.nav || '';
  const SHARED = 'shared/assets/';

  /* ---------- Top bar ---------- */
  const topbar = $('#topbar');
  if (topbar) {
    topbar.className = 'topbar';
    topbar.innerHTML = `
      <button class="icon-btn" id="menu-toggle" aria-label="Menu" aria-controls="rail"><span class="ms" id="menu-icon">menu</span></button>
      <a class="logo" href="${NAV[0].href}" aria-label="Google Skills"><img src="${SHARED}logo.png" alt="Google Skills" width="128" height="24"></a>
      <form class="topbar-search" role="search" onsubmit="return false">
        <input type="search" placeholder="What do you want to learn today?" aria-label="Search">
        <button class="icon-btn" aria-label="Search"><span class="ms">search</span></button>
      </form>
      <div class="topbar-actions">
        <div class="menu-anchor">
          <button class="icon-btn" data-menu="help-menu" aria-label="Help options"><span class="ms">help_outline</span></button>
          <div class="menu" id="help-menu" role="menu">
            <a role="menuitem" href="#">Help Center</a>
            <a role="menuitem" href="#">Contact Us</a>
            <a role="menuitem" href="#">Report Illegal Content</a>
          </div>
        </div>
        <div class="menu-anchor">
          <button class="icon-btn" data-menu="lang-menu" aria-label="Language options"><span class="ms">language</span></button>
          <div class="menu menu-scroll" id="lang-menu" role="menu">
            ${LANGS.map(l => `<a role="menuitem" href="#"${l === 'English' ? ' class="selected"' : ''}>${l}</a>`).join('')}
          </div>
        </div>
        <a class="btn btn-tonal rm-build" href="goals.html" aria-label="Build a Roadmap"><span class="ms" aria-hidden="true">route</span><span class="rm-build-label">Build a Roadmap</span></a>
        <a class="btn btn-text" href="#">Sign in</a>
        <a class="btn btn-filled" href="#">Join</a>
      </div>`;
  }

  /* ---------- Side nav ---------- */
  const rail = $('#rail');
  if (rail) {
    rail.className = 'rail';
    rail.setAttribute('aria-label', 'Primary');
    const item = n => {
      const on = n.id === current;
      return `<a class="rail-item${on ? ' active' : ''}" href="${n.href}"${on ? ' aria-current="page"' : ''}>
        <span class="rail-icon"><span class="ms">${n.icon}</span></span><span class="rail-label">${n.label}</span></a>`;
    };
    const group = n => {
      const on = n.children.some(c => c.id === current);
      return `<div class="rail-group${on ? ' open' : ''}">
        <button class="rail-item${on ? ' active' : ''}" aria-expanded="${on}">
          <span class="rail-icon"><span class="ms">${n.icon}</span><span class="ms chevron">${on ? 'arrow_drop_up' : 'arrow_drop_down'}</span></span>
          <span class="rail-label">${n.label}</span></button>
        <div class="rail-sub"><div class="rail-sub-inner">
          ${n.children.map(c => `<a href="${c.href}"${c.id === current ? ' class="active" aria-current="page"' : ''}>${c.label}</a>`).join('')}
        </div></div></div>`;
    };
    rail.innerHTML = `<a class="fab" href="#" aria-label="Sign in"><span class="ms">login</span><span class="fab-label">Sign in</span></a>`
      + NAV.map(n => n.children ? group(n) : item(n)).join('');
    rail.insertAdjacentHTML('afterend', '<div class="rail-scrim"></div>');

    // Expanded-only chevron sits at the end of the row
    const moveChevrons = () => $$('.rail-group > .rail-item', rail).forEach(btn => {
      const chev = $('.chevron', btn);
      if (body.dataset.rail === 'expanded') btn.appendChild(chev);
      else $('.rail-icon', btn).appendChild(chev);
    });

    $$('.rail-group > .rail-item', rail).forEach(btn => btn.addEventListener('click', () => {
      const open = btn.parentElement.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
      $('.chevron', btn).textContent = open ? 'arrow_drop_up' : 'arrow_drop_down';
    }));

    // Menu button: on wide screens switch between compact rail and expanded drawer;
    // on narrow screens open the drawer over the page.
    const pageLook = body.dataset.rail || 'compact';
    let desktopLook = pageLook;
    const mobile = window.matchMedia('(max-width: 720px)');
    const applyLook = () => {
      body.dataset.rail = mobile.matches ? 'expanded' : desktopLook;
      if (!mobile.matches) body.classList.remove('rail-open');
      moveChevrons();
      // The live site shows menu_open while the drawer is expanded
      const mi = $('#menu-icon'); if (mi) mi.textContent = body.dataset.rail === 'expanded' && !mobile.matches ? 'menu_open' : 'menu';
    };
    mobile.addEventListener('change', applyLook);
    applyLook();
    $('#menu-toggle')?.addEventListener('click', () => {
      if (mobile.matches) { body.classList.toggle('rail-open'); return; }
      desktopLook = desktopLook === 'expanded' ? 'compact' : 'expanded';
      applyLook();
    });
    $('.rail-scrim').addEventListener('click', () => body.classList.remove('rail-open'));
  }

  /* ---------- Page header ---------- */
  const header = $('#page-header');
  if (header) {
    const crumb = body.dataset.crumb;
    const showConsole = body.dataset.console !== 'off';
    header.className = 'page-main-banner';
    header.innerHTML = (crumb ? `
      <div class="page-crumbs"><nav aria-label="Breadcrumb"><ol>
        <li><a class="icon-btn" href="${NAV[0].href}" aria-label="Home"><span class="ms filled">home_filled</span></a><span class="ms crumb-arrow">navigate_next</span></li>
        <li aria-current="page">${esc(crumb)}</li>
      </ol></nav></div>` : '') + (showConsole ? `
      <aside class="console-banner" aria-label="Free trial">
        <span>Apply your skills in Google Cloud console</span>
        <a class="btn btn-outlined-white" href="#">Get started</a>
      </aside>` : '');
    if (!crumb && !showConsole) header.remove();
  }

  /* ---------- Footer ---------- */
  const footer = $('#footer');
  if (footer) {
    footer.className = 'footer';
    footer.innerHTML = `
      <a class="footer-logo" href="${NAV[0].href}"><img src="${SHARED}logo.png" alt="Google Skills" width="128" height="24"></a>
      <div class="footer-row">
        <a href="${NAV[0].href}">Home</a><a href="${NAV[1].href}">Catalog</a><a href="${NAV[2].href}">Paths</a><a href="#">Subscriptions</a>
        <a href="#">Activities</a><a href="#">Achievements</a><a href="#">Settings</a><a href="#">Sign in or Join</a>
      </div>
      <div class="footer-row">
        <a href="#" class="yt"><span class="ms">video_youtube</span>Youtube</a><a href="#">Help Center</a><a href="#">Terms</a><a href="#">Privacy</a>
      </div>`;
  }

  // Icons are font ligatures, so a screen reader would read "home" or "arrow_drop_down" aloud.
  // Hide the ones the shell just built. Every icon-only control has an aria-label.
  $$('#topbar .ms, #rail .ms, #page-header .ms, #footer .ms').forEach(el => el.setAttribute('aria-hidden', 'true'));

  /* ---------- Top bar menus ---------- */
  const closeMenus = except => $$('.menu.open').forEach(m => m !== except && m.classList.remove('open'));
  $$('[data-menu]').forEach(btn => btn.addEventListener('click', e => {
    e.stopPropagation();
    const menu = document.getElementById(btn.dataset.menu);
    closeMenus(menu);
    menu.classList.toggle('open');
  }));
  document.addEventListener('click', () => closeMenus());
  document.addEventListener('keydown', e => e.key === 'Escape' && closeMenus());

  /* ---------- Accordions ----------
     <div class="accordion"> with .accordion-art img[data-idx] and .acc-section[data-idx] */
  $$('.accordion').forEach(acc => {
    const secs = $$('.acc-section', acc);
    const art = $$('.accordion-art img', acc);
    secs.forEach(sec => $('.acc-head', sec).addEventListener('click', () => {
      secs.forEach(s => {
        const on = s === sec;
        s.classList.toggle('expanded', on);
        $('.acc-head', s).setAttribute('aria-expanded', on);
      });
      art.forEach(img => img.classList.toggle('active', img.dataset.idx === sec.dataset.idx));
    }));
  });

  /* ---------- Floating section nav: scroll-spy ---------- */
  const navLinks = $$('.section-nav a');
  if (navLinks.length) {
    const sections = navLinks.map(a => document.querySelector(a.getAttribute('href')));
    const spy = () => {
      const y = window.scrollY + 180;
      let idx = 0;
      sections.forEach((s, i) => { if (s && s.offsetTop <= y) idx = i; });
      navLinks.forEach((a, i) => a.classList.toggle('active', i === idx));
    };
    window.addEventListener('scroll', spy, { passive: true });
    spy();
  }

  /* ---------- Video dialogs ----------
     <button class="video-play" data-video="YOUTUBE_ID"></button> gets a play icon and
     opens the video in a dialog. The icon is the site's own video_youtube glyph. */
  const PLAY_ICON = '<span class="ms" aria-hidden="true">video_youtube</span>';
  $$('.video-play').forEach(b => { b.innerHTML = PLAY_ICON; });
  let dialog;
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-video]');
    if (!btn) return;
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.className = 'video-dialog';
      document.body.appendChild(dialog);
      dialog.addEventListener('close', () => { dialog.innerHTML = ''; });
      dialog.addEventListener('click', ev => { if (ev.target === dialog) dialog.close(); });
    }
    dialog.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(btn.dataset.video)}?autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Video"></iframe>
      <button class="icon-btn video-close" aria-label="Close"><span class="ms">close</span></button>`;
    $('.video-close', dialog).addEventListener('click', () => dialog.close());
    dialog.showModal();
  });

  /* ---------- Cards ----------
     Mirrors the live ql-activity-card: a type chip with the site's shape image,
     an optional Skill badge chip, title, description, then duration (pace icon)
     and an arrow button. */
  const TYPES = {
    course: { label: 'Course', img: 'chip-course' },
    lab: { label: 'Lab', img: 'chip-lab', w: 17, h: 12 },
    learning_path: { label: 'Path', img: 'chip-path', w: 12, h: 12 },
  };
  // c: { type: 'course' | 'lab' | 'learning_path', title, description?, duration?, meta?, skillBadge? }
  // opts: { dark: true } for the homepage's dark block
  function card(c, opts = {}) {
    const t = TYPES[c.type] || TYPES.course;
    // Labs have one shape for both themes; courses and paths have a _dark version.
    const img = opts.dark && c.type !== 'lab' ? t.img + '-dark' : t.img;
    // Cards link to "#": the playgrounds show pages, not the course pages behind them.
    // The live URL stays in data.js (c.href) for reference.
    return `<a class="activity-card${opts.dark ? ' dark' : ''} reveal" href="#">
      <div class="card-text">
        <div class="card-labels">
          <span class="chip-type"><img src="${SHARED}${img}.svg" width="${t.w || 13}" height="${t.h || 13}" alt="">${t.label}</span>
          ${c.skillBadge ? '<span class="chip-badge"><span class="ms">award_star</span>Skill badge</span>' : ''}
        </div>
        <h3>${esc(c.title)}</h3>
        ${c.description ? `<p class="card-desc">${esc(c.description)}</p>` : ''}
      </div>
      <div class="card-foot">
        <div class="foot-left">
          ${c.duration ? `<span class="duration"><span class="ms">pace</span>${esc(c.duration)}</span>` : ''}
          ${c.meta ? `<span class="card-meta">${esc(c.meta)}</span>` : ''}
        </div>
        <span class="card-go" aria-hidden="true"><span class="ms">arrow_right_alt</span></span>
      </div>
    </a>`;
  }

  /* ---------- "Continue your learning journey" image ----------
     As on the live site: hidden until half of it is on screen, then it pulses
     (fades and lifts) on a 2s loop. */
  const contImgs = $$('.continue-img');
  if (contImgs.length && 'IntersectionObserver' in window) {
    contImgs.forEach(img => img.classList.add('invisible'));
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.intersectionRatio >= .5) { en.target.classList.remove('invisible'); en.target.classList.add('fx-pulse-fade-scale'); io.unobserve(en.target); }
    }), { threshold: [.5] });
    contImgs.forEach(img => io.observe(img));
  }

  // Fade elements in, one after another, as they scroll into view
  function reveal(root = document) {
    const els = $$('.reveal:not(.in)', root);
    if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('in')); return; }
    const io = new IntersectionObserver(entries => {
      entries.filter(en => en.isIntersecting).forEach((en, i) => {
        en.target.style.transitionDelay = `${i * 70}ms`;
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { threshold: .1 });
    els.forEach(el => io.observe(el));
  }

  window.Skills = { card, reveal, esc, $, $$ };
})();
