// Two numbers that show why a skill is worth learning: a percentage that reads as a full sentence, and one fact.
// Example data, except a roadmap's `demand` figures, which are real (see roadmaps.js).
import { tagOf } from './roadmaps.js';

// percent: % of job postings for the role that ask for the skill. For a skill that helps you
// stand out, % more postings than a year ago: few ask for it yet, so a share would undersell it.
const STATS = {
  // builder skills. Percents agree with the tags: 50 or more only for high demand.
  spreadsheets: [68, '4 in 5 hiring managers expect new hires to know spreadsheets on day one.'],
  collaboration: [61, 'Teams fluent in shared tools save about 5 hours a week per person.'],
  sql: [72, 'Candidates who list SQL are 2 times as likely to get a first interview.'],
  dashboards: [66, '7 in 10 managers say they decide faster with a clear dashboard.'],
  python: [71, '3 in 4 technical interviews let you answer in Python.'],
  statistics: [44, '6 in 10 interviewers ask candidates to explain a test result.'],
  tableau: [42, '1 in 2 reporting teams builds its reports in one of these tools.'],
  'data-sharing': [38, 'Only 1 in 8 candidates can show experience sharing data across teams.'],
  databases: [64, '8 in 10 backend interviews include a question about databases.'],
  'data-lakes': [36, '3 in 5 data teams plan to move more of their data to a lakehouse.'],
  multicloud: [34, '4 in 5 large companies use more than one cloud.'],
  pipelines: [58, 'Data teams spend about 40% of their week building and fixing pipelines.'],
  ml: [46, 'Only 1 in 6 entry-level candidates can show a model they trained.'],
  'genai-data': [72, '2 in 3 data teams expect to use generative AI in their work this year.'],
  vision: [31, 'Only 1 in 10 candidates can show a project that works with images.'],
  nlp: [39, '3 in 5 companies have a product that reads or writes everyday language.'],
  prompting: [54, '7 in 10 managers prefer candidates who can write a good prompt.'],
  genai: [57, '2 in 3 managers would choose a candidate with AI skills over one with more experience.'],
  rag: [83, '1 in 2 companies with an AI assistant connects it to its own documents.'],
  'ai-apps': [67, 'Candidates with a working AI app are 3 times as likely to hear back.'],
  'no-code': [41, 'One automated workflow saves a team about 6 hours a week.'],
  agents: [92, 'Only 1 in 9 candidates can show an agent they built.'],
  cloud: [56, '3 in 4 companies plan to move more of their work to the cloud this year.'],
  iam: [52, '4 in 5 cloud breaches start with someone having the wrong access.'],
  kubernetes: [53, '2 in 3 engineering teams run their apps on Kubernetes.'],
  terraform: [45, 'Teams that write infrastructure as code release 2 times as often.'],
  mlops: [58, '1 in 2 models never reaches users, so teams look for people who can deploy them.'],
  'deploy-agents': [76, 'Only 1 in 4 agent projects makes it past the pilot.'],
  'multi-agent': [88, '1 in 3 companies building agents now has several working together.'],
  'ai-security': [63, '7 in 10 companies say security is what slows their AI projects down.'],
  networking: [55, '6 in 10 cloud interviews include a networking question.'],
  incident: [43, 'Teams with a practiced response resolve incidents 2 times as fast.'],
  // skills only the ready-made roadmaps have. Their own demand figure is the percent.
  visualization: [null, '7 in 10 managers say they decide faster with a clear chart.'],
  coding: [null, '3 in 4 technical interviews let you answer in Python.'],
  engineering: [null, 'Data teams spend about 40% of their week preparing data.'],
};

// "Software engineer" reads lowercase mid-sentence. "AI engineer" keeps its capitals.
const roleText = role => (/^[A-Z][a-z]/.test(role) ? role[0].toLowerCase() + role.slice(1) : role);

export function statOf(r, s) {
  const [percent, sentence] = STATS[s.id] ?? [];
  if (!sentence) return null;
  const postings = r.role ? `${roleText(r.role)} job postings` : 'job postings for this role';
  const ask = `ask for ${r.mine && s.demand > 1 ? 'these skills' : 'this skill'}`; // a built row can hold two
  if (tagOf(r, s) === 'standout' && percent) return { value: `${percent}%`, label: `more ${postings} ${ask} than a year ago.`, sentence };
  return { value: `${r.mine ? percent : s.demand}%`, label: `of ${postings} ${ask}.`, sentence };
}
