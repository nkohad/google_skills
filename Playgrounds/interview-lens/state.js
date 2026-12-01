// Shared by the roadmap, lab and Launchpad playgrounds.
window.InterviewLens = (() => {
  const script = document.currentScript.src;
  const roadmap = new URL('../roadmap.html', script);
  const demo = new URLSearchParams(location.search);
  const prefix = 'interviewLens.';
  const handoffsKey = prefix + 'handoffs';
  const roles = { 'swe-intern': 'SWE Intern', 'data-analyst-intern': 'Data Analyst Intern', 'pm-intern': 'PM Intern' };

  if (demo.get('resetLens') === '1') {
    for (const storage of [localStorage, sessionStorage]) {
      Object.keys(storage).filter(key => key.startsWith(prefix)).forEach(key => storage.removeItem(key));
    }
    sessionStorage.removeItem('jdProfile');
    const start = new URL('../roadmap-new.html?demo=system-design&step=jd', script);
    if (location.pathname === start.pathname) history.replaceState(null, '', start);
    else location.replace(start);
  }
  const demoMode = new URLSearchParams(location.search).get('demo') === 'system-design';
  if (demoMode) roadmap.searchParams.set('demo', 'system-design');

  function jobDescription() {
    try { return JSON.parse(sessionStorage.getItem('jdProfile')); }
    catch { return null; }
  }
  function goals() {
    if (!demoMode) return Flow.get();
    let selected = {};
    try { selected = JSON.parse(sessionStorage.getItem(prefix + 'goals')) || {}; } catch {}
    return { role: 'Software Engineer', hours: '5 hours', timeline: '3 weeks', ...selected };
  }
  function profile() {
    const flow = goals();
    const jd = jobDescription();
    return { ...flow, role: jd?.role || flow.role, jd, name: flow.name || 'Maya',
      companies: jd?.company ? [jd.company] : flow.targetCompanies?.length ? flow.targetCompanies : ['Google', 'Microsoft'] };
  }

  function link(file, params = {}) {
    const url = new URL(file, script);
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
    if (demoMode) url.searchParams.set('demo', 'system-design');
    return url.href;
  }

  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }
  const labKey = id => prefix + 'v1.' + id;
  function state(id) {
    return { panel: 'collapsed', expanded: null, revealed: [], checked: [], completed: false, endsAt: null,
      status: 'to-learn', previousStatus: null, ...read(labKey(id), {}) };
  }
  function save(id, changes) {
    localStorage.setItem(labKey(id), JSON.stringify({ ...state(id), ...changes }));
  }
  function handoffs() { return read(handoffsKey, []); }
  function addHandoff(lab, student, ui) {
    const entry = { studentName: student.name, skillId: lab.skill, skillLabel: lab.skill, labId: lab.id,
      labTitle: lab.title, roleId: lab.lens.roleId, targetCompanies: student.companies,
      questionsReviewed: ui.revealed.length, questionsTotal: lab.lens.questions.length,
      status: 'needs-help', createdAt: new Date().toISOString() };
    localStorage.setItem(handoffsKey, JSON.stringify([...handoffs(), entry]));
    return entry;
  }
  function returnToPlan() {
    sessionStorage.setItem(prefix + 'return', '1');
    location.href = roadmap.href;
  }
  function arrival() {
    if (!sessionStorage.getItem(prefix + 'return')) return;
    sessionStorage.removeItem(prefix + 'return');
    Flow.toast('Your plan was updated');
  }
  const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const icon = name => '<span class="ms" aria-hidden="true">' + escape(name) + '</span>';
  function summary(handoff) {
    const rows = [['Skill', handoff.skillLabel], ['Lab', handoff.labTitle],
      ['Role and companies', [roles[handoff.roleId], ...handoff.targetCompanies].join(' · ')],
      ['Questions reviewed', handoff.questionsReviewed + ' of ' + handoff.questionsTotal]];
    return '<dl class="handoff">' + rows.map(([k, v]) => '<div><dt>' + escape(k) + '</dt><dd>' + escape(v) + '</dd></div>').join('') + '</dl>';
  }
  return { profile, goals, jobDescription, roles, state, save, handoffs, addHandoff, arrival, returnToPlan, link, roadmap, escape, icon, summary };
})();
