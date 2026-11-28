// Google Skills — Homepage playground interactions
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Rail toggle (hamburger) ---------- */
  $('#menu-toggle').addEventListener('click', () => {
    if (window.matchMedia('(max-width: 720px)').matches) {
      document.body.classList.toggle('rail-open');
    } else {
      document.body.classList.toggle('rail-hidden');
    }
  });

  /* ---------- Rail dropdowns ---------- */
  $$('.rail-group > .rail-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.parentElement;
      const open = group.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
    });
  });

  /* ---------- Top bar menus ---------- */
  const closeMenus = except => $$('.menu.open').forEach(m => m !== except && m.classList.remove('open'));
  $$('[data-menu]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const menu = document.getElementById(btn.dataset.menu);
      closeMenus(menu);
      menu.classList.toggle('open');
    });
  });
  document.addEventListener('click', () => closeMenus());
  document.addEventListener('keydown', e => e.key === 'Escape' && closeMenus());

  /* ---------- Hero search clear button ---------- */
  const heroInput = $('#hero-search-input');
  const clearBtn = $('.hero-search .clear');
  heroInput.addEventListener('input', () => clearBtn.classList.toggle('hidden', !heroInput.value));
  clearBtn.addEventListener('click', () => { heroInput.value = ''; clearBtn.classList.add('hidden'); heroInput.focus(); });

  /* ---------- Trending: category chips + cards ---------- */
  const cats = window.CATEGORIES || [];
  const chipWrap = $('.categories');
  const cardWrap = $('#cards');
  const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const cardHTML = c => `
    <a class="card" href="#">
      <div class="card-labels">
        <span class="type-chip"><span class="ms">${c.type === 'Path' ? 'conversion_path' : 'book_2'}</span>${c.type}</span>
        ${c.skillBadge ? '<span class="badge-chip"><span class="ms">award_star</span>Skill badge</span>' : ''}
      </div>
      <h3>${esc(c.title)}</h3>
      <p>${esc(c.description)}</p>
      <div class="card-foot">
        <span class="duration"><span class="ms">schedule</span>${esc(c.duration)}</span>
        <span class="card-go" aria-hidden="true"><span class="ms">arrow_forward</span></span>
      </div>
    </a>`;

  function showCategory(id) {
    const cat = cats.find(c => c.id === id);
    $$('.chip', chipWrap).forEach(ch => ch.setAttribute('aria-selected', ch.dataset.id === id));
    cardWrap.innerHTML = cat.cards.map(cardHTML).join('');
    // staggered slide-in, like the live site
    $$('.card', cardWrap).forEach((el, i) => setTimeout(() => el.classList.add('in'), 40 + i * 70));
  }

  chipWrap.innerHTML = cats.map(c =>
    `<button class="chip" role="tab" data-id="${c.id}" aria-selected="false">${c.label}</button>`).join('');
  chipWrap.addEventListener('click', e => {
    const chip = e.target.closest('.chip');
    if (chip && chip.getAttribute('aria-selected') !== 'true') showCategory(chip.dataset.id);
  });
  if (cats.length) showCategory(cats[0].id);

  /* ---------- Floating section nav: scroll-spy ---------- */
  const navLinks = $$('.section-nav a');
  const sections = navLinks.map(a => document.querySelector(a.getAttribute('href')));
  const spy = () => {
    const y = window.scrollY + 180;
    let idx = 0;
    sections.forEach((s, i) => { if (s.offsetTop <= y) idx = i; });
    navLinks.forEach((a, i) => a.classList.toggle('active', i === idx));
  };
  window.addEventListener('scroll', spy, { passive: true });
  spy();

  /* ---------- Credentials accordion ---------- */
  const accSections = $$('.acc-section');
  const accArt = $$('.accordion-art img');
  accSections.forEach(sec => {
    $('.acc-head', sec).addEventListener('click', () => {
      const idx = sec.dataset.idx;
      accSections.forEach(s => {
        const on = s === sec;
        s.classList.toggle('expanded', on);
        $('.acc-head', s).setAttribute('aria-expanded', on);
      });
      accArt.forEach(img => img.classList.toggle('active', img.dataset.idx === idx));
    });
  });
})();
