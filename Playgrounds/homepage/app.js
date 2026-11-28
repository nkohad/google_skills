// Google Skills — Homepage playground interactions
// The top bar, side nav, menus, accordion and section nav are handled by shared/shell.js
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Hero search clear button ---------- */
  const heroInput = $('#hero-search-input');
  const clearBtn = $('.hero-search .clear');
  heroInput.addEventListener('input', () => clearBtn.classList.toggle('hidden', !heroInput.value));
  clearBtn.addEventListener('click', () => { heroInput.value = ''; clearBtn.classList.add('hidden'); heroInput.focus(); });

  /* ---------- Trending: category chips + cards ---------- */
  const cats = window.CATEGORIES || [];
  const chipWrap = $('.categories');
  const cardWrap = $('#cards');
  // data.js says "Path" / "Course" / "Lab"; the shared card wants the site's type ids
  const TYPE = { Path: 'learning_path', Course: 'course', Lab: 'lab' };
  const cardHTML = c => window.Skills.card({ ...c, type: TYPE[c.type] || 'course' }, { dark: true }).replace(' reveal"', '"');

  function showCategory(id) {
    const cat = cats.find(c => c.id === id);
    $$('.chip', chipWrap).forEach(ch => ch.setAttribute('aria-selected', ch.dataset.id === id));
    cardWrap.innerHTML = cat.cards.map(cardHTML).join('');
    // staggered slide-in, like the live site
    $$('.activity-card', cardWrap).forEach((el, i) => setTimeout(() => el.classList.add('in'), 40 + i * 70));
  }

  chipWrap.innerHTML = cats.map(c =>
    `<button class="chip" role="tab" data-id="${c.id}" aria-selected="false">${c.label}</button>`).join('');
  chipWrap.addEventListener('click', e => {
    const chip = e.target.closest('.chip');
    if (chip && chip.getAttribute('aria-selected') !== 'true') showCategory(chip.dataset.id);
  });
  if (cats.length) showCategory(cats[0].id);

})();
