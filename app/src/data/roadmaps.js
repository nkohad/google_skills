// Roadmap content.
// Real: every offering (skills.google, Dec 1, 2026) and every `demand` figure (SOURCE).
// Example: `level` and `progress`, the student's own standing.
// Descriptions are shortened from the live ones.
//
// demand: % of data analyst postings that mention the skill (its family in SOURCE)
// level: % of what the role needs that the student can already do
// learn / prove: what Google Skills has for it. Courses teach a skill and skill
// badge courses prove it. Paths and certificates cover a whole role, so they sit
// on the roadmap (`whole`), not on a skill.
export const READY = 80; // at this level a skill counts as one you have

// difficulty is for the Level filter: like the live cards, ours don't show it
const course = (title, duration, difficulty, description, more) => ({ type: 'course', title, duration, difficulty, description, ...more });
const badge = (...args) => ({ ...course(...args), skillBadge: true, credential: 'badge' });

export const ROADMAPS = {
  'data-analyst': {
    title: 'Become a data analyst',
    role: 'data analyst',
    managed: 'Managed by you',
    updated: 'Last updated 2 days ago', // example
    hours: 6, // a week, example. Add `company` for a roadmap aimed at one.
    source: { label: '2,585 data analyst postings, InterviewStack.io, May 2026', href: 'https://dev.to/gnana_6392e836fd500a957dc/data-analyst-skills-companies-want-in-2026-2500-posting-analysis-2518' },
    skills: [
      { id: 'visualization', name: 'Data visualization', demand: 74, level: 40,
        learn: [course('Analyzing and Visualizing Data in Looker', '5 hours 45 minutes', 'introductory', 'Explore and analyze data in Looker, create your own metrics, and build dashboards to share what you find.', { progress: .4 })],
        prove: [badge('Prepare Data for Looker Dashboards and Reports', '1 hour 15 minutes', 'introductory', 'Complete the introductory Prepare Data for Looker Dashboards and Reports skill badge course to demonstrate skills in filtering, sorting and pivoting data, and merging Explore results.')] },
      { id: 'sql', name: 'SQL', demand: 72, level: 60,
        learn: [course('BigQuery for Data Analysts', '5 hours', 'intermediate', 'This course is designed for data analysts who want to learn about using BigQuery for their data analysis needs.', { progress: .75 })],
        prove: [badge('Derive Insights from BigQuery Data', '45 minutes', 'introductory', 'Complete the introductory Derive Insights from BigQuery Data skill badge course to demonstrate skills in the following: Write SQL queries. Query public tables.')] },
      { id: 'coding', name: 'Python and coding', demand: 54, level: 35, learn: [], prove: [] },
      { id: 'engineering', name: 'Data engineering foundations', demand: 52, level: 20,
        learn: [course('Developing Data Models with LookML', '7 hours', 'intermediate', 'Build and maintain scalable, performant LookML (Looker Modeling Language) models.')],
        prove: [badge('Prepare Data for ML APIs on Google Cloud', '45 minutes', 'introductory', 'Complete the introductory Prepare Data for ML APIs on Google Cloud skill badge course to demonstrate skills in running data pipelines and calling ML APIs.'), badge('Build a Data Mesh with Knowledge Catalog', '1 hour', 'introductory', 'Complete the introductory Build a Data Mesh with Knowledge Catalog skill badge course to demonstrate skills in tagging assets and assessing data quality.')] },
      { id: 'statistics', name: 'Statistics', demand: 48, level: 85 },
      { id: 'spreadsheets', name: 'Spreadsheets', demand: 36, level: 90 },
      { id: 'ml', name: 'Machine learning', demand: 20, level: 0,
        learn: [course('Launching into Machine Learning', '17 hours', 'introductory', 'The course begins with a discussion about data: how to improve data quality and perform exploratory data analysis.')],
        prove: [badge('Create ML Models with BigQuery ML', '30 minutes', 'intermediate', 'Complete the intermediate Create ML Models with BigQuery ML skill badge to demonstrate skills in creating and evaluating ML models to make predictions.')] },
    ],
    whole: [
      { type: 'learning_path', title: 'Data Analyst', description: 'Google Cloud’s path for the whole role: courses, labs and skill badges.', meta: '14 activities' },
      { type: 'learning_path', title: 'Beginner: Google Cloud Data Analytics Certificate', credential: 'certificate', description: 'A certificate you can share with employers.', meta: 'Certificate, 5 activities' },
    ],
  },
};

// Progress counts each skill by how often employers ask for it.
export function report(r) {
  const total = r.skills.reduce((n, s) => n + s.demand, 0);
  const gain = s => (s.demand * (100 - s.level)) / total; // points of progress left in a skill
  const build = r.skills.filter(s => s.level < READY).sort((a, b) => gain(b) - gain(a));
  return {
    percent: Math.floor(r.skills.reduce((n, s) => n + s.demand * s.level, 0) / total),
    have: r.skills.filter(s => s.level >= READY),
    build, // biggest gain first
    gain: s => Math.round(gain(s)),
  };
}

// The tag on a skill. Read by id, so roadmaps saved earlier get tags too.
// A roadmap with demand figures: high demand is half its postings or more. One built from
// answers has no figures, so COMMON stands in (our pick, example data). STANDOUT is always
// our pick: skills fewer candidates have. High demand wins when a skill is both.
export const HIGH_DEMAND = 50;
const COMMON = ['spreadsheets', 'sql', 'dashboards', 'python', 'collaboration', 'databases', 'pipelines', 'cloud', 'iam', 'kubernetes', 'networking', 'genai', 'prompting'];
const STANDOUT = ['ml', 'data-sharing', 'multicloud', 'genai-data', 'vision', 'nlp', 'rag', 'ai-apps', 'no-code', 'agents', 'deploy-agents', 'multi-agent', 'ai-security', 'mlops'];
export const tagOf = (r, s) => {
  if (r.mine ? COMMON.includes(s.id) : s.demand >= HIGH_DEMAND) return 'high';
  return STANDOUT.includes(s.id) ? 'standout' : null;
};

// Everything to take: each skill's offerings, biggest gain first, then the whole-role paths.
export const offerings = r => [
  ...report(r).build.flatMap(s => [...(s.learn || []), ...(s.prove || [])].map(c => ({ ...c, skill: s.id }))),
  ...r.whole,
];
