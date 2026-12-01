// Google Skills: Build a roadmap playground
// Screen 1 goals (target role, ready by, time per week), screen 2 journey uploads, screen 3 strengths and gaps.
// Mock only. Uploads record file names and a kind guessed from the name. Nothing is parsed or saved.
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- MOCK DATA ---------- */
  // demand: mock share of employers who ask for the skill (0 to 100)
  // source: the document where the skill shows up. Only Resume counts as "have"; other documents raise the level.
  const ROLES = {
    'Associate Product Manager': [
      { skill: 'Product sense', demand: 93, source: 'Resume' },
      { skill: 'Metrics and analytics', demand: 90, source: 'Transcript' },
      { skill: 'SQL', demand: 87, source: 'Transcript' },
      { skill: 'A/B testing', demand: 84, source: 'Syllabus' },
      { skill: 'User research', demand: 81, source: 'Syllabus' },
      { skill: 'Prioritization frameworks', demand: 76, source: 'Resume' },
      { skill: 'Technical fluency', demand: 71, source: 'Transcript' },
      { skill: 'Written communication', demand: 66, source: 'Resume' },
    ],
    'Data analyst': [
      { skill: 'SQL', demand: 92, source: 'Resume' },
      { skill: 'Data visualization', demand: 88, source: 'Resume' },
      { skill: 'Statistics', demand: 84, source: 'Transcript' },
      { skill: 'Python', demand: 81, source: 'Syllabus' },
      { skill: 'Excel', demand: 76, source: 'Resume' },
      { skill: 'Experiment design', demand: 70, source: 'Transcript' },
      { skill: 'Communication', demand: 65, source: 'Resume' },
    ],
    'Product manager': [
      { skill: 'Roadmapping', demand: 88, source: 'Resume' },
      { skill: 'User research', demand: 85, source: 'Syllabus' },
      { skill: 'Stakeholder communication', demand: 80, source: 'Resume' },
      { skill: 'Experiment design', demand: 74, source: 'Transcript' },
      { skill: 'SQL', demand: 70, source: 'Transcript' },
      { skill: 'Market analysis', demand: 66, source: 'Syllabus' },
      { skill: 'Presentation skills', demand: 62, source: 'Resume' },
    ],
    'Cloud engineer': [
      { skill: 'Cloud networking', demand: 90, source: 'Transcript' },
      { skill: 'Infrastructure as code', demand: 86, source: 'Syllabus' },
      { skill: 'Linux administration', demand: 79, source: 'Resume' },
      { skill: 'Kubernetes', demand: 75, source: 'Resume' },
      { skill: 'Security basics', demand: 72, source: 'Syllabus' },
      { skill: 'Scripting (Bash)', demand: 68, source: 'Resume' },
      { skill: 'Monitoring', demand: 60, source: 'Transcript' },
    ],
    'Machine learning engineer': [
      { skill: 'Python', demand: 94, source: 'Syllabus' },
      { skill: 'Model evaluation', demand: 87, source: 'Transcript' },
      { skill: 'Deep learning', demand: 80, source: 'Syllabus' },
      { skill: 'Data pipelines', demand: 74, source: 'Resume' },
      { skill: 'Linear algebra', demand: 69, source: 'Transcript' },
      { skill: 'SQL', demand: 63, source: 'Resume' },
      { skill: 'Software testing', demand: 58, source: 'Resume' },
    ],
  };
  // Used for any role typed in by hand.
  const GENERIC = [
    { skill: 'Communication', demand: 85, source: 'Resume' },
    { skill: 'Data analysis', demand: 82, source: 'Transcript' },
    { skill: 'Project management', demand: 78, source: 'Resume' },
    { skill: 'Excel', demand: 74, source: 'Syllabus' },
    { skill: 'Problem solving', demand: 70, source: 'Resume' },
    { skill: 'Presentation skills', demand: 66, source: 'Transcript' },
    { skill: 'Research methods', demand: 60, source: 'Syllabus' },
  ];
  const READY_PRESETS = ['2 weeks', '1 month', '2–3 months', '6 months or more', 'No set date, just exploring'];
  const TIME_PRESETS = ['1–2 hours', '3–5 hours', '6–10 hours', '10+ hours'];
  const DOC_KINDS = ['resume', 'transcript', 'syllabus', 'other'];

  /* ---------- State ---------- */
  const state = {
    step: 1,
    reached: 1,
    role: '',
    jobText: '',        // pasted job description (optional)
    docs: { resume: '', transcript: '', syllabus: '', other: '' }, // file name per kind; "other" can hold several
  };

  const screens = $$('.rn-screen');

  /* ---------- Helpers ---------- */
  // Typed roles (for example "Google APM") get the closest skill set by keyword. Order matters: first match wins.
  const PROFILE_RULES = [
    { re: /\bapm\b|associate product/i, key: 'Associate Product Manager' },
    { re: /product/i, key: 'Product manager' },
    { re: /data|analyst|analytics/i, key: 'Data analyst' },
    { re: /cloud|devops|sre|infrastructure|platform/i, key: 'Cloud engineer' },
    { re: /machine|\bml\b|\bai\b|deep learning/i, key: 'Machine learning engineer' },
  ];
  function skillsFor(role) {
    if (ROLES[role]) return ROLES[role];
    const hit = PROFILE_RULES.find(r => r.re.test(role || ''));
    return hit ? ROLES[hit.key] : GENERIC;
  }
  function uploaded() { return new Set(DOC_KINDS.filter(k => state.docs[k])); }
  function todayISO() {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  /* ---------- Navigation between screens ---------- */
  const stepBtns = $$('.rn-step-btn');
  function renderStepper() {
    stepBtns.forEach(btn => {
      const n = Number(btn.dataset.goto);
      btn.classList.toggle('is-current', n === state.step);
      btn.classList.toggle('is-done', n < state.step);
      if (n === state.step) btn.setAttribute('aria-current', 'step'); else btn.removeAttribute('aria-current');
      btn.disabled = n > state.reached;
    });
  }
  stepBtns.forEach(b => b.addEventListener('click', () => goTo(Number(b.dataset.goto))));

  function goTo(n) {
    if (n > state.reached) return;
    state.step = n;
    screens.forEach(s => { s.hidden = Number(s.dataset.step) !== n; });
    renderStepper();
    if (n === 3) renderStrengths();
    window.scrollTo({ top: 0, behavior: 'auto' });
    const h = $(`.rn-screen[data-step="${n}"] .rn-title`);
    if (h) h.focus({ preventScroll: true });
  }

  $$('[data-back-to]').forEach(b => b.addEventListener('click', () => {
    const n = Number(b.dataset.backTo);
    if (n === 1) $('#role-search').focus();
    goTo(n);
  }));

  /* ---------- Screen 1: goals ---------- */
  const roleWrap = $('#role-chip-wrap');
  const search = $('#role-search');
  const suggest = $('#role-suggest');

  function renderRole() {
    roleWrap.innerHTML = state.role
      ? `<button type="button" class="rn-chip" data-clear aria-label="Remove ${esc(state.role)}"><span class="ms" aria-hidden="true">check</span>${esc(state.role)}<span class="ms rn-x" aria-hidden="true">close</span></button>`
      : '';
    refreshGoals();
  }

  function roleSuggestions(q) {
    const t = q.trim();
    if (!t) return [];
    const lower = t.toLowerCase();
    const items = Object.keys(ROLES)
      .filter(r => r.toLowerCase().includes(lower) && r !== state.role)
      .map(r => ({ label: r, value: r }));
    const exact = Object.keys(ROLES).some(r => r.toLowerCase() === lower);
    if (!exact) items.push({ label: `Use "${t}" as your role`, value: t });
    return items;
  }

  function renderSuggest() {
    const items = roleSuggestions(search.value);
    suggest.hidden = items.length === 0;
    search.setAttribute('aria-expanded', String(items.length > 0));
    suggest.innerHTML = items.map(it => `<li role="presentation"><button type="button" role="option" data-value="${esc(it.value)}">${esc(it.label)}</button></li>`).join('');
  }

  function pickRole(value) {
    state.role = value;
    search.value = '';
    renderSuggest();
    renderRole();
  }

  search.addEventListener('input', renderSuggest);
  search.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const first = suggest.querySelector('button');
      if (first) pickRole(first.dataset.value);
    } else if (e.key === 'Escape') {
      search.value = '';
      renderSuggest();
    }
  });
  suggest.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) pickRole(b.dataset.value);
  });
  roleWrap.addEventListener('click', e => {
    if (!e.target.closest('[data-clear]')) return;
    state.role = '';
    renderRole();
    search.focus();
  });

  // Ready by and time per week: a preset radio, or the small Custom button that reveals an input.
  const readyBtn = $('#ready-custom-btn');
  const readyBox = $('#ready-custom');
  const readyDate = $('#ready-date');
  const readyError = $('#ready-error');
  const timeBtn = $('#time-custom-btn');
  const timeBox = $('#time-custom');
  const timeHours = $('#time-hours');
  const timeError = $('#time-error');
  readyDate.min = todayISO();

  function checkedValue(name) {
    const el = document.querySelector(`input[name="${name}"]:checked`);
    return el ? el.value : '';
  }

  function readyIsCustom() { return readyBtn.getAttribute('aria-pressed') === 'true'; }
  function timeIsCustom() { return timeBtn.getAttribute('aria-pressed') === 'true'; }

  function readyValid() {
    if (!readyIsCustom()) return !!checkedValue('ready');
    return !!readyDate.value && readyDate.value >= todayISO();
  }

  function timeValid() {
    if (!timeIsCustom()) return !!checkedValue('time'); // a preset must be picked
    const n = Number(timeHours.value);
    return timeHours.value !== '' && Number.isFinite(n) && n >= 1 && n <= 80;
  }

  // Switch Custom on or off. Turning Custom on clears the presets. Turning it off puts back "1 month" if nothing is chosen.
  function setCustom(which, on) {
    const btn = which === 'ready' ? readyBtn : timeBtn;
    const box = which === 'ready' ? readyBox : timeBox;
    btn.setAttribute('aria-pressed', String(on));
    box.hidden = !on;
    if (on) $$(`input[name="${which}"]`).forEach(r => { r.checked = false; });
    else if (which === 'ready' && !checkedValue('ready')) $('input[name="ready"][value="1 month"]').checked = true;
    refreshGoals();
  }

  readyBtn.addEventListener('click', () => setCustom('ready', !readyIsCustom()));
  timeBtn.addEventListener('click', () => setCustom('time', !timeIsCustom()));
  // Picking a preset turns Custom off without touching the preset the user just chose.
  $$('input[name="ready"]').forEach(r => r.addEventListener('change', () => {
    readyBtn.setAttribute('aria-pressed', 'false');
    readyBox.hidden = true;
    refreshGoals();
  }));
  $$('input[name="time"]').forEach(r => r.addEventListener('change', () => {
    timeBtn.setAttribute('aria-pressed', 'false');
    timeBox.hidden = true;
    refreshGoals();
  }));
  readyDate.addEventListener('input', refreshGoals);
  timeHours.addEventListener('input', refreshGoals);

  function refreshGoals() {
    readyError.hidden = !(readyIsCustom() && readyDate.value && !readyValid());
    timeError.hidden = !(timeIsCustom() && timeHours.value !== '' && !timeValid());
    $('#to-journey').disabled = !(state.role && readyValid() && timeValid());
  }

  $('#to-journey').addEventListener('click', () => {
    if ($('#to-journey').disabled) return;
    state.reached = Math.max(state.reached, 2);
    goTo(2);
  });

  /* ---------- Screen 2: journey uploads ---------- */
  const fileResume = $('#file-resume');
  const fileOther = $('#file-other');
  let pendingKind = '';

  function docRow(kind) { return document.querySelector(`.rn-doc[data-kind="${kind}"]`); }

  function renderDocs() {
    DOC_KINDS.forEach(kind => {
      const row = docRow(kind);
      if (!row) return;
      const name = state.docs[kind];
      row.classList.toggle('is-on', !!name);
      row.querySelector('[data-file]').textContent = name;
      // Uploaded files show View and delete. Other documents can still add more files.
      row.querySelector('[data-upload]').hidden = !!name && kind !== 'other';
      row.querySelector('[data-upload]').textContent = kind === 'other' && name ? 'Add more' : 'Upload';
      row.querySelector('[data-view]').hidden = !name;
      row.querySelector('[data-remove]').hidden = !name;
    });
    const missing = !state.docs.resume;
    $('#resume-gate').hidden = !missing;
    $('#to-strengths').disabled = missing;
  }

  function setDoc(kind, name) {
    if (kind === 'other') state.docs.other = state.docs.other ? state.docs.other + ', ' + name : name;
    else state.docs[kind] = name;
    renderDocs();
  }

  function clearDoc(kind) {
    state.docs[kind] = '';
    $('#preview-note').hidden = true;
    renderDocs();
  }

  $$('.rn-doc').forEach(row => {
    const kind = row.dataset.kind;
    row.querySelector('[data-upload]').addEventListener('click', () => {
      if (kind === 'resume') { fileResume.click(); return; }
      pendingKind = kind;
      fileOther.click();
    });
    row.querySelector('[data-remove]').addEventListener('click', () => clearDoc(kind));
  });
  $$('[data-view]').forEach(b => b.addEventListener('click', () => { $('#preview-note').hidden = false; }));

  fileResume.addEventListener('change', e => {
    const f = e.target.files[0];
    if (f) setDoc('resume', f.name);
    e.target.value = '';
  });
  fileOther.addEventListener('change', e => {
    const names = [...e.target.files].map(f => f.name);
    if (names.length && pendingKind) {
      if (pendingKind === 'other') names.forEach(n => setDoc('other', n));
      else setDoc(pendingKind, names[0]);
    }
    e.target.value = '';
    pendingKind = '';
  });

  // Dropping files on the journey screen: the first file goes to the resume if it is missing, otherwise by its name.
  const journey = $('[data-step="2"]');
  ['dragenter', 'dragover'].forEach(ev => journey.addEventListener(ev, e => e.preventDefault()));
  journey.addEventListener('drop', e => {
    e.preventDefault();
    [...e.dataTransfer.files].forEach(f => {
      let kind;
      if (!state.docs.resume || /resume|\bcv\b/i.test(f.name)) kind = 'resume';
      else if (/transcript/i.test(f.name)) kind = 'transcript';
      else if (/syllab/i.test(f.name)) kind = 'syllabus';
      else kind = 'other';
      if (kind === 'other') setDoc('other', f.name); else setDoc(kind, f.name);
    });
  });

  $('#to-strengths').addEventListener('click', () => {
    if ($('#to-strengths').disabled) return;
    state.reached = Math.max(state.reached, 3);
    goTo(3);
  });

  /* ---------- Screen 3: strengths and gaps ---------- */
  // Skills you have come from the resume only. Other documents raise your level on the skills to learn.
  function levelFor(up) {
    let level = 20;
    if (up.has('transcript')) level += 20;
    if (up.has('syllabus')) level += 20;
    if (state.jobText.trim()) level += 10;
    return Math.min(level, 90);
  }

  // The job title comes from the top of the pasted job description. Section headings such as "About Google"
  // are skipped, and a line with a job-title word (intern, manager, analyst...) is preferred.
  // With no usable line, the role the user picked or typed is used.
  function targetTitle() {
    // TEMPORARY (mock): the Google software engineer example always reads "Google Software Engineer".
    if (/google/i.test(state.jobText) && /software engineer/i.test(state.jobText)) return 'Google Software Engineer';
    const SECTION = /^(about|overview|job description|description|responsibilities|qualifications|minimum|preferred|what you|who you|the role|in this role|our mission)/i;
    const TITLE_WORD = /\b(intern|internship|manager|engineer|analyst|scientist|specialist|associate|designer|director|lead|developer|coordinator|researcher|consultant)\b/i;
    const lines = state.jobText.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 10)
      .filter(l => l.length <= 80 && !SECTION.test(l) && !/:$/.test(l));
    const pick = lines.find(l => TITLE_WORD.test(l)) || lines[0];
    return pick || state.role || 'your target role';
  }

  function renderStrengths() {
    const role = targetTitle();
    const skills = skillsFor(state.role).slice().sort((a, b) => b.demand - a.demand);
    const up = uploaded();
    const haveSkills = skills.filter(s => s.source === 'Resume');
    const learnSkills = skills.filter(s => s.source !== 'Resume');
    const level = levelFor(up);

    $('#target-name').textContent = role;
    $('#summary-line').textContent = `You already show ${haveSkills.length} of the ${skills.length} skills employers most often ask for. Here's what to focus on next.`;

    $('#learn-list').innerHTML = learnSkills.map((s, i) => {
      // Tag rule (mock): very high demand is "High demand"; mid-demand skills stand out when a class or job description is uploaded.
      const tag = s.demand >= 80
        ? '<span class="rn-tag"><span class="ms" aria-hidden="true">local_fire_department</span>High demand</span>'
        : (state.jobText.trim() && s.demand >= 70 ? '<span class="rn-tag"><span class="ms" aria-hidden="true">star</span>Stands out</span>' : '');
      const open = i === 0;
      return `<li class="rn-item${open ? ' is-open' : ''}">
        <button type="button" class="rn-item-head" aria-expanded="${open}" aria-controls="learn-body-${i}" data-toggle="${i}">
          <span class="rn-rank">#${i + 1}</span>
          <span class="rn-item-name">${esc(s.skill)}</span>
          ${tag}
          <span class="ms rn-chev" aria-hidden="true">expand_more</span>
        </button>
        <div class="rn-item-body" id="learn-body-${i}" ${open ? '' : 'hidden'}>
          <p>${s.demand}% of employers hiring for ${esc(role)} roles ask for this skill</p>
          <div class="rn-level">
            <span>Your level:</span>
            <div class="rn-level-track" role="img" aria-label="Your level ${level} percent"><span style="width:${level}%"></span></div>
          </div>
        </div>
      </li>`;
    }).join('');

    $('#have-list').innerHTML = haveSkills.map(s =>
      `<li class="rn-have-item"><span>${esc(s.skill)}</span><span class="ms" aria-hidden="true">open_in_new</span></li>`).join('');
  }

  $('#learn-list').addEventListener('click', e => {
    const b = e.target.closest('[data-toggle]');
    if (!b) return;
    const item = b.closest('.rn-item');
    const body = item.querySelector('.rn-item-body');
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open));
    item.classList.toggle('is-open', open);
    body.hidden = !open;
  });

  $('#save').addEventListener('click', () => { $('#saved-msg').hidden = false; });

  $('#job-text').addEventListener('input', e => { state.jobText = e.target.value; });

  /* ---------- Initial state ---------- */
  renderRole();
  renderSuggest();
  renderDocs();
  refreshGoals();
  renderStepper();
  goTo(1);
  // Interview Lens / JD overlay: expose the values already collected by this form.
  mountJobDescription({ pickRole, selection: () => ({ role: state.role,
    timeline: readyIsCustom() ? readyDate.value : checkedValue('ready'),
    hours: timeIsCustom() ? timeHours.value + ' hours' : checkedValue('time') }),
    podSkills: role => skillsFor(role).map(s => ({ name: s.skill, pct: s.demand, have: s.source === 'Resume', lvl: s.source === 'Resume' ? 1 : levelFor(uploaded()) / 100 })) });
})();
