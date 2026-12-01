// Paths a learner can follow, pods they can join, and the skill library used
// when they build a path of their own. Sample data.

export const SKILL_LIBRARY = [
  'Defining success metrics', 'SQL for product analytics', 'Data storytelling',
  'Experiment design', 'Prototyping', 'Roadmapping', 'Stakeholder communication',
  'System design fundamentals', 'Algorithms under time pressure', 'Containers and deployment',
  'Testing and CI', 'Reading unfamiliar codebases', 'Distributed systems', 'API design',
  'Statistical reasoning', 'Dashboard design', 'SQL optimisation', 'Communicating findings',
  'Usability testing', 'Portfolio case studies', 'Design systems', 'Accessibility',
  'Interaction design', 'Cloud architecture', 'Security fundamentals', 'Machine learning basics',
  'Prompt engineering', 'Technical writing', 'Behavioral interviews', 'Negotiation',
];

// Preset paths a learner can add. The four with `core: true` ship with a
// roadmap; the rest are added from the Add path browser.
export const PATH_LIBRARY = [
  {
    id: 'pm', title: 'Product Manager', core: true, roadmap: 'PM Foundations',
    course: 'Using BigQuery Machine Learning for Inference', currentModule: 'Defining success metrics',
    badges: ['Data Fundamentals', 'SQL Basics', 'Product Analytics', 'Prototyping'],
    skills: ['Defining success metrics', 'SQL for product analytics', 'Data storytelling', 'Experiment design', 'Prototyping'],
    done: ['SQL for product analytics', 'Experiment design', 'Prototyping'],
  },
  {
    id: 'swe', title: 'Software Engineer', core: true, roadmap: 'Backend Foundations',
    course: 'Designing Scalable APIs on Google Cloud', currentModule: 'System design fundamentals',
    badges: ['Data Structures', 'Cloud Basics', 'Containers'],
    skills: ['System design fundamentals', 'Algorithms under time pressure', 'Containers and deployment', 'Testing and CI', 'Reading unfamiliar codebases'],
    done: ['Containers and deployment', 'Testing and CI'],
  },
  {
    id: 'data', title: 'Data Analyst', core: true, roadmap: 'Analytics Foundations',
    course: 'Derive Insights from BigQuery Data', currentModule: 'Communicating findings',
    badges: ['SQL Basics', 'Data Visualisation'],
    skills: ['Communicating findings', 'Statistical reasoning', 'Dashboard design', 'SQL optimisation'],
    done: ['Dashboard design', 'SQL optimisation'],
  },
  {
    id: 'ux', title: 'UX Designer', core: true, roadmap: 'Product Design Foundations',
    course: 'Designing for Accessibility', currentModule: 'Usability testing',
    badges: ['Design Systems', 'Prototyping'],
    skills: ['Usability testing', 'Portfolio case studies', 'Design systems', 'Accessibility'],
    done: ['Design systems', 'Accessibility'],
  },
  {
    id: 'cloud', title: 'Cloud Engineer', roadmap: 'Cloud Infrastructure',
    course: 'Architecting with Google Compute Engine', currentModule: 'Cloud architecture',
    badges: ['Cloud Basics'],
    skills: ['Cloud architecture', 'Containers and deployment', 'Security fundamentals', 'System design fundamentals'],
    done: ['Containers and deployment'],
  },
  {
    id: 'ml', title: 'ML Engineer', roadmap: 'Machine Learning Foundations',
    course: 'Machine Learning on Vertex AI', currentModule: 'Machine learning basics',
    badges: ['Data Fundamentals'],
    skills: ['Machine learning basics', 'Statistical reasoning', 'API design', 'Prompt engineering'],
    done: ['Statistical reasoning'],
  },
  {
    id: 'sec', title: 'Security Analyst', roadmap: 'Security Foundations',
    course: 'Security in Google Cloud', currentModule: 'Security fundamentals',
    badges: [],
    skills: ['Security fundamentals', 'Cloud architecture', 'Technical writing', 'Reading unfamiliar codebases'],
    done: [],
  },
  {
    id: 'ba', title: 'Business Analyst', roadmap: 'Business Analytics',
    course: 'Business Intelligence with Looker', currentModule: 'Stakeholder communication',
    badges: ['Data Visualisation'],
    skills: ['Stakeholder communication', 'Dashboard design', 'SQL for product analytics', 'Communicating findings'],
    done: ['Dashboard design'],
  },
  {
    id: 'devops', title: 'DevOps Engineer', roadmap: 'Reliability Foundations',
    course: 'Site Reliability Engineering on Google Cloud', currentModule: 'Containers and deployment',
    badges: ['Containers'],
    skills: ['Containers and deployment', 'Testing and CI', 'Cloud architecture', 'Distributed systems'],
    done: ['Testing and CI'],
  },
  {
    id: 'tpm', title: 'Technical Program Manager', roadmap: 'Program Management',
    course: 'Delivering Technical Programs', currentModule: 'Stakeholder communication',
    badges: [],
    skills: ['Stakeholder communication', 'Roadmapping', 'System design fundamentals', 'Technical writing'],
    done: ['Roadmapping'],
  },
];

