// New roadmap flow: three steps on one page. With ?id=... it edits that roadmap.
(function () {
  const R = window.Roadmaps, esc = R.esc, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  if (!R.signedIn()) { location.replace('roadmaps.html'); return; }
  R.storageNotice($('#notices'));

  const STOPS = ['1 month', '3 months', '6 months', '1 year', '2+ years'];
  const KINDS = ['Transcript', 'Syllabus', 'Job Descriptions', 'Resume'];
  const OK_EXT = ['pdf', 'docx', 'txt', 'csv', 'png', 'jpg', 'jpeg'];
  const editId = new URLSearchParams(location.search).get('id');
  const existing = editId ? R.get(editId) : null;
  if (editId && !existing) { R.flash('That roadmap could not be found.'); location.replace('roadmaps.html'); return; }

  const st = {
    step: 1, goal: existing ? existing.title : '',
    roles: existing ? [...existing.roles] : [], rolesTouched: !!existing, prefillFor: existing ? existing.title : null,
    stage: existing ? existing.stage : 'Applying soon',
    tl: existing && STOPS.includes(existing.timeline) ? STOPS.indexOf(existing.timeline) : 2,
    links: existing ? [...existing.links] : [], uploads: existing ? existing.uploads.map(u => ({ ...u })) : [],
    gaps: existing ? existing.gaps.map(g => ({ ...g })) : [], gapsFor: existing ? existing.gaps.map(g => g.skill).join('|') : '',
    kind: 'Resume',
  };

  const stepsEl = $('#steps'), back = $('#back'), next = $('#next'), hint = $('#next-hint');
  const LABELS = ['Name your goal', 'Your goals', 'Where you are'];

  /* ---------- Helpers ---------- */
  const roleByName = n => ROLES.find(r => r.name.toLowerCase() === n.toLowerCase());
  const words = t => (t.toLowerCase().match(/[a-z0-9+]+/g) || []).filter(w => w.length > 2);
  // Picks three roles whose name or keywords share words with the goal. Falls back to defaults.
  function suggestRoles(goal) {
    const w = words(goal);
    const scored = ROLES.map(r => ({ n: r.name, s: w.filter(x => (r.name + ' ' + r.kw).toLowerCase().includes(x)).length }))
      .filter(x => x.s > 0).sort((a, b) => b.s - a.s).map(x => x.n);
    const out = scored.slice(0, 3);
    DEFAULT_ROLES.forEach(d => { if (out.length < 3 && !out.includes(d)) out.push(d); });
    return out;
  }
  function targetType(goal) {
    if (/\b(intro|class|course|cs ?\d|[a-z]{2,4} ?\d{3,4}|101|201|fundamentals|exam)\b/i.test(goal)) return 'class';
    if (/\b(engineer|analyst|manager|developer|scientist|designer|intern|role|job)\b/i.test(goal) || roleByName(goal)) return 'job';
    return 'other';
  }
  function genGaps(roleName) {
    const r = roleByName(roleName);
    const src = r ? r.skills : GENERIC_SKILLS;
    return src.map(g => ({ ...g })).sort((a, b) => b.demand - a.demand).slice(0, 8);
  }
  // MOCK BEHAVIOUR: adding a Transcript or Syllabus file marks some "To learn" gaps whose
  // source is that document as "Partial". Removing the last file of that kind undoes it,
  // unless the learner has already changed that status by hand (touched).
  function applyUploadEffects() {
    const has = k => st.uploads.some(u => u.kind === k);
    st.gaps.forEach(g => {
      if (g.touched || !['Transcript', 'Syllabus'].includes(g.source)) return;
      if (has(g.source) && g.status === 'To learn') { g.status = 'Partial'; g.auto = true; }
      else if (!has(g.source) && g.auto) { g.status = 'To learn'; delete g.auto; }
    });
  }
  const tailorPct = () => Math.min(100, new Set(st.uploads.map(u => u.kind)).size * 20 + Math.min(st.links.length, 2) * 10);

  /* ---------- Stepper and step switching ---------- */
  function renderSteps() {
    stepsEl.innerHTML = LABELS.map((l, i) => {
      const n = i + 1, cls = n < st.step ? 'done' : n === st.step ? 'current' : '';
      return `<li class="${cls}"${n === st.step ? ' aria-current="step"' : ''}><span class="dot" aria-hidden="true">${n < st.step ? '<span class="ms">check</span>' : n}</span><span>${l}<span class="rm-sr">${n < st.step ? ', completed' : n === st.step ? ', current step' : ''}</span></span></li>`;
    }).join('');
  }
  function go(n, focus = true) {
    st.step = n;
    $$('[data-step]').forEach(s => { s.hidden = +s.dataset.step !== n; });
    renderSteps();
    back.textContent = 'Back';
    next.textContent = n === 1 ? 'Next' : n === 2 ? 'Start Tailoring' : 'Save roadmap';
    document.title = `${LABELS[n - 1]}, step ${n} of 3 | Google Skills (playground)`;
    if (n === 2) enterStep2();
    if (n === 3) enterStep3();
    updateNext();
    if (focus) { const h = $(`#h-${n}`); h.focus(); R.say(`Step ${n} of 3: ${h.textContent}`, { toast: false }); window.scrollTo({ top: 0 }); }
  }
  function updateNext() {
    const blocked = st.step === 2 && !st.roles.length;
    next.setAttribute('aria-disabled', blocked);
    hint.hidden = !blocked;
    next.setAttribute('aria-describedby', blocked ? 'next-hint' : '');
    if (!blocked) next.removeAttribute('aria-describedby');
  }

  /* ---------- Step 1 ---------- */
  const goal = $('#goal'), goalErr = $('#goal-err');
  goal.value = st.goal;
  $('#suggestions').innerHTML = ROLE_SUGGESTIONS.map(s => `<li><button type="button" class="rm-chip" data-s="${esc(s)}">${esc(s)}</button></li>`).join('');
  $('#suggestions').addEventListener('click', e => {
    const b = e.target.closest('[data-s]'); if (!b) return;
    goal.value = b.dataset.s; st.goal = goal.value; goalErr.hidden = true; goal.removeAttribute('aria-invalid'); goal.focus();
  });
  goal.addEventListener('input', () => { st.goal = goal.value; if (goal.value.trim()) { goalErr.hidden = true; goal.removeAttribute('aria-invalid'); } });

  /* ---------- Step 2 ---------- */
  const chips = $('#role-chips'), search = $('#role-search'), results = $('#role-results');
  function enterStep2() {
    const g = st.goal.trim();
    if (!st.rolesTouched && st.prefillFor !== g) { st.roles = suggestRoles(g); st.prefillFor = g; }
    $('#stage').value = st.stage; setSlider();
    renderRoles(); renderSources();
  }
  function renderRoles(focusName) {
    const base = ROLES.slice(0, 8).map(r => r.name);
    const all = [...new Set([...st.roles, ...base])];
    chips.innerHTML = all.map(n => {
      const on = st.roles.includes(n);
      return `<li><button type="button" class="rm-chip" aria-pressed="${on}" data-r="${esc(n)}">${on ? '<span class="ms" aria-hidden="true">check</span>' : ''}${esc(n)}</button></li>`;
    }).join('');
    if (focusName) { const b = [...chips.querySelectorAll('[data-r]')].find(x => x.dataset.r === focusName); (b || search).focus(); }
    updateNext();
  }
  chips.addEventListener('click', e => {
    const b = e.target.closest('[data-r]'); if (!b) return;
    const n = b.dataset.r;
    st.rolesTouched = true;
    st.roles = st.roles.includes(n) ? st.roles.filter(x => x !== n) : [...st.roles, n];
    renderRoles(n);
    R.say(`${n} ${st.roles.includes(n) ? 'selected' : 'removed'}. ${st.roles.length} selected.`, { toast: false });
  });

  const isLink = v => /^https?:\/\/\S+$/i.test(v.trim());
  function addLink(v) {
    const url = v.trim();
    if (!st.links.includes(url)) st.links.push(url);
    search.value = ''; renderResults(); renderSources(); search.focus();
    R.say('Source added', { toast: false });
  }
  function addRole(n) {
    st.rolesTouched = true; if (!st.roles.includes(n)) st.roles.push(n);
    search.value = ''; renderResults(); renderRoles(); search.focus();
    R.say(`${n} added. ${st.roles.length} roles selected.`, { toast: false });
  }
  function renderResults() {
    const q = search.value.trim();
    if (!q) { results.hidden = true; results.innerHTML = ''; return; }
    let items;
    if (isLink(q)) items = [`<li><button type="button" class="rm-result" data-link="1"><span class="ms" aria-hidden="true">link</span>Add this link as a source</button></li>`];
    else {
      const ql = q.toLowerCase();
      items = ROLES.filter(r => !st.roles.includes(r.name) && (r.name + ' ' + r.kw).toLowerCase().includes(ql))
        .map(r => `<li><button type="button" class="rm-result" data-add="${esc(r.name)}"><span class="ms" aria-hidden="true">add</span>${esc(r.name)}</button></li>`);
      if (!roleByName(q)) items.push(`<li><button type="button" class="rm-result" data-add="${esc(q)}"><span class="ms" aria-hidden="true">add</span>Add "${esc(q)}" as a custom role</button></li>`);
    }
    results.innerHTML = items.join(''); results.hidden = false;
  }
  search.addEventListener('input', renderResults);
  search.addEventListener('keydown', e => {
    if (e.key === 'Escape') { search.value = ''; renderResults(); }
    if (e.key === 'Enter') { e.preventDefault(); const f = results.querySelector('button'); if (f) f.click(); }
  });
  search.addEventListener('paste', e => {
    const t = (e.clipboardData || window.clipboardData)?.getData('text') || '';
    if (isLink(t)) { e.preventDefault(); addLink(t); }
  });
  results.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.link) addLink(search.value); else addRole(b.dataset.add);
  });

  function renderSources() {
    $('#sources').hidden = !st.links.length;
    $('#source-chips').innerHTML = st.links.map((l, i) => `<li class="rm-chip rm-chip-x"><span class="rm-link-text" title="${esc(l)}">${esc(l.replace(/^https?:\/\//i, ''))}</span><button type="button" data-rl="${i}" aria-label="Remove source ${esc(l)}"><span class="ms" aria-hidden="true">close</span></button></li>`).join('');
  }
  $('#source-chips').addEventListener('click', e => {
    const b = e.target.closest('[data-rl]'); if (!b) return;
    st.links.splice(+b.dataset.rl, 1); renderSources(); search.focus(); R.say('Source removed', { toast: false });
  });

  $('#stage').addEventListener('change', e => { st.stage = e.target.value; });
  const slider = $('#timeline'), out = $('#tl-out');
  $('.rm-ticks').innerHTML = STOPS.map(s => `<span>${s}</span>`).join('');
  function setSlider() {
    slider.value = st.tl;
    out.textContent = STOPS[st.tl];
    slider.setAttribute('aria-valuetext', STOPS[st.tl]);
    $('#slider').style.setProperty('--p', st.tl / 4);
  }
  slider.addEventListener('input', () => { st.tl = +slider.value; setSlider(); });

  /* ---------- Step 3 ---------- */
  function enterStep3() {
    const primary = st.roles[0];
    const key = genGaps(primary).map(g => g.skill).join('|');
    if (!st.gaps.length || st.gapsFor !== key) {
      // Skill list for this role differs from what was saved, so rebuild it
      if (!(existing && st.gaps.length && existing.roles[0] === primary)) { st.gaps = genGaps(primary); applyUploadEffects(); }
      st.gapsFor = key;
    }
    renderKinds(); renderFiles(); renderGapsTable(); updateTailor();
    $('#gaps-note').textContent = st.roles.length > 1 ? `Showing gaps for your first selected role, ${primary}.` : '';
  }
  function renderKinds() {
    $('#kinds').innerHTML = KINDS.map(k => {
      const added = st.uploads.some(u => u.kind === k);
      return `<li><button type="button" class="rm-chip${added ? ' added' : ''}${st.kind === k ? ' current' : ''}" data-k="${k}" aria-pressed="${st.kind === k}">${added ? '<span class="ms" aria-hidden="true">check</span>' : ''}${k}<span class="rm-sr">${added ? ', file added' : ', no file yet'}</span></button></li>`;
    }).join('');
    $('#kind-now').textContent = st.kind;
  }
  $('#kinds').addEventListener('click', e => {
    const b = e.target.closest('[data-k]'); if (!b) return;
    st.kind = b.dataset.k; renderKinds();
    $(`#kinds [data-k="${st.kind}"]`).focus();
    R.say(`New files will be saved as ${st.kind}`, { toast: false });
  });

  function renderFiles() {
    $('#files').innerHTML = st.uploads.map((u, i) => `<li><span class="ms" aria-hidden="true">description</span><span class="rm-fname">${esc(u.name)}</span><span class="rm-kind">${esc(u.kind)}</span><button type="button" class="icon-btn" data-rf="${i}" aria-label="Remove ${esc(u.name)}"><span class="ms" aria-hidden="true">close</span></button></li>`).join('');
    $('#files').hidden = !st.uploads.length;
  }
  $('#files').addEventListener('click', e => {
    const b = e.target.closest('[data-rf]'); if (!b) return;
    const [u] = st.uploads.splice(+b.dataset.rf, 1);
    applyUploadEffects(); renderKinds(); renderFiles(); renderGapsTable(); updateTailor();
    R.say(`Removed ${u.name}`);
    ($('#files button') || $('#choose')).focus();
  });
  function kindFor(name) {
    if (/transcript/i.test(name)) return 'Transcript';
    if (/syllab/i.test(name)) return 'Syllabus';
    if (/job|posting|description|\bjd\b/i.test(name)) return 'Job Descriptions';
    if (/resume|\bcv\b/i.test(name)) return 'Resume';
    return st.kind;
  }
  function addFiles(fileList) {
    const added = [], skipped = [];
    [...fileList].forEach(f => {
      const ext = f.name.split('.').pop().toLowerCase();
      if (!OK_EXT.includes(ext)) { skipped.push(f.name); return; }
      const kind = kindFor(f.name);
      if (!st.uploads.some(u => u.name === f.name && u.kind === kind)) { st.uploads.push({ name: f.name, kind }); added.push(f.name); }
    });
    applyUploadEffects(); renderKinds(); renderFiles(); renderGapsTable(); updateTailor();
    R.say((added.length ? `Added ${added.length} file${added.length > 1 ? 's' : ''}. ` : '') + (skipped.length ? `Skipped ${skipped.join(', ')}: type not accepted.` : ''));
  }
  const fileInput = $('#file-input'), drop = $('#drop');
  $('#choose').addEventListener('click', () => { fileInput.value = ''; fileInput.click(); });
  fileInput.addEventListener('change', () => addFiles(fileInput.files));
  ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => addFiles(e.dataTransfer.files));

  function updateTailor() {
    const p = tailorPct();
    $('#tailor-bar').setAttribute('aria-valuenow', p);
    $('#tailor-bar i').style.width = p + '%';
    $('#tailor-pct').textContent = p + '%';
  }
  function renderGapsTable() { R.renderGaps($('#gaps'), { role: st.roles[0], gaps: st.gaps, onChange: () => {} }); }

  /* ---------- Navigation ---------- */
  function save() {
    const g = st.goal.trim();
    const item = {
      ...existing,
      id: existing ? existing.id : R.uid(), title: g, targetType: targetType(g),
      roles: st.roles, stage: st.stage, timeline: STOPS[st.tl], links: st.links,
      uploads: st.uploads, gaps: st.gaps, updatedAt: new Date().toISOString(),
    };
    R.upsert(item);
    R.flash(`Saved ${g}`);
    location.href = 'roadmaps.html';
  }
  $('#flow').addEventListener('submit', e => {
    e.preventDefault();
    if (st.step === 1) {
      if (!goal.value.trim()) { goalErr.hidden = false; goal.setAttribute('aria-invalid', 'true'); goal.focus(); return; }
      st.goal = goal.value.trim(); go(2);
    } else if (st.step === 2) {
      if (!st.roles.length) { R.say('Select at least one target role to continue.'); chips.querySelector('button')?.focus(); return; }
      go(3);
    } else save();
  });
  back.addEventListener('click', () => { if (st.step === 1) location.href = existing ? 'roadmap-view.html?id=' + encodeURIComponent(existing.id) : 'roadmaps.html'; else go(st.step - 1); });

  if (existing) { $('#page-h1').textContent = 'Edit roadmap'; }
  go(1, false);
})();
