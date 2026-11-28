// Catalog playground — filter chips, search and results from data.js.
// Shared behaviour (nav, menus) is in shared/shell.js
//
// The snapshot holds 8 results (page 1 of the live catalog). Filters and search
// work on those 8. With nothing filtered, the count and pagination show the live
// totals; other page numbers re-show the same 8 results.
(function () {
  const { card, reveal, esc, $, $$ } = window.Skills;
  const FILTERS = window.FILTERS || [];
  const RESULTS = window.RESULTS || [];
  const TOTAL = window.RESULTS_COUNT || RESULTS.length;
  const PER_PAGE = window.PER_PAGE || 8;

  const selected = Object.fromEntries(FILTERS.map(f => [f.key, new Set()]));
  let query = '';
  let page = 1;

  /* ---------- How each filter option matches a result ---------- */
  const minutes = d => {
    const h = /(\d+)\s*hour/.exec(d), m = /(\d+)\s*minute/.exec(d);
    return (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0);
  };
  const MATCH = {
    'skill-badge': { 'skill-badge': r => r.skillBadge, 'completion-badge': r => !r.skillBadge },
    format: { courses: r => r.type === 'course', labs: r => r.type === 'lab', learning_plans: r => r.type === 'learning_path' },
    level: { 1: r => r.level === 'introductory', 3: r => r.level === 'intermediate', 4: r => r.level === 'advanced' },
    language: { en: r => r.language === 'en' },
    duration: {
      under_thirty: r => minutes(r.duration) < 30,
      thirty_to_sixty: r => minutes(r.duration) >= 30 && minutes(r.duration) <= 60,
      over_sixty: r => minutes(r.duration) > 60,
    },
  };
  const passes = r => FILTERS.every(f => {
    const ids = [...selected[f.key]];
    return !ids.length || ids.some(id => (MATCH[f.key]?.[id] || (() => false))(r));
  }) && (!query || (r.title + ' ' + r.description).toLowerCase().includes(query));
  const anyFilter = () => query || FILTERS.some(f => selected[f.key].size);

  /* ---------- Filter chips ---------- */
  const wrap = $('#filters');
  function renderChips() {
    wrap.innerHTML = FILTERS.map(f => {
      const ids = [...selected[f.key]];
      const titles = f.options.filter(o => selected[f.key].has(o.id)).map(o => o.title);
      const label = titles.length === 1 ? titles[0] : titles.length > 1 ? `${f.label} (${titles.length})` : f.label;
      return `<div class="filter" data-key="${f.key}">
        <button class="filter-chip${ids.length ? ' selected' : ''}" aria-haspopup="true" aria-expanded="false">
          <span class="ms check">check</span>${esc(label)}<span class="ms arrow">arrow_drop_down</span>
        </button>
        <div class="menu filter-menu${f.options.length > 8 ? ' menu-scroll' : ''}" role="menu">
          ${f.options.map(o => {
            const on = selected[f.key].has(o.id);
            // As on the live page: multi-select menus have a checkbox per item, single-select menus are plain text
            const box = f.multiple ? '<span class="checkbox" aria-hidden="true"></span>' : '';
            return `<button role="${f.multiple ? 'menuitemcheckbox' : 'menuitemradio'}" aria-checked="${on}" data-id="${esc(o.id)}">${box}${esc(o.title)}</button>`;
          }).join('')}
        </div>
      </div>`;
    }).join('') + (anyFilter() ? '<button class="clear-filters" id="clear-filters">Clear all</button>' : '');
  }

  wrap.addEventListener('click', e => {
    e.stopPropagation();
    const chip = e.target.closest('.filter-chip');
    if (chip) {
      const menu = chip.nextElementSibling;
      const open = !menu.classList.contains('open');
      $$('.menu.open').forEach(m => m.classList.remove('open'));
      $$('.filter-chip', wrap).forEach(c => c.setAttribute('aria-expanded', 'false'));
      menu.classList.toggle('open', open);
      chip.setAttribute('aria-expanded', open);
      return;
    }
    const opt = e.target.closest('.filter-menu button');
    if (opt) {
      const key = opt.closest('.filter').dataset.key;
      const f = FILTERS.find(x => x.key === key);
      const set = selected[key];
      const id = opt.dataset.id;
      if (set.has(id)) set.delete(id);
      else { if (!f.multiple) set.clear(); set.add(id); }
      page = 1;
      renderChips();
      // keep a multi-select menu open so several options can be ticked
      if (f.multiple) {
        const box = $(`.filter[data-key="${key}"]`, wrap);
        $('.filter-menu', box).classList.add('open');
        $('.filter-chip', box).setAttribute('aria-expanded', 'true');
      }
      renderResults();
      return;
    }
    if (e.target.closest('#clear-filters')) {
      FILTERS.forEach(f => selected[f.key].clear());
      query = ''; input.value = ''; clearBtn.classList.add('hidden');
      page = 1;
      renderChips(); renderResults();
    }
  });
  document.addEventListener('click', () => $$('.filter-chip', wrap).forEach(c => c.setAttribute('aria-expanded', 'false')));

  /* ---------- Search ---------- */
  const input = $('#catalog-search-input');
  const clearBtn = $('.catalog-search .clear');
  const runSearch = () => { query = input.value.trim().toLowerCase(); page = 1; renderChips(); renderResults(); };
  input.addEventListener('input', () => { clearBtn.classList.toggle('hidden', !input.value); runSearch(); });
  clearBtn.addEventListener('click', () => { input.value = ''; clearBtn.classList.add('hidden'); runSearch(); input.focus(); });

  /* ---------- Results ---------- */
  // The live cards don't show the level; it stays in data.js for the Level filter.
  const resultHTML = r => card(r);

  function renderResults() {
    const list = RESULTS.filter(passes);
    const filtered = anyFilter();
    $('#results').innerHTML = list.map(resultHTML).join('');
    $('#empty').classList.toggle('hidden', list.length > 0);
    $('#results-count').textContent = filtered
      ? `${list.length} of ${RESULTS.length} sample results`
      : `${TOTAL.toLocaleString('en-US')} results`;
    renderPagination(filtered ? list.length : TOTAL);
    reveal($('#results'));
  }

  // "1 - 8 of 1337" plus previous / next, as on the live page
  function renderPagination(total) {
    const nav = $('#pagination');
    if (!total) { nav.innerHTML = ''; return; }
    const pages = Math.ceil(total / PER_PAGE);
    const from = (page - 1) * PER_PAGE + 1, to = Math.min(page * PER_PAGE, total);
    nav.innerHTML = `<span class="page-range">${from} - ${to} of ${total}</span>
      <button class="icon-btn" data-page="${page - 1}" aria-label="Previous page"${page === 1 ? ' disabled' : ''}><span class="ms">chevron_left</span></button>
      <button class="icon-btn" data-page="${page + 1}" aria-label="Next page"${page === pages ? ' disabled' : ''}><span class="ms">chevron_right</span></button>`;
  }
  $('#pagination').addEventListener('click', e => {
    const b = e.target.closest('button[data-page]');
    if (!b || b.disabled) return;
    page = +b.dataset.page;
    renderResults();
    $('.catalog-filters').scrollIntoView({ block: 'start' });
  });

  renderChips();
  renderResults();
})();
