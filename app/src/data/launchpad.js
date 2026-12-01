// Example mentors (pods are in pods.js). All of them are invented, including where they have worked.
import { TOPICS } from './builder.js';
import { builtRoadmaps } from './buildRoadmap.js';
import { ROADMAPS } from './roadmaps.js';

// jobs: newest first. years is their time in that job.
// peer: a student a year ahead who interned in the role.
// help: what they can give feedback on (ids from HELP in mentors.js).
// next, hour: days until they are free, and the first hour of the day they take.
export const MENTORS = [
  { id: 'priya', name: 'Priya N.', jobs: [['Software engineer', 'Google', 4], ['Software engineer', 'Spotify', 3]], rating: 4.9, ratings: 128, skills: ['python', 'databases', 'cloud', 'kubernetes'], help: ['career', 'interviews', 'resume'], next: 3, hour: 16 },
  { id: 'marcus', name: 'Marcus T.', jobs: [['Cloud engineer', 'Salesforce', 2], ['Software engineer', 'Google', 5]], rating: 4.8, ratings: 64, skills: ['cloud', 'iam', 'kubernetes', 'terraform', 'databases'], help: ['interviews', 'portfolio', 'offers'], next: 1, hour: 12 },
  { id: 'elena', name: 'Elena R.', peer: true, jobs: [['Software engineer', 'Google', 1]], rating: 4.9, ratings: 23, skills: ['python', 'databases'], help: ['resume', 'linkedin'], next: 2, hour: 18 },
  { id: 'jonah', name: 'Jonah K.', jobs: [['Data analyst', 'Target', 6]], rating: 4.7, ratings: 91, skills: ['spreadsheets', 'sql', 'dashboards', 'data-sharing', 'statistics'], help: ['resume', 'career', 'offers'], next: 4, hour: 16 },
  { id: 'mei', name: 'Mei L.', peer: true, jobs: [['Data analyst', 'Spotify', 1]], rating: 4.8, ratings: 17, skills: ['spreadsheets', 'sql', 'dashboards'], help: ['interviews', 'resume', 'portfolio'], next: 1, hour: 17 },
  { id: 'omar', name: 'Omar S.', jobs: [['Data engineer', 'Netflix', 3], ['Data analyst', 'Google', 4]], rating: 4.9, ratings: 112, skills: ['sql', 'python', 'databases', 'data-lakes', 'pipelines', 'dashboards'], help: ['career', 'interviews'], next: 6, hour: 11 },
  { id: 'ana', name: 'Ana P.', jobs: [['Cloud engineer', 'Google', 5]], rating: 4.8, ratings: 76, skills: ['cloud', 'iam', 'kubernetes', 'terraform', 'networking'], help: ['portfolio', 'resume', 'career'], next: 2, hour: 9 },
  { id: 'dev', name: 'Dev M.', jobs: [['Machine learning engineer', 'Google', 3], ['Data scientist', 'Adobe', 4]], rating: 4.9, ratings: 87, skills: ['python', 'sql', 'pipelines', 'ml', 'mlops', 'statistics', 'genai-data'], help: ['interviews', 'portfolio'], next: 5, hour: 15 },
  { id: 'sara', name: 'Sara W.', jobs: [['Security analyst', 'Cisco', 5]], rating: 4.7, ratings: 52, skills: ['sql', 'iam', 'networking', 'incident'], help: ['interviews', 'linkedin', 'career'], next: 3, hour: 10 },
  { id: 'lena', name: 'Lena B.', jobs: [['Business analyst', 'Deloitte', 8], ['Data analyst', 'Target', 3]], rating: 4.8, ratings: 143, skills: ['spreadsheets', 'sql', 'dashboards', 'collaboration'], help: ['resume', 'career', 'offers', 'linkedin'], next: 8, hour: 13 },
  { id: 'theo', name: 'Theo A.', jobs: [['Data scientist', 'Spotify', 5]], rating: 4.6, ratings: 38, skills: ['sql', 'python', 'statistics', 'ml'], help: ['portfolio', 'interviews'], next: 1, hour: 10 },
  { id: 'nadia', name: 'Nadia F.', jobs: [['AI engineer', 'Adobe', 2], ['Software engineer', 'Salesforce', 6]], rating: 4.9, ratings: 71, skills: ['python', 'prompting', 'genai', 'rag', 'ai-apps'], help: ['portfolio', 'career', 'interviews'], next: 4, hour: 17 },
  { id: 'ravi', name: 'Ravi C.', jobs: [['DevOps engineer', 'Netflix', 9], ['Cloud engineer', 'Cisco', 5]], rating: 4.7, ratings: 156, skills: ['cloud', 'iam', 'kubernetes', 'terraform'], help: ['career', 'interviews', 'offers'], next: 7, hour: 12 },
  { id: 'grace', name: 'Grace O.', jobs: [['Site reliability engineer', 'Google', 7], ['DevOps engineer', 'Adobe', 4]], rating: 4.8, ratings: 95, skills: ['cloud', 'kubernetes', 'terraform', 'incident'], help: ['interviews', 'resume'], next: 2, hour: 14 },
  { id: 'luis', name: 'Luis G.', jobs: [['Operations specialist', 'Target', 6]], rating: 4.6, ratings: 29, skills: ['spreadsheets', 'collaboration', 'no-code', 'dashboards'], help: ['resume', 'linkedin', 'career'], next: 1, hour: 15 },
  { id: 'hana', name: 'Hana Y.', jobs: [['Agent developer', 'Salesforce', 1], ['Application developer', 'Cisco', 4]], rating: 4.7, ratings: 33, skills: ['prompting', 'rag', 'agents', 'databases', 'genai', 'kubernetes'], help: ['portfolio', 'linkedin'], next: 3, hour: 18 },
  { id: 'sam', name: 'Sam D.', peer: true, jobs: [['Security analyst', 'Google', 1]], rating: 4.8, ratings: 14, skills: ['sql', 'iam', 'networking'], help: ['resume', 'interviews'], next: 2, hour: 16 },
  { id: 'ivy', name: 'Ivy J.', jobs: [['Project coordinator', 'Deloitte', 12]], rating: 4.9, ratings: 104, skills: ['spreadsheets', 'collaboration', 'no-code', 'prompting'], help: ['career', 'offers', 'linkedin', 'resume'], next: 9, hour: 11 },
];

