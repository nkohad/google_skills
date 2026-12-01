(() => {
  const Lens = window.InterviewLens;
  const { escape, icon } = Lens;
  const lab = InterviewLabs.find(entry => entry.id === new URLSearchParams(location.search).get('id'));
  const $ = id => document.getElementById(id);
  const plan = Lens.roadmap.href;
  $('plan-link').href = plan;
  if (!lab) {
    $('instructions').innerHTML = '<h1>Lab unavailable</h1><a href="' + escape(plan) + '">Back to my plan</a>';
    return;
  }
  const student = Lens.profile();
  const hasLens = Boolean(lab.lens && student.role === lab.roadmapRole);
  const ui = () => Lens.state(lab.id);
  const save = patch => Lens.save(lab.id, patch);
  const copyValues = new Map();
  document.title = lab.title + ' | Google Skills';
  $('bar-title').textContent = lab.title;
  $('lab-controls').hidden = false;
  $('workspace').classList.toggle('with-lens', hasLens);

  function copyButton(key, value, label, withText = false) {
    copyValues.set(key, value);
    return '<button type="button" class="copy-button" data-copy="' + escape(key) + '" aria-label="Copy ' + escape(label) + '">' +
      icon('content_copy') + (withText ? '<span>Copy</span>' : '') + '</button>';
  }

  async function copy(button) {
    const value = copyValues.get(button.dataset.copy);
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const field = document.createElement('textarea');
      field.className = 'clipboard-field';
      field.value = value;
      document.body.append(field);
      field.select();
      const success = document.execCommand('copy');
      field.remove();
      button.focus({ preventScroll: true });
      if (!success) { Flow.toast('Select the text to copy it manually.'); return; }
    }
    if (!button.dataset.original) button.dataset.original = button.innerHTML;
    button.innerHTML = icon('check') + '<span>Copied</span>';
    button.setAttribute('aria-label', 'Copied');
    Flow.toast('Copied');
    clearTimeout(button.copyTimeout);
    button.copyTimeout = setTimeout(() => {
      button.innerHTML = button.dataset.original;
      button.setAttribute('aria-label', button.dataset.copyLabel);
    }, 2000);
  }

  const sections = [['overview', 'Overview'], ['objectives', 'Objectives'], ['setup', 'Setup and requirements'],
    ...lab.tasks.map((task, i) => ['task-' + (i + 1), 'Task ' + (i + 1) + '. ' + task.title]), ['congratulations', 'Congratulations']];
  const credentials = [['Username', 'maya@example.test'], ['Password', 'demo-session-45'], ['Project ID', 'skills-lab-demo']];
  $('details').innerHTML = '<a class="back-plan" href="' + escape(plan) + '">' + icon('arrow_back') + 'My roadmap</a>' +
    '<section><h2>Lab details</h2><div class="lab-meta">' + icon('schedule') + lab.minutes + ' minutes</div><div class="lab-meta">' +
    icon('signal_cellular_alt') + escape(lab.level) + '</div></section>' +
    '<nav aria-label="Table of contents"><h2>Contents</h2>' + sections.map(([id, title]) =>
      '<a href="#' + id + '">' + escape(title) + '</a>').join('') + '</nav>' +
    '<details class="credentials" open><summary>Mock credentials</summary>' + credentials.map(([label, value]) =>
      '<div><small>' + label + '</small><p><code>' + value + '</code>' + copyButton(label, value, label) + '</p></div>').join('') + '</details>';

  const hint = hasLens && lab.lens.hint;
  function taskMarkup(task, i) {
    const number = i + 1;
    return '<section id="task-' + number + '" tabindex="-1"><h2>Task ' + number + '. ' + escape(task.title) + '</h2><p>' +
      escape(task.description) + '</p><div class="code-sample">' + copyButton('task-' + number, task.code, 'Task ' + number + ' example') +
      '<pre><code>' + escape(task.code) + '</code></pre></div>' +
      (hint && hint.task === number ? '<div class="inline-hint" id="inline-hint">' + icon('forum') + '<span>' + escape(hint.text) +
        ' · <button class="text-link" id="see-questions">See questions</button></span></div>' : '') +
      '<button type="button" data-check="' + number + '" class="btn btn-outlined check-task">Check my progress</button></section>';
  }
  function instructions() {
    const current = ui();
    if (current.completed) {
      const summary = current.checked.length === lab.tasks.length
        ? 'You finished all ' + lab.tasks.length + ' tasks.'
        : current.checked.length + ' of ' + lab.tasks.length + ' tasks checked.';
      $('instructions').innerHTML = '<section class="complete-summary"><span class="success-icon">' + icon('check_circle') +
        '</span><h1>Lab complete</h1><p>' + escape(lab.title) + '</p><p>' + summary + '</p>' +
        '<a class="back-plan" href="' + escape(plan) + '">' + icon('arrow_back') + 'My roadmap</a></section>';
      $('details').querySelector('nav').hidden = true;
      return;
    }
    $('instructions').innerHTML = '<header class="lab-hero"><span class="lab-kind">' + icon('science') + 'Lab</span><h1>' + escape(lab.title) +
      '</h1><div class="hero-meta"><span>' + icon('schedule') + lab.minutes + ' minutes</span><span>' + icon('signal_cellular_alt') + escape(lab.level) +
      '</span></div></header><section id="overview"><h2>Overview</h2><p>' + escape(lab.overview) + '</p>' +
      (lab.architecture ? '<div class="architecture">' + lab.architecture.map(([symbol, label]) =>
        '<span>' + icon(symbol) + escape(label) + '</span>').join(icon('arrow_forward')) + '</div>' : '') + '</section>' +
      '<section id="objectives"><h2>Objectives</h2><ul>' + lab.objectives.map(o => '<li>' + escape(o) + '</li>').join('') + '</ul></section>' +
      '<section id="setup"><h2>Setup and requirements</h2><p>' + escape(lab.setup) + '</p></section>' + lab.tasks.map(taskMarkup).join('') +
      '<section id="congratulations"><h2>Congratulations</h2><p>' + escape(lab.congratulations) + '</p><button class="btn btn-outlined" id="finish">End Lab</button></section>';
    current.checked.forEach(markChecked);
  }
  function markChecked(number) {
    const button = document.querySelector('[data-check="' + number + '"]');
    if (!button) return;
    button.innerHTML = icon('check_circle') + 'Progress checked';
    button.disabled = true;
    button.classList.add('checked');
  }

  function refreshTimer() {
    const current = ui();
    const remaining = current.endsAt ? Math.max(0, Math.ceil((current.endsAt - Date.now()) / 1000)) : lab.minutes * 60;
    $('timer').textContent = Math.floor(remaining / 60).toString().padStart(2, '0') + ':' + (remaining % 60).toString().padStart(2, '0');
    $('timer').hidden = $('end').hidden = current.completed;
    $('start').hidden = current.completed || Boolean(current.endsAt);
    $('completed-tag').hidden = !current.completed;
    if (current.endsAt && !remaining && !current.completed) finish();
  }
  function finish() {
    save({ completed: true, panel: 'wrapup', endsAt: null });
    instructions();
    refreshTimer();
    if (hasLens) panel.render(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  const panel = hasLens && window.createInterviewPanel({ lab, student, copyButton });
  $('start').onclick = () => { save({ endsAt: Date.now() + lab.minutes * 60000 }); refreshTimer(); $('end').focus(); };
  $('end').onclick = finish;
  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.copy) {
      if (!button.dataset.copyLabel) button.dataset.copyLabel = button.getAttribute('aria-label');
      copy(button);
    }
    if (button.dataset.check) {
      const number = Number(button.dataset.check);
      save({ checked: [...new Set([...ui().checked, number])] });
      markChecked(number);
      Flow.toast('Task ' + number + ' checked');
    }
    if (button.id === 'finish') finish();
    if (button.id === 'see-questions') panel.openHint();
  });
  function sync() {
    instructions();
    if (hasLens) panel.render();
    refreshTimer();
  }
  sync();
  setInterval(refreshTimer, 1000);
  window.addEventListener('pageshow', event => { if (event.persisted) sync(); });
})();
