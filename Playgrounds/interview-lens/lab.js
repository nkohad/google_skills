(() => {
  const Lens = window.InterviewLens;
  const { escape, icon } = Lens;
  const lab = InterviewLabs.find(entry => entry.id === new URLSearchParams(location.search).get('id'));
  const $ = id => document.getElementById(id);
  const plan = Lens.roadmap.href;
  $('plan-link').href = plan;
  if (!lab) {
    document.body.classList.add('unavailable');
    $('hero').remove();
    $('plan-link').textContent = 'Google Skills';
    $('instructions').innerHTML = '<h1>Lab unavailable</h1><a href="' + escape(plan) + '">Back to my plan</a>';
    return;
  }
  const student = Lens.profile();
  const hasLens = Boolean(lab.lens && student.role === lab.roadmapRole);
  const ui = () => Lens.state(lab.id);
  const save = patch => Lens.save(lab.id, patch);
  const copyValues = new Map();
  document.title = lab.title + ' | Google Skills';
  $('lab-title').textContent = lab.title;
  $('metadata').innerHTML = [lab.credits + ' Credits', lab.minutes + ' minutes', lab.level, 'Updated ' + lab.updated]
    .map(label => '<span>' + escape(label) + '</span>').join('');
  $('task-progress').max = lab.tasks.length;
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

  const sections = [['overview', 'Overview'], ['setup', 'Setup and requirements'],
    ...lab.tasks.map((task, i) => ['task-' + (i + 1), 'Task ' + (i + 1) + '. ' + task.title])];
  const navigation = mountLabReader(lab, sections);
  const hint = hasLens && lab.lens.hint;
  const credentials = [['Username', 'maya@example.test'], ['Password', 'demo-session-45'], ['Project ID', 'skills-lab-demo']];
  const steps = items => '<ol>' + items.map(item => '<li>' + escape(item).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>') + '</li>').join('') + '</ol>';

  function shellCode(source) {
    const tokens = source.split(/("[^"]*"|'[^']*'|--[\w-]+|\bgcloud\b)/g);
    return tokens.map((token, i) => {
      if (i % 2 === 0) return escape(token);
      const style = token.startsWith('-') ? 'flag' : token === 'gcloud' ? 'command' : 'string';
      return '<span class="syntax-' + style + '">' + escape(token) + '</span>';
    }).join('');
  }
  function outputBlock(output) {
    const lines = output.split('\n').map(line =>
      escape(line).replace(/^(.+?)(?=:| {2,}|$)/, '<span>$1</span>')).join('\n');
    return '<p class="output-label">Output:</p><pre class="sample-output"><code>' + lines + '</code></pre>';
  }
  function taskMarkup(task, i) {
    const number = i + 1;
    return '<section id="task-' + number + '" tabindex="-1"><h2>Task ' + number + '. ' + escape(task.title) + '</h2><p>' +
      escape(task.description) + '</p>' + steps(task.steps) + '<div class="code-sample">' +
      copyButton('task-' + number, task.code, 'Task ' + number + ' command') + '<pre><code>' + shellCode(task.code) + '</code></pre></div>' +
      outputBlock(task.output) +
      (hint && hint.task === number ? '<div class="lab-note" id="inline-hint"><strong>Note:</strong> ' + escape(hint.text) +
        ' · <button class="text-link" id="see-questions">See questions</button></div>' : '') +
      '<button type="button" data-check="' + number + '" class="btn btn-outlined check-task">Check my progress</button></section>';
  }
  function instructions() {
    const current = ui();
    $('section-toolbar').hidden = current.completed;
    document.querySelector('.bottom-bar').hidden = current.completed;
    $('contents').disabled = current.completed;
    $('ai-banner').hidden = current.completed || Boolean(current.aiDismissed);
    if (current.completed) {
      const summary = current.checked.length === lab.tasks.length
        ? 'You finished all ' + lab.tasks.length + ' tasks.'
        : current.checked.length + ' of ' + lab.tasks.length + ' tasks checked.';
      $('instructions').innerHTML = '<section class="complete-summary"><span class="success-icon">' + icon('check_circle') +
        '</span><h2>Lab complete</h2><p>' + escape(lab.title) + '</p><p>' + summary + '</p>' +
        '<a class="back-plan" href="' + escape(plan) + '">' + icon('arrow_back') + 'My roadmap</a></section>';
      return;
    }
    $('instructions').innerHTML = '<div class="lab-signature"><h2>' + escape(lab.codeLabel) +
      '</h2><div class="self-paced"><span aria-label="Google">' + navigation.brand + '</span> Cloud <span>Self-Paced Labs</span></div></div>' +
      '<section id="overview"><h2>Overview</h2><p>' + escape(lab.overview) + '</p><h2>Objectives</h2><p>By the end of this lab, you can:</p><ul>' +
      lab.objectives.map(o => '<li>' + escape(o) + '</li>').join('') + '</ul></section>' +
      '<section id="setup"><h2>Setup and requirements</h2><h3>Prepare your session</h3><p>' + escape(lab.setup) + '</p>' +
      '<div class="lab-note pink"><strong>Note:</strong> The timer runs for ' + lab.minutes + ' minutes from the moment you select <strong>Start</strong>. Your session continues if you refresh.</div>' +
      '<h3>Open the sample project</h3>' + steps(['Select **Start** in the lab header. The countdown appears beside **End Lab**.',
        'Expand **Mock credentials** to find the sample project ID used in the commands.']) +
      '<details class="credentials"><summary>Mock credentials</summary>' + credentials.map(([label, value]) =>
        '<div><small>' + label + '</small><p><code>' + value + '</code>' + copyButton(label, value, label) + '</p></div>').join('') + '</details>' +
      '<div class="lab-note"><strong>Note:</strong> All command output comes from the sample project. Use <strong>Check my progress</strong> to record each task in this browser.</div></section>' +
      lab.tasks.map(taskMarkup).join('') + '<section id="congratulations"><h2>Congratulations</h2><p>' + escape(lab.congratulations) +
      '</p><a class="text-link" href="#hero">Return to the lab header</a></section>';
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
    const running = Boolean(current.endsAt) && !current.completed;
    const remaining = Math.max(0, Math.ceil((current.endsAt - Date.now()) / 1000));
    $('timer').textContent = Math.floor(remaining / 60).toString().padStart(2, '0') + ':' + (remaining % 60).toString().padStart(2, '0');
    $('timer').hidden = !running;
    $('session-action').hidden = current.completed;
    const label = running ? 'End Lab' : 'Start';
    if ($('session-action').getAttribute('aria-label') !== label) {
      $('session-action').innerHTML = icon(running ? 'stop' : 'play_arrow') + label;
      $('session-action').setAttribute('aria-label', label);
    }
    $('completed-tag').hidden = !current.completed;
    if (running && !remaining) finish();
  }
  function finish() {
    save({ completed: true, panel: 'wrapup', endsAt: null });
    sync();
    $('reader').scrollTop = 0;
    if (hasLens) panel.render(true);
  }
  const panel = hasLens && window.createInterviewPanel({ lab, student, copyButton });
  const narrow = matchMedia('(max-width: 1023px)');
  function placeLens() {
    if (narrow.matches) $('hero').after($('lens'));
    else $('workspace').append($('lens'));
  }
  placeLens();
  narrow.addEventListener('change', placeLens);
  $('session-action').onclick = () => {
    if (ui().endsAt) { finish(); return; }
    save({ endsAt: Date.now() + lab.minutes * 60000 });
    refreshTimer();
  };
  $('dismiss-banner').onclick = () => { save({ aiDismissed: true }); $('ai-banner').hidden = true; };
  $('share').dataset.copy = 'share';
  copyValues.set('share', location.href.split('#')[0]);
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
      $('task-progress').value = ui().checked.length;
      Flow.toast('Task ' + number + ' checked');
    }
    if (button.id === 'see-questions') panel.openHint();
  });
  function sync() {
    instructions();
    if (hasLens) panel.render();
    $('task-progress').value = ui().checked.length;
    navigation.syncSection();
    refreshTimer();
  }
  sync();
  setInterval(refreshTimer, 1000);
  window.addEventListener('pageshow', event => { if (event.persisted) sync(); });
})();
