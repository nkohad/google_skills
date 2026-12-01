// The rail and top chrome stay outside the lab's scrolling reading pane.
window.mountLabReader = (lab, sections) => {
  const { escape, icon, roadmap, profile } = InterviewLens;
  const $ = id => document.getElementById(id);
  const reader = $('reader');
  const names = { 'Software Engineer': 'SWE Intern', 'Data Analyst': 'Data Analyst Intern' };
  const student = profile();
  const moduleNumber = Number(new URLSearchParams(location.search).get('module'));
  const planLabel = student.jd ? student.jd.company + ' ' + (student.role === 'Software Engineer' ? 'SWE' : student.role) + ' Roadmap'
    : (names[student.role] || student.role) + ' plan';
  const brand = Array.from('Google', (letter, i) => '<b class="g' + i + '">' + letter + '</b>').join('');
  document.querySelector('.google-letters').innerHTML = brand;
  $('account-name').textContent = student.name;
  document.querySelector('[data-plan]').href = roadmap.href;
  $('plan-link').href = roadmap.href;
  const rail = $('lab-rail');
  const links = [
    ['Dashboard', 'dashboard', 'homepage.html'], ['Catalog', 'book_2', 'catalog.html'], ['Paths', 'conversion_path', 'paths.html'],
    ['Collections', 'category', [['AI Boost Bites','ai-boost-bites.html'], ['Cloud','cloud.html']]],
    ['Credentials', 'license', [['Certificate','certificate.html'], ['Skill badge','skill-badge.html'], ['Certification','certification.html']]],
    ['Subscriptions', 'subscriptions', 'https://www.skills.google/subscriptions'], ['Organizations', 'corporate_fare', 'organizations.html']
  ];
  rail.innerHTML = '<button class="fab" aria-label="Find a lab section">' + icon('search') + '</button>' + links.map(([name, symbol, href]) => {
    const group = Array.isArray(href);
    const label = '<span class="rail-icon">' + icon(symbol) + (group ? '<span class="ms chevron">arrow_drop_down</span>' : '') +
      '</span><span class="rail-label">' + name + '</span>';
    if (group) return '<details><summary class="rail-item">' + label + '</summary>' + href.map(([n, h]) => '<a class="subitem" href="' + h + '">' + n + '</a>').join('') + '</details>';
    return '<a class="rail-item' + (name === 'Paths' ? ' active' : '') + '" href="' + href + '">' + label + '</a>';
  }).join('');
  const mobile = matchMedia('(max-width: 720px)');
  function setRail(open) {
    document.body.classList.toggle('rail-visible', open);
    rail.inert = !open;
    $('menu-toggle').setAttribute('aria-expanded', String(open));
  }
  setRail(!mobile.matches);
  mobile.addEventListener('change', () => setRail(!mobile.matches));
  $('menu-toggle').onclick = () => setRail(rail.inert);
  rail.querySelector('.fab').onclick = () => {
    if (mobile.matches) setRail(false);
    document.body.classList.add('search-open');
    $('query').focus();
  };
  $('query').onblur = () => document.body.classList.remove('search-open');
  $('lab-crumbs').innerHTML = '<a href="homepage.html" aria-label="Home">' + icon('home') + '</a>' + icon('chevron_right') +
    '<a href="' + escape(roadmap.href) + '">' + escape(planLabel) + '</a>' + icon('chevron_right') +
    '<a href="' + escape(roadmap.href) + '">Module ' + escape(Number.isInteger(moduleNumber) && moduleNumber > 0 ? moduleNumber : lab.moduleNumber || 1) + ': ' + escape(lab.skill) + '</a>' +
    icon('chevron_right') + '<span aria-current="page">' + escape(lab.title) + '</span>';

  const options = sections.map(([id, title]) => '<option value="' + id + '">' + escape(title) + '</option>').join('');
  $('section-menu').innerHTML = options;
  $('contents').innerHTML = '<option value="hero">' + escape(lab.title) + '</option>' + options;
  let index = 0;
  function navigate(id) {
    const target = $(id);
    if (!target) return;
    if (id === 'hero') reader.scrollTo({top: 0});
    else target.scrollIntoView({ block: 'start', behavior: 'instant' });
    syncSection();
  }
  function syncSection() {
    if ($('section-toolbar').hidden) return;
    const top = reader.getBoundingClientRect().top + $('section-toolbar').offsetHeight + 5;
    index = 0;
    for (let i = 1; i < sections.length; i++) {
      if ($(sections[i][0]).getBoundingClientRect().top > top) break;
      index = i;
    }
    $('section-menu').selectedIndex = index;
    $('previous').disabled = reader.scrollTop < 1;
    $('next').disabled = index === sections.length - 1;
  }
  reader.addEventListener('scroll', syncSection, {passive: true});
  $('section-menu').onchange = e => navigate(e.target.value);
  $('contents').onchange = e => { navigate(e.target.value); e.target.value = 'hero'; };
  $('previous').onclick = () => navigate(index ? sections[index - 1][0] : 'hero');
  $('next').onclick = () => navigate(sections[Math.min(index + 1, sections.length - 1)][0]);
  $('lab-search').onsubmit = e => {
    e.preventDefault();
    const query = $('query').value.trim().toLowerCase();
    const match = sections.find(([id, label]) => label.toLowerCase().includes(query) || $(id)?.textContent.toLowerCase().includes(query));
    if (query && match && $(match[0])) navigate(match[0]);
    else Flow.toast('No matching lab section');
    $('query').blur();
  };
  $('feedback').onclick = () => $('feedback-dialog').showModal();
  $('feedback-dialog').querySelector('form').addEventListener('submit', event => {
    const feedback = $('feedback-text').value.trim();
    if (event.submitter?.value !== 'save' || !feedback) return;
    InterviewLens.save(lab.id, { feedback });
    Flow.toast('Feedback saved');
  });
  $('feedback-text').value = InterviewLens.state(lab.id).feedback || '';
  return { brand, syncSection };
};
