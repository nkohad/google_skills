// Pods, and the ones you are in. Every pod is invented.
import { SKILLS, TOPICS } from './builder.js';
import { READY, ROADMAPS, report } from './roadmaps.js';

export const POD_SIZE = 6;
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const hourText = h => (h === 12 ? 'noon' : `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`);
export const meets = p => `${DAYS[p.day]}s, ${hourText(p.hour)} PT`;

// members: initials, not counting you. streak: weeks in a row it has met.
// average: their roadmap progress, %. day: 0 is Sunday. No role: the pod is for any role.
const pod = (id, name, role, goal, does, members, streak, average, day, hour, skills) => ({ id, name, role, goal, does, members: members.split(' '), streak, average, day, hour, skills });
export const PODS = [
  pod('sql-mocks', 'SQL Mock Circle', 'Data analyst', 'Interview-ready in 3 weeks', 'Trade SQL mock interviews, and review each other’s answers.', 'AR JT MW SK', 3, 58, 2, 18, ['sql', 'statistics']),
  pod('cloud-projects', 'Cloud Builders', 'Cloud engineer', 'First applications out by January', 'Build one project each, and present it to the group.', 'BN CP DO LH RV', 6, 72, 3, 19, ['cloud', 'iam', 'terraform']),
  pod('security-labs', 'Blue Team Labs', 'Security analyst', 'Ready for summer internships', 'Work through labs together, and swap resume feedback.', 'EF NK TS', 2, 34, 0, 16, ['iam', 'networking', 'incident']),
  pod('coding-mocks', 'SWE Mock Loop', 'Software engineer', 'Pass a first coding interview', 'Solve two Python problems a week, and explain them out loud.', 'KL TO HB AV', 2, 61, 1, 18, ['python', 'databases']),
  pod('backend-build', 'Backend Build Crew', 'Software engineer', 'One backend project by February', 'Build and deploy a small service, and review each other’s code.', 'GM PW', 1, 28, 4, 17, ['databases', 'cloud', 'kubernetes']),
  pod('dashboards', 'Dashboard Studio', 'Business analyst', 'A dashboard for your portfolio', 'Build from the same data set, and critique the results.', 'IS LC OR', 4, 49, 6, 11, ['spreadsheets', 'sql', 'dashboards']),
  pod('pipelines', 'Pipeline Crew', 'Data engineer', 'Build your first pipeline', 'Build in stages, and debug together when something breaks.', 'AD FB MQ RJ YT', 5, 66, 4, 19, ['sql', 'python', 'pipelines']),
  pod('ml-read', 'Model Talk', 'Machine learning engineer', 'Explain a model with confidence', 'Train a small model each, and present it as you would in an interview.', 'CN ZE', 1, 22, 5, 16, ['python', 'ml', 'mlops']),
  pod('genai-apps', 'Gen AI Demo Club', 'AI engineer', 'Ship a gen AI app in 4 weeks', 'Share a working demo every week, however small.', 'BT HS KO VP', 3, 54, 1, 20, ['prompting', 'genai', 'rag', 'ai-apps']),
  pod('k8s', 'Cluster Club', 'DevOps engineer', 'Comfortable with Kubernetes', 'Take the same lab each week, and talk through what went wrong.', 'DW JL NA', 4, 45, 3, 18, ['kubernetes', 'terraform', 'cloud']),
  pod('office', 'Ops Practice Group', 'Operations specialist', 'Ready to apply by spring', 'Practice with spreadsheets and automations from real tasks.', 'LM TR', 1, 31, 2, 12, ['spreadsheets', 'collaboration', 'no-code']),
  pod('five-a-week', 'Five a Week', '', 'Five applications a week', 'Set a target on Sunday, and tell the group how it went.', 'AM GO PL SC', 8, 57, 0, 18, []),
];

// What you joined and created, kept in this browser. New visitors start in one pod.
const KEY = 'gs-pods';
export function loadPods() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(s?.joined) && Array.isArray(s?.created)) {
      return { ...s, created: s.created.map(p => ({ ...p, name: p.name || p.goal, members: [] })) }; // pods saved before they had names
    }
  } catch { /* none saved */ }
  return { joined: ['five-a-week'], created: [] };
}
export function savePods(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* kept until reload */ }
}

// Each member's petal color, 0 to 5. Everyone in a pod gets a different one, and pods
// start at different colors. i: their place in the pod's members.
export const toneOf = (members, i) => ([...members[0]].reduce((n, c) => n + c.charCodeAt(0), 0) + i) % 6;

// Who is in a pod and how far along they are, with you in both once you join.
export function podStats(p, s) {
  const inIt = p.own || s.joined.includes(p.id);
  const you = inIt && ROADMAPS.mine ? report(ROADMAPS.mine).percent : null;
  const n = p.members.length;
  return {
    people: inIt ? ['You', ...p.members] : p.members,
    average: you == null ? p.average ?? null : n ? Math.round((p.average * n + you) / (n + 1)) : you,
  };
}
export const myPods = s => [...s.created, ...PODS.filter(p => s.joined.includes(p.id))];
export const openPods = s => PODS.filter(p => !s.joined.includes(p.id) && p.members.length < POD_SIZE);

const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
const topicOf = role => TOPICS.find(t => Object.keys(t.roles).some(r => same(r, role)));

// Why a pod suits a roadmap: its role counts for half, and the skills you still need for half.
function fit(p, g) {
  const gaps = g.skills.filter(s => !(s.level >= READY)).map(s => s.id);
  const shared = gaps.filter(id => p.skills.includes(id));
  const sameRole = same(p.role, g.role), topic = topicOf(g.role);
  const related = !sameRole && topic && topicOf(p.role) === topic;
  const names = shared.map(id => SKILLS.find(s => s.id === id)?.label).filter(Boolean);
  return {
    score: (sameRole ? 50 : related ? 25 : 0) + (gaps.length ? 50 * shared.length / gaps.length : 0),
    why: [
      sameRole ? 'Same role as your roadmap' : related ? 'Close to the role on your roadmap' : null,
      names.length ? `Covers ${names.length === 1 ? 'a skill' : 'skills'} you need: ${names.join(', ')}` : null,
    ].filter(Boolean),
  };
}
export const recommendedPods = (s, g, n = 3) => openPods(s).map(p => ({ ...p, ...fit(p, g) }))
  .filter(p => p.score > 0).sort((a, b) => b.score - a.score).slice(0, n);
