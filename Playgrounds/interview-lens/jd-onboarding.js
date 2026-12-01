// Adapt Pod 1's existing textarea and read their live role, timeline and skills.
window.mountJobDescription = ({ selection, podSkills, pickRole }) => {
  const $ = id => document.getElementById(id);
  const query = new URLSearchParams(location.search);
  const lens = InterviewLens;
  const entry = query.get('step') === 'jd';
  const demo = query.get('demo') === 'system-design';
  const saved = lens.jobDescription();
  const goals = lens.goals();
  const text = $('job-text');
  const card = text.closest('.rn-q');
  const screen = card.closest('.rn-screen');
  const link = (file, params) => lens.link('../' + file, params);
  const sample = document.createElement('button');
  sample.type = 'button';
  sample.className = 'rn-link jd-sample';
  sample.textContent = 'Use a sample Google job description';
  const companyLabel = document.createElement('label');
  companyLabel.textContent = 'Company';
  companyLabel.htmlFor = 'jd-company';
  const company = document.createElement('input');
  company.type = 'text';
  company.id = companyLabel.htmlFor;
  company.autocomplete = 'organization';
  card.insertBefore(companyLabel, text);
  card.insertBefore(company, text);
  card.append(sample);
  $('job-label').textContent = 'Paste a job description';
  card.querySelector('p').textContent = "We'll tailor your roadmap to what this company asks for.";
  const actions = document.createElement('div');
  actions.className = 'jd-actions';
  actions.innerHTML = '<button type="button" class="rn-cta" id="jd-build">Build my roadmap</button><button type="button" class="rn-link" id="jd-skip">Skip for now</button>';
  card.append(actions);
  if (entry) {
    for (const other of screen.children) if (other !== card) other.hidden = true;
    document.querySelector('.rn-steps')?.setAttribute('hidden', '');
    card.classList.add('jd-entry');
    const edit = document.createElement('a');
    edit.href = link('roadmap-new.html', { choose: '1' });
    edit.className = 'rn-link';
    edit.textContent = goals.role + ' · ' + goals.timeline + ' · Change role or timeline';
    card.prepend(edit);
    screen.setAttribute('aria-labelledby', 'job-label');
    $('job-label').setAttribute('role', 'heading');
    $('job-label').setAttribute('aria-level', '1');
  } else {
    screen.querySelector('.rn-foot').before(card);
    if (demo || query.has('choose')) {
      pickRole(goals.role);
      for (const [group, value] of [['ready', goals.timeline], ['time', goals.hours]]) {
        const radio = [...screen.querySelectorAll('input[name="' + group + '"]')].find(el => el.value === value);
        if (radio) radio.click();
      }
    }
  }
  let autoCompany = '';
  function fill(raw, name) {
    text.value = raw;
    text.dispatchEvent(new Event('input', { bubbles: true }));
    company.value = name;
    autoCompany = JobDescription.detectCompany(raw);
  }
  text.addEventListener('input', () => {
    const detected = JobDescription.detectCompany(text.value);
    if (!company.value.trim() || company.value === autoCompany) company.value = detected;
    autoCompany = detected;
  });
  company.oninput = () => company.setCustomValidity('');
  if (saved) fill(saved.rawText, saved.company);
  sample.onclick = () => {
    fill(JobDescription.sample, 'Google');
    company.setCustomValidity('');
    if (!entry && !selection().role) pickRole('Software Engineer');
  };
  function build(skip) {
    const input = entry ? goals : selection();
    if (!entry && $('to-journey').disabled) {
      const missing = !input.role ? $('role-search') : !input.timeline ? $('ready-group') : $('time-group');
      missing.scrollIntoView({ block: 'center' });
      missing.querySelector('input')?.focus();
      if (!input.role) missing.focus();
      Flow.toast('Choose a role, timeline and weekly hours first.');
      return;
    }
    const raw = text.value.trim();
    if (!skip && raw && !company.value.trim() && !JobDescription.detectCompany(raw)) {
      company.setCustomValidity('Enter the company named in this job description.');
      company.reportValidity();
      return;
    }
    const jd = !skip && raw ? JobDescription.parse(raw, company.value, input.role, podSkills) : null;
    if (jd) sessionStorage.setItem('jdProfile', JSON.stringify(jd));
    else sessionStorage.removeItem('jdProfile');
    if (demo) sessionStorage.setItem('interviewLens.goals', JSON.stringify(input));
    else Flow.set(input);
    if (skip && query.get('from') === 'goals') location.href = 'portfolio-upload.html';
    else location.href = lens.roadmap.href;
  }
  $('jd-build').onclick = () => build(false);
  $('jd-skip').onclick = () => build(true);
  // Carry the same values through the full upload and strengths workflow as well.
  $('save').addEventListener('click', () => {
    if (text.value.trim()) build(false);
    else sessionStorage.removeItem('jdProfile');
  });
};