export const getPathDef = id => PATH_LIBRARY.find(p => p.id === id);

// Pods a learner can browse and join. `mine` marks the one they start in.
export const SEED_PODS = [
  {
    id: 'pm-12', name: 'PM Intern Pod 12', pathId: 'pm', weeklySlot: 'Thu 6:00 PM', zone: 'ET',
    mine: true, streakWeeks: 3,
    members: [
      { name: 'Alex R. (you)', initials: 'AR', index: 0, progress: 60, module: 'Module 4', you: true },
      { name: 'Priya S.', initials: 'PS', index: 1, progress: 66, module: 'Module 4' },
      { name: 'Sam K.', initials: 'SK', index: 2, progress: 58, module: 'Module 4' },
      { name: 'Dev M.', initials: 'DM', index: 4, progress: 71, module: 'Module 5' },
      { name: 'Noor H.', initials: 'NH', index: 5, progress: 49, module: 'Module 3' },
    ],
  },
  {
    id: 'pm-7', name: 'PM Case Crackers', pathId: 'pm', weeklySlot: 'Tue 7:00 PM', zone: 'ET', streakWeeks: 6,
    members: [
      { name: 'Jo F.', initials: 'JF', index: 3, progress: 72, module: 'Module 5' },
      { name: 'Mina T.', initials: 'MT', index: 6, progress: 64, module: 'Module 4' },
      { name: 'Ravi P.', initials: 'RP', index: 2, progress: 58, module: 'Module 4' },
    ],
  },
  {
    id: 'swe-3', name: 'SWE Mock Loop', pathId: 'swe', weeklySlot: 'Wed 8:00 PM', zone: 'PT', streakWeeks: 2,
    members: [
      { name: 'Kai L.', initials: 'KL', index: 1, progress: 80, module: 'Module 6' },
      { name: 'Tess O.', initials: 'TO', index: 4, progress: 55, module: 'Module 4' },
      { name: 'Hugo B.', initials: 'HB', index: 5, progress: 61, module: 'Module 4' },
      { name: 'Ana V.', initials: 'AV', index: 0, progress: 47, module: 'Module 3' },
    ],
  },
  {
    id: 'data-5', name: 'Analytics Study Group', pathId: 'data', weeklySlot: 'Mon 6:30 PM', zone: 'CT', streakWeeks: 4,
    members: [
      { name: 'Ife A.', initials: 'IA', index: 2, progress: 69, module: 'Module 5' },
      { name: 'Luc D.', initials: 'LD', index: 6, progress: 52, module: 'Module 3' },
    ],
  },
  {
    id: 'ux-2', name: 'Portfolio Critique Circle', pathId: 'ux', weeklySlot: 'Sat 11:00 AM', zone: 'ET', streakWeeks: 8,
    members: [
      { name: 'Zoe M.', initials: 'ZM', index: 3, progress: 74, module: 'Module 5' },
      { name: 'Eli K.', initials: 'EK', index: 1, progress: 63, module: 'Module 4' },
      { name: 'Ruth N.', initials: 'RN', index: 5, progress: 58, module: 'Module 4' },
    ],
  },
];

export const SEED_MESSAGES = {
  'pm-12': [
    { id: 'm1', who: 'Priya S.', initials: 'PS', index: 1, text: 'Finished Evaluating model performance. The last lab is much easier than it looks.', at: '2h ago' },
    { id: 'm2', who: 'Sam K.', initials: 'SK', index: 2, text: 'How literal should the metric tradeoff answer be? I keep over-explaining.', at: '5h ago' },
    { id: 'm3', who: 'Dev M.', initials: 'DM', index: 4, text: 'Shared a one-pager on success metrics in the resources tab.', at: 'yesterday' },
  ],
};

export const SEED_EVENTS = {
  'pm-12': [
    {
      id: 'e1', title: 'Weekly practice session', day: 'Thu', time: '6:00 PM', zone: 'ET',
      note: 'Peer mock interviews. Topic: success metrics.', going: ['Alex R. (you)', 'Priya S.', 'Sam K.', 'Dev M.'],
    },
  ],
};
