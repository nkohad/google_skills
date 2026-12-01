// Mock data for the personalised roadmap flow (not real employer data).
// For each role: 7 skills employers most often ask for, how many employers ask for each,
// and which the student "already shows" (taken to come from the uploaded resume).
window.ROLES = {
  'Cloud Engineer': { skills: [
    ['Cloud infrastructure (GCP)', 89, 0.15, 'high'], ['Kubernetes and containers', 82, 0.1, 'standout'], ['Infrastructure as code (Terraform)', 77, 0.05],
    ['Linux and networking', 91, 0.7], ['Python scripting', 74, 0.75], ['Git and CI/CD', 80, 0.65], ['Monitoring and logging', 61, 0.55]] },
  'Data Analyst': { skills: [
    ['SQL', 93, 0.25, 'high'], ['Dashboards (Looker, Tableau)', 78, 0.15, 'standout'], ['Statistics', 71, 0.1],
    ['Spreadsheets', 88, 0.85], ['Python (pandas)', 76, 0.7], ['Data cleaning', 82, 0.6], ['Communication of findings', 69, 0.6]] },
  'Machine Learning Engineer': { skills: [
    ['MLOps and model deployment', 84, 0.1, 'high'], ['Deep learning frameworks', 79, 0.2, 'standout'], ['Vertex AI', 58, 0.05],
    ['Python', 96, 0.8], ['Statistics and probability', 81, 0.7], ['SQL and data pipelines', 72, 0.6], ['Git', 75, 0.7]] },
  'Software Engineer': { skills: [
    ['System design', 86, 0.2, 'high'], ['Cloud deployment', 77, 0.1, 'standout'], ['Testing and CI/CD', 73, 0.15],
    ['Data structures and algorithms', 92, 0.8], ['Python or Java', 90, 0.85], ['Git', 88, 0.7], ['APIs and databases', 79, 0.6]] },
  'AI Agent Developer': { skills: [
    ['Agent frameworks (ADK)', 83, 0.05, 'high'], ['Prompt and context design', 80, 0.2, 'standout'], ['Evaluation of LLM outputs', 66, 0.1],
    ['Python', 94, 0.85], ['APIs and tool use', 78, 0.7], ['Gemini and LLM basics', 85, 0.6], ['Git', 70, 0.7]] },
  'Security Analyst': { skills: [
    ['Cloud security (IAM)', 85, 0.1, 'high'], ['Incident response', 76, 0.15, 'standout'], ['SIEM tooling', 68, 0.05],
    ['Networking fundamentals', 90, 0.8], ['Linux', 82, 0.75], ['Risk and compliance', 71, 0.6], ['Scripting', 64, 0.6]] },
};
window.ROLE_NAMES = Object.keys(window.ROLES);
// Splits a role's skills into what the student has and what to learn. Deterministic.
window.analyse = function (role) {
  const skills = (window.ROLES[role] || window.ROLES['Cloud Engineer']).skills.map(([name, pct, lvl, tag]) => ({ name, pct, lvl, tag }));
  return { have: skills.filter(s => s.lvl >= .5), learn: skills.filter(s => s.lvl < .5).sort((a, b) => b.pct - a.pct), total: skills.length };
};