// Stands in until you build a roadmap. The picker labels it.
const EXAMPLE = { id: 'example', example: true, role: 'Software engineer', company: 'Google', skills: ['python', 'databases', 'cloud', 'kubernetes'].map(id => ({ id })) };

// The roadmaps Launchpad can match to: the ones you built, newest first, then the rest you manage.
export const myRoadmaps = () => {
  const built = builtRoadmaps();
  const managed = Object.entries(ROADMAPS).map(([id, r]) => ({ ...r, id, role: r.role.replace(/^./, c => c.toUpperCase()) }));
  return [...(built.length ? built : [EXAMPLE]), ...managed];
};

const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
const topicOf = role => TOPICS.find(t => Object.keys(t.roles).some(r => same(r, role)));

// How close a mentor is to your goal: 50 for the role, 20 for the company, 30 for the skills.
// Having left the role earns 40, an internship in it 35. A part your roadmap doesn't have (no company, no
// skills) is left out, and the rest is scaled to 100.
export function match(m, g) {
  const roleJob = m.jobs.find(j => same(j[0], g.role));
  const companyJob = g.company && m.jobs.find(j => same(j[1], g.company));
  const ids = g.skills.map(s => s.id), shared = ids.filter(id => m.skills.includes(id)).length;
  const got = (!roleJob ? 0 : m.peer ? 35 : roleJob === m.jobs[0] ? 50 : 40) + (companyJob ? 20 : 0) + (ids.length ? 30 * shared / ids.length : 0);
  const of = 50 + (g.company ? 20 : 0) + (ids.length ? 30 : 0);
  const current = m.jobs[0];
  const label = roleJob && m.peer ? 'A year ahead of you'
    : roleJob === current ? 'Works in the role'
    : roleJob ? 'Worked in the role' : null; // otherwise their job title already says it
  // the company you want, when they used to work there
  const ex = companyJob && companyJob !== current ? companyJob[1] : null;
  const percent = Math.round(100 * got / of), topic = topicOf(g.role);
  // relevant: they know the role, or one close to it
  const relevant = !!roleJob || percent >= 50 || (!!topic && m.jobs.some(j => topicOf(j[0]) === topic));
  return { percent, label, ex, relevant };
}

// The best matches, or with no roadmap (g is null) the top rated.
export const topMentors = (g, n = 3) => MENTORS.map(m => ({ m, match: g && match(m, g) }))
  .sort((a, b) => (g ? b.match.percent - a.match.percent : 0) || b.m.rating - a.m.rating || b.m.ratings - a.m.ratings).slice(0, n);
