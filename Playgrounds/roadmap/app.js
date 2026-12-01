(function () {
  const flow = window.InterviewLens.profile();
  // Interview Lens / JD overlay: rank matches within Pod 1's original skill groups.
  const role = flow.jd?.role || (window.ROLE_NAMES.includes(flow.role) ? flow.role : 'Cloud Engineer');
  const { have, learn, total } = JobDescription.groups(role, flow.jd);
  document.getElementById('stepper').innerHTML = window.Flow.stepper(4);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const icons = {
    'Cloud Engineer': 'cloud',
    'Data Analyst': 'query_stats',
    'Machine Learning Engineer': 'psychology',
    'Software Engineer': 'code',
    'AI Agent Developer': 'smart_toy',
    'Security Analyst': 'security'
  };
  const iconForSkill = skill => {
    const name = skill.toLowerCase();
    if (/cloud|vertex|kubernetes|container|deploy/.test(name)) return 'cloud';
    if (/sql|dashboard|statistic|data/.test(name)) return 'query_stats';
    if (/machine|learning|model|mlops|prompt|agent/.test(name)) return 'psychology';
    if (/security|incident|siem|risk|iam/.test(name)) return 'security';
    if (/network|linux/.test(name)) return 'lan';
    if (/testing|ci\/cd|git/.test(name)) return 'experiment';
    if (/system design/.test(name)) return 'layers';
    return 'code';
  };
  const demandLabel = skill => skill.tag === 'high'
    ? 'High demand'
    : skill.tag === 'standout' ? 'Stands out' : `${skill.pct}% demand`;
  const estimates = {
    'Cloud infrastructure (GCP)': 5,
    'Kubernetes and containers': 4,
    'Infrastructure as code (Terraform)': 4,
    SQL: 3,
    'Dashboards (Looker, Tableau)': 4,
    Statistics: 3,
    'MLOps and model deployment': 5,
    'Deep learning frameworks': 6,
    'Vertex AI': 3,
    'System design': 6,
    'Cloud deployment': 4,
    'Testing and CI/CD': 4,
    'Agent frameworks (ADK)': 4,
    'Prompt and context design': 3,
    'Evaluation of LLM outputs': 3,
    'Cloud security (IAM)': 4,
    'Incident response': 4,
    'SIEM tooling': 3
  };
  const estimateFor = skill => estimates[skill.name] || 3;
  const totalEstimatedHours = learn.reduce((sum, skill) => sum + estimateFor(skill), 0);

  // Hand-off to Launchpad (pod 3): save this roadmap where Launchpad and the Roadmaps page read it.
  // One saved roadmap per role. Progress already made on it is kept.
  const R = window.Roadmaps;
  const PATHS = {
    'Cloud Engineer': 'cloud', 'Data Analyst': 'data', 'Machine Learning Engineer': 'ml',
    'Software Engineer': 'swe', 'AI Agent Developer': 'ml', 'Security Analyst': 'sec'
  };
  const savedId = 'flow-' + role.toLowerCase().replace(/ /g, '-');
  const saved = R.get(savedId);
  const now = new Date().toISOString();
  const freshGaps = [...learn, ...have].map(skill => ({
    skill: skill.name, demand: skill.pct, status: skill.lvl >= .5 ? 'Done' : 'To learn', source: 'Resume', hours: estimateFor(skill)
  }));
  R.upsert({
    stage: 'Exploring', links: [], badges: [], ...saved,
    id: savedId, title: role, targetType: 'job', roles: [role], pathId: PATHS[role],
    timeline: flow.timeline,
    uploads: Object.entries(flow.docs || {}).map(([kind, name]) => ({ name, kind })),
    gaps: saved ? saved.gaps : freshGaps,
    currentModule: learn[0]?.name, flowAt: now, updatedAt: now
  });

  document.title = `Your ${role} Roadmap | Google Skills (playground)`;
  document.getElementById('roadmap-title').textContent = `Your ${role} Roadmap`;
  document.getElementById('roadmap-description').textContent =
    `A personalized learning path based on the skills you have and the skills employers value for ${role} roles.`;
  document.querySelector('.roadmap-icon .ms').textContent = icons[role] || 'school';

  const meta = [
    ['calendar_today', flow.timeline || 'Flexible timeline'],
    ...(flow.hours ? [['schedule', `${flow.hours} per week`]] : []),
    ['bar_chart', `${learn.length} priority skills`],
    ['schedule', `~${totalEstimatedHours} estimated hours total`],
    ['settings', `Focus: ${learn.map(skill => skill.name).join(', ')}`]
  ];
  document.getElementById('roadmap-meta').innerHTML = meta.map(([icon, label]) =>
    `<span><span class="ms" aria-hidden="true">${icon}</span>${esc(label)}</span>`
  ).join('');

  document.getElementById('skills-have').innerHTML = have.length
    ? have.map(skill => `<span>${esc(skill.name)}</span>`).join('')
    : '<span>No matching skills yet</span>';
  document.getElementById('skills-build').innerHTML = learn.length
    ? learn.map(skill => `<span>${esc(skill.name)}</span>`).join('')
    : '<span>No skill gaps identified</span>';

  const coverage = total ? Math.round((have.length / total) * 100) : 0;
  document.getElementById('coverage-label').textContent =
    `${have.length} of ${total} skills (${coverage}%)`;
  const coverageTrack = document.getElementById('coverage-track');
  coverageTrack.setAttribute('aria-valuenow', String(coverage));
  coverageTrack.setAttribute('aria-label', `Profile skills coverage: ${have.length} of ${total} skills`);
  document.getElementById('progress-fill').style.width = `${coverage}%`;

  const modules = document.getElementById('roadmap-modules');
  modules.innerHTML = learn.length
    ? learn.map((skill, index) => {
      const open = index === 0;
      const level = Math.round(skill.lvl * 100);
      return `<article class="module-card${open ? ' open' : ''}">
        <div class="module-number">${index + 1}</div>
        <button class="module-header" type="button" aria-expanded="${open}">
          <span class="module-symbol${index === 0 ? ' system' : ''}"><span class="ms">${iconForSkill(skill.name)}</span></span>
          <span class="module-heading">
            <strong>${esc(skill.name)}</strong>
            <span>Build practical experience for ${esc(role)} roles · Estimated time: ~${estimateFor(skill)} hours</span>
          </span>
          <span class="module-demand${skill.tag === 'standout' ? ' stands-out' : ''}"><span class="ms">star</span>${demandLabel(skill)}</span>
          <span class="module-chevron"><span class="ms">${open ? 'keyboard_arrow_up' : 'keyboard_arrow_down'}</span></span>
        </button>
        <div class="module-lessons">
          <div class="module-detail">
            <span class="lesson-icon"><span class="ms">school</span></span>
            <div class="lesson-copy">
              <strong>Current skill level: ${level}%</strong>
              <span>${skill.pct}% of employers ask for this skill</span>
              <div class="skill-level-track" role="progressbar" aria-label="Current level in ${esc(skill.name)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${level}">
                <i style="width:${level}%"></i>
              </div>
            </div>
          </div>
        </div>
      </article>`;
    }).join('')
    : '<p class="roadmap-empty">No priority skills were found for this role.</p>';

  modules.addEventListener('click', event => {
    const header = event.target.closest('.module-header');
    if (!header) return;
    const card = header.closest('.module-card');
    const open = card.classList.toggle('open');
    header.setAttribute('aria-expanded', String(open));
    header.querySelector('.module-chevron .ms').textContent =
      open ? 'keyboard_arrow_up' : 'keyboard_arrow_down';
  });

  document.getElementById('start-label').textContent =
    `Start Module 1: ${learn[0]?.name || role}`;
  const openLensModule = window.mountRoadmapLens({ role, have, learn, total });
  JobDescription.decorate(flow.jd, learn);
  document.getElementById('start-button').addEventListener('click', () => {
    if (openLensModule) return openLensModule();
    window.location.href = '../app/dist/index.html#/course';
  });
})();
