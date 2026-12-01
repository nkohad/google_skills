import { detectCompany, mentions } from '../lib/jobDescription.js';

// Mock data for the personalised roadmap flow (not real employer data).
// For each role: 7 skills employers most often ask for, how many employers ask for each,
// and which the student "already shows" (taken to come from the uploaded resume).
export const ROLES = {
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
  // From pod 1. These have no measured level, so skills on the resume start high and the rest low.
  'Product Manager': { skills: [
    ['User research', 85, 0.2, 'high'], ['Experiment design', 74, 0.2, 'standout'], ['SQL', 70, 0.2], ['Market analysis', 66, 0.2],
    ['Roadmapping', 88, 0.7], ['Stakeholder communication', 80, 0.7], ['Presentation skills', 62, 0.7]] },
  'Associate Product Manager': { skills: [
    ['Metrics and analytics', 90, 0.2, 'high'], ['SQL', 87, 0.2, 'high'], ['A/B testing', 84, 0.2, 'high'], ['User research', 81, 0.2, 'high'], ['Technical fluency', 71, 0.2, 'standout'],
    ['Product sense', 93, 0.7], ['Prioritization frameworks', 76, 0.7], ['Written communication', 66, 0.7]] },
};
export const ROLE_NAMES = Object.keys(ROLES);

// Any other role typed in by hand.
const GENERIC = { skills: [
  ['Data analysis', 82, 0.2, 'high'], ['Excel', 74, 0.2, 'standout'], ['Presentation skills', 66, 0.2], ['Research methods', 60, 0.2],
  ['Communication', 85, 0.7], ['Project management', 78, 0.7], ['Problem solving', 70, 0.7]] };

// A typed role ("Google APM") borrows the closest role's skills. First match wins.
const CLOSEST = [
  [/\bapm\b|associate product/i, 'Associate Product Manager'],
  [/product/i, 'Product Manager'],
  [/security|cyber/i, 'Security Analyst'],
  [/agent/i, 'AI Agent Developer'],
  [/machine|\bml\b|\bai\b|deep learning/i, 'Machine Learning Engineer'],
  [/cloud|devops|\bsre\b|infrastructure|platform/i, 'Cloud Engineer'],
  [/software|\bswe\b|developer|back.?end|front.?end|full.?stack/i, 'Software Engineer'],
  [/data|analyst|analytics/i, 'Data Analyst'],
];
export const roleKey = role => ROLE_NAMES.find(r => r.toLowerCase() === (role || '').trim().toLowerCase())
  || CLOSEST.find(([re]) => re.test(role || ''))?.[1] || null;

// Everything the flow knows about the learner, worked out from their answers: skills they have and need,
// and what their job description asks for. Deterministic.
export function profileOf(flow) {
  const role = flow.role || 'Cloud Engineer';
  const key = roleKey(role);
  const text = flow.jd?.text?.trim() || '';
  const company = flow.jd?.company?.trim() || detectCompany(text);
  // More evidence raises the shown level, but only the resume moves a skill to "have".
  const bonus = (flow.docs?.Transcript ? 0.2 : 0) + (flow.docs?.Syllabi ? 0.2 : 0) + (text ? 0.1 : 0);
  const skills = (ROLES[key] || GENERIC).skills.map(([name, pct, lvl, tag]) => ({
    name, pct, tag, has: lvl >= 0.5, lvl: lvl >= 0.5 ? lvl : Math.min(lvl + bonus, 0.9), asked: !!text && mentions(text, name),
  }));
  const order = (a, b) => b.asked - a.asked || b.pct - a.pct;
  const intern = /\bintern(ship)?\b/i.test(text) && !/\bintern\b/i.test(role);
  const bare = company && role.toLowerCase().startsWith(company.toLowerCase() + ' ');
  return {
    role, key, total: skills.length,
    have: skills.filter(s => s.has).sort((a, b) => b.asked - a.asked),
    learn: skills.filter(s => !s.has).sort(order),
    jd: text ? { text, company, title: `${company && !bare ? company + ' ' : ''}${role}${intern ? ' Intern' : ''}` } : null,
  };
}
