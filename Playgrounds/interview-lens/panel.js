window.createInterviewPanel = ({ lab, student, copyButton }) => {
  const Lens = window.InterviewLens;
  const { icon, escape } = Lens;
  const root = document.getElementById('lens');
  const content = lab.lens;
  const target = student.companies[0] || 'Google';
  const isTarget = q => q.company.toLowerCase() === target.toLowerCase();
  const ordered = [...content.questions].sort((a, b) => Number(isTarget(b)) - Number(isTarget(a)));
  const count = ordered.length;
  const otherCount = count - ordered.filter(isTarget).length;
  const caption = 'From FAANG interviews' + (otherCount < count ? " · " + target + " first because it's your target" : '');
  const why = student.jd && student.jd.skillsInJd.includes('system-design')
    ? target + "'s job description asks for experience building scalable systems, and SWE intern interviews often include a light system design question. This lab covers the basics: scaling a service and adding a cache."
    : (student.jd ? 'Your target company is ' + target + '. ' : '') + content.why;
  const ui = () => Lens.state(lab.id);
  const save = patch => Lens.save(lab.id, patch);
  const button = (action, label, style = 'btn-outlined') =>
    '<button class="btn ' + style + '" type="button" data-action="' + action + '">' + label + '</button>';
  const heading = (symbol, title) => '<h3>' + icon(symbol) + escape(title) + '</h3>';
  const reset = new URL(Lens.roadmap);
  reset.search = '?resetLens=1';

  function selectRole(current) {
    return '<div class="audience"><label>For: <select aria-label="Target role" id="lens-role">' +
      Object.entries(Lens.roles).map(([id, label]) => '<option value="' + id + '"' +
        (id === (current.roleId || content.roleId) ? ' selected' : '') + '>' + escape((student.jd ? target + ' ' : '') + label) + '</option>').join('') +
      '</select></label><span class="jd-target">' + escape(target) + '</span><span>+' + otherCount + ' FAANG</span></div>';
  }
  function questions(current) {
    return '<section>' + heading('target', 'Why it matters') + '<p>' + escape(why) + '</p></section><section>' +
      heading('forum', 'Real interview questions') + '<p class="jd-caption">' + escape(caption) + '</p>' + ordered.map(q => {
        const open = q.id === current.expanded;
        const revealed = current.revealed.includes(q.id);
        return '<div class="question' + (open ? ' expanded' : '') + (isTarget(q) ? ' jd-question' : '') + '"><button type="button" id="q-' + q.id +
          '" data-question="' + q.id + '" aria-expanded="' + open + '" aria-controls="answer-' + q.id + '">' +
          '<span class="company">' + escape(isTarget(q) ? 'Your target: ' + q.company : q.company) + '</span><strong>' + escape(q.prompt) + '</strong>' +
          icon(open ? 'expand_less' : 'expand_more') + '</button><div id="answer-' + q.id + '"' + (open ? '' : ' hidden') + ' class="answer">' +
          (revealed ? '<strong>Key points a strong answer covers</strong><ul>' + q.points.map(p => '<li>' + escape(p) + '</li>').join('') +
            '</ul>' + (q.task ? '<button type="button" class="text-link" data-task="' + q.task + '">You did this in Task ' + q.task + '</button>' : '') :
            '<p>Try answering out loud first.</p>' + button('reveal', 'Show key points')) + '</div></div>';
      }).join('') + (content.moreComing ? '<p>More questions coming soon</p>' : '') +
      '<p class="review-count" aria-live="polite">' + current.revealed.length + ' of ' + count + ' reviewed</p></section>';
  }
  function wrapup() {
    return [['resume', 'article', 'Say it on your resume'], ['interview', 'chat', 'Say it in your interview']].map(([key, symbol, title]) =>
      '<section>' + heading(symbol, title) + '<div class="proof"><p>' + escape(content[key]) + '</p>' +
      copyButton(key, content[key], key === 'resume' ? 'resume bullet' : 'interview line', true) + '</div></section>').join('') +
      '<section class="decision"><h3>' + (count === 1 ? 'Can you answer the question?' : 'Can you answer these questions?') + '</h3>' +
      button('ready', icon('check') + 'I can answer these', 'btn-filled') + button('help', 'Not yet, I need help') + '</section>';
  }
  function ready() {
    return '<section class="outcome"><span class="success-icon">' + icon('check_circle') + '</span><h3>' +
      escape(lab.skill) + ' is interview-ready</h3><p>Added to your plan</p>' +
      button('plan', 'Back to my plan ' + icon('arrow_forward'), 'btn-filled') +
      button('practice', 'Practice with a peer on Launchpad') + button('undo', 'Undo', 'btn-text') + '</section>';
  }
  function needsHelp(current) {
    return '<section class="decision"><h3>That\'s normal. A person can help.</h3><p>We\'ll share this with Launchpad so a peer or mentor knows where you\'re stuck:</p>' +
      Lens.summary(current.handoff) + button('launchpad', 'Open Launchpad ' + icon('arrow_forward'), 'btn-filled') +
      button('plan', 'Back to my plan') + '</section>';
  }
  function render(focus = false) {
    const current = ui();
    const supported = !current.roleId || current.roleId === content.roleId;
    const reading = ['collapsed', 'open'].includes(current.panel);
    let body = '';
    if (reading || !supported || current.panel === 'wrapup') body += selectRole(current);
    if (!supported) body += '<p>Questions for this role are coming soon.</p>';
    else if (current.panel === 'collapsed') body += '<p>' + count + ' interview question' + (count === 1 ? '' : 's') + ' on this lab</p>' + button('open', 'Open Lens ' + icon('expand_more'));
    else if (current.panel === 'open') body += questions(current);
    else if (current.panel === 'wrapup') body = wrapup();
    else if (current.panel === 'ready') body = ready();
    else body = needsHelp(current);
    root.hidden = false;
    root.innerHTML = '<div class="lens-head">' + icon('work_outline') + '<h2 tabindex="-1">Interview Lens</h2>' +
      (supported && current.panel === 'open' ? button('collapse', 'Collapse ' + icon('expand_less'), 'btn-text') : '') +
      '</div><div class="lens-body">' + body + '</div><footer><a href="' + escape(reset.href) + '">Reset demo</a></footer>';
    const hint = document.getElementById('inline-hint');
    if (hint) hint.hidden = !supported;
    if (focus) root.querySelector('h2').focus({ preventScroll: true });
  }
  function highlight(target, block = 'center') {
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block });
    target.classList.remove('highlight');
    void target.offsetWidth;
    target.classList.add('highlight');
  }
  function openHint() {
    save({ panel: 'open', expanded: content.hint.question });
    render();
    highlight(document.getElementById('q-' + content.hint.question));
  }
  root.addEventListener('change', event => {
    if (event.target.id !== 'lens-role') return;
    save({ roleId: event.target.value, expanded: null });
    render();
    (root.querySelector('select') || root.querySelector('h2')).focus({ preventScroll: true });
  });
  root.addEventListener('click', event => {
    const control = event.target.closest('button');
    if (!control) return;
    const current = ui();
    if (control.dataset.question) {
      const id = control.dataset.question;
      save({ expanded: current.expanded === id ? null : id });
      render();
      document.getElementById('q-' + id).focus({ preventScroll: true });
      return;
    }
    if (control.dataset.task) { highlight(document.getElementById('task-' + control.dataset.task), 'start'); return; }
    switch (control.dataset.action) {
      case 'open':
      case 'collapse':
        save({ panel: control.dataset.action === 'open' ? 'open' : 'collapsed', expanded: null });
        break;
      case 'reveal':
        save({ revealed: [...new Set([...current.revealed, current.expanded])] });
        render();
        document.getElementById('q-' + current.expanded).focus({ preventScroll: true });
        return;
      case 'ready':
        save({ previousStatus: current.status, status: 'interview-ready', panel: 'ready' });
        Flow.toast('✓ +1 interview-ready skill');
        break;
      case 'undo':
        save({ status: current.previousStatus || 'to-learn', panel: 'wrapup', previousStatus: null });
        break;
      case 'help': {
        const handoff = Lens.addHandoff(lab, student, current);
        save({ previousStatus: current.status, status: 'needs-help', panel: 'needs-help', handoff });
        break;
      }
      case 'plan': Lens.returnToPlan(); return;
      case 'practice':
      case 'launchpad':
        location.href = Lens.link('launchpad/index.html', control.dataset.action === 'practice' ? { practice: lab.id } : {});
        return;
      default: return;
    }
    render(true);
    root.scrollTop = 0;
  });
  return { render, openHint };
};
