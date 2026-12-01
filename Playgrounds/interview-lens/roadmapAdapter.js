// Read the actual module order from Pod 1. Its skill names are also its keys.
window.mountRoadmapLens = ({ role, have, learn, total }) => {
  const Lens = window.InterviewLens;
  const { escape, icon } = Lens;
  const labs = learn.map(skill => InterviewLabs.find(lab => lab.roadmapRole === role && lab.skill === skill.name));
  if (!labs.some(Boolean)) return null;
  const button = document.getElementById('start-button');
  const label = document.getElementById('start-label');
  const completed = labs.filter(lab => lab && Lens.state(lab.id).completed);
  const next = labs.findIndex(lab => !lab || !Lens.state(lab.id).completed);
  const labUrl = lab => Lens.link('../lab.html', { id: lab.id, module: labs.indexOf(lab) + 1 });
  // A different JD can put a module without a lab ahead of System design.
  labs.forEach((lab, i) => {
    if (!lab || i === next || completed.includes(lab)) return;
    const detail = document.querySelectorAll('.module-detail')[i];
    const link = document.createElement('a');
    link.className = 'jd-chip';
    link.href = labUrl(lab);
    link.textContent = 'Start lab: ' + lab.skill;
    detail.append(link);
  });
  let strong = have.length;

  for (const lab of completed) {
    const ui = Lens.state(lab.id);
    const chip = [...document.querySelectorAll('#skills-build > span')].find(el => el.textContent === lab.skill);
    if (!chip || !['interview-ready', 'needs-help'].includes(ui.status)) continue;
    const ready = ui.status === 'interview-ready';
    if (ready) {
      document.getElementById('skills-have').append(chip);
      strong++;
    }
    chip.insertAdjacentHTML('beforeend', '<small class="lens-status ' + (ready ? 'ready' : 'help') + '">' + (ready ? 'Interview-ready' : 'Needs help') + '</small>');
  }
  if (strong !== have.length) {
    const pct = Math.round(strong / total * 100);
    const coverage = strong + ' of ' + total + ' skills (' + pct + '%)';
    document.getElementById('coverage-label').textContent = coverage;
    const track = document.getElementById('coverage-track');
    track.setAttribute('aria-valuenow', pct);
    track.setAttribute('aria-label', 'Profile skills coverage: ' + coverage);
    document.getElementById('progress-fill').style.width = pct + '%';
  }
  if (completed.length) {
    button.insertAdjacentHTML('afterend', '<section class="skills-card lens-completed"><h2>Completed</h2>' +
      completed.map(lab => '<a href="' + escape(labUrl(lab)) + '">' + icon('check_circle') + escape(lab.title) + '</a>').join('') + '</section>');
    if (next >= 0) {
      button.insertAdjacentHTML('beforebegin', '<h2 class="lens-next">Next up</h2>');
      label.textContent = (labs[next] ? 'Start' : 'View') + ' Module ' + (next + 1) + ': ' + learn[next].name;
    } else button.hidden = true;
  }
  if (labs[next]?.lens) {
    button.insertAdjacentHTML('beforebegin', '<span class="lens-badge" tabindex="0">' + icon('visibility') +
      'Interview Lens included for ' + escape(Lens.roles[labs[next].lens.roleId]) +
      '<span role="tooltip">Interview questions and resume help for this lab, based on your target role.</span></span>');
  }
  Lens.arrival();
  window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  return () => {
    if (labs[next]) { location.href = labUrl(labs[next]); return; }
    const header = document.querySelectorAll('#roadmap-modules .module-header')[next];
    if (!header) return;
    if (header.getAttribute('aria-expanded') !== 'true') header.click();
    header.focus({ preventScroll: true });
    header.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
};
