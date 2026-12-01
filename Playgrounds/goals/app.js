(function () {
  const { esc, $ } = window.Skills;
  const edit = new URLSearchParams(location.search).has('edit');
  let st = Flow.get();
  $('#stepper').innerHTML = Flow.stepper(1);
  const TIMELINES = ['2 weeks', '1 month', '2–3 months', '6 months or more', 'No set date, just exploring'];
  const HOURS = ['1–2 hours', '3–5 hours', '6–10 hours', '10+ hours'];
  let role = st.role, tl = st.timeline, hrs = st.hours;

  const chip = () => { $('#role-chip').innerHTML = role ? `<span class="chip">${esc(role)}<button type="button" aria-label="Remove ${esc(role)}"><span class="ms">close</span></button></span>` : ''; $('#go').disabled = !(role && tl); };
  $('#role-chip').addEventListener('click', e => { if (e.target.closest('button')) { role = ''; chip(); $('#role-search').focus(); } });

  const list = $('#role-list'), input = $('#role-search');
  const showList = q => {
    const m = ROLE_NAMES.filter(r => r.toLowerCase().includes(q.toLowerCase()) && r !== role);
    list.innerHTML = m.length ? m.map(r => `<li role="option" tabindex="-1">${esc(r)}</li>`).join('') : '<li class="none">No roles found. Try another search.</li>';
    list.hidden = false; input.setAttribute('aria-expanded', true);
  };
  const hide = () => { list.hidden = true; input.setAttribute('aria-expanded', false); };
  input.addEventListener('focus', () => showList(input.value));
  input.addEventListener('input', () => showList(input.value));
  input.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); if (e.key === 'Enter') { e.preventDefault(); const f = list.querySelector('[role=option]'); if (f) f.click(); } });
  list.addEventListener('mousedown', e => e.preventDefault());
  list.addEventListener('click', e => { const li = e.target.closest('[role=option]'); if (!li) return; role = li.textContent; input.value = ''; hide(); chip(); });
  document.addEventListener('click', e => { if (!e.target.closest('.combo')) hide(); });

  const radios = (el, name, opts, val, set) => {
    el.innerHTML = opts.map(o => `<label class="radio"><input type="radio" name="${name}" value="${esc(o)}"${o === val ? ' checked' : ''}><span class="rb"></span>${esc(o)}</label>`).join('');
    el.addEventListener('change', e => { set(e.target.value); chip(); });
  };
  radios($('#timeline'), 'tl', TIMELINES, tl, v => tl = v);
  radios($('#hours'), 'hrs', HOURS, hrs, v => hrs = v);
  if (edit) $('#go').textContent = 'Update my results';
  chip();

  $('#goals-form').addEventListener('submit', e => {
    e.preventDefault(); if (!(role && tl)) return;
    Flow.set({ role, timeline: tl, hours: hrs });
    // First step: continue to the upload page. When opened from "adjust your target role", go back to the results.
    location.href = edit ? 'strengths-gaps.html' : 'portfolio-upload.html';
  });
})();
