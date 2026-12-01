// Sample data for the prototype. Invented people, invented reviews.
// Nothing here is a real mentor or a real quote.
//
// Review text is written to match its star rating: a 3-star review reads like
// a 3-star review. The displayed sample also roughly matches each mentor's
// rating breakdown, so the page does not claim 14% four-star reviews and then
// show nothing but five-star ones.

export const GOALS = [
  {
    id: 'pm',
    title: 'Product Manager',
    short: 'PM',
    roadmap: 'PM Foundations',
    course: 'Using BigQuery Machine Learning for Inference',
    currentModule: 'Defining success metrics',
    badges: ['Data Fundamentals', 'SQL Basics', 'Product Analytics', 'Prototyping'],
    gaps: [
      { skill: 'Defining success metrics', demand: 'High', status: 'In progress', source: 'Role listings' },
      { skill: 'SQL for product analytics', demand: 'High', status: 'Done', source: 'Role listings' },
      { skill: 'Data storytelling', demand: 'Medium', status: 'Not started', source: 'Role listings' },
      { skill: 'Experiment design', demand: 'Medium', status: 'Done', source: 'Resume gap' },
      { skill: 'Prototyping', demand: 'Low', status: 'Done', source: 'Resume gap' },
    ],
  },
  {
    id: 'swe',
    title: 'Software Engineer',
    short: 'SWE',
    roadmap: 'Backend Foundations',
    course: 'Designing Scalable APIs on Google Cloud',
    currentModule: 'System design fundamentals',
    badges: ['Data Structures', 'Cloud Basics', 'Containers'],
    gaps: [
      { skill: 'System design fundamentals', demand: 'High', status: 'In progress', source: 'Role listings' },
      { skill: 'Algorithms under time pressure', demand: 'High', status: 'Not started', source: 'Role listings' },
      { skill: 'Containers and deployment', demand: 'Medium', status: 'Done', source: 'Role listings' },
      { skill: 'Testing and CI', demand: 'Medium', status: 'Done', source: 'Resume gap' },
      { skill: 'Reading unfamiliar codebases', demand: 'Low', status: 'Not started', source: 'Resume gap' },
    ],
  },
  {
    id: 'data',
    title: 'Data Analyst',
    short: 'Data',
    roadmap: 'Analytics Foundations',
    course: 'Derive Insights from BigQuery Data',
    currentModule: 'Communicating findings',
    badges: ['SQL Basics', 'Data Visualisation'],
    gaps: [
      { skill: 'Communicating findings', demand: 'High', status: 'In progress', source: 'Role listings' },
      { skill: 'Statistical reasoning', demand: 'High', status: 'Not started', source: 'Role listings' },
      { skill: 'Dashboard design', demand: 'Medium', status: 'Done', source: 'Role listings' },
      { skill: 'SQL optimisation', demand: 'Medium', status: 'Done', source: 'Resume gap' },
    ],
  },
  {
    id: 'ux',
    title: 'UX Designer',
    short: 'UX',
    roadmap: 'Product Design Foundations',
    course: 'Designing for Accessibility',
    currentModule: 'Usability testing',
    badges: ['Design Systems', 'Prototyping'],
    gaps: [
      { skill: 'Usability testing', demand: 'High', status: 'In progress', source: 'Role listings' },
      { skill: 'Portfolio case studies', demand: 'High', status: 'Not started', source: 'Resume gap' },
      { skill: 'Design systems', demand: 'Medium', status: 'Done', source: 'Role listings' },
      { skill: 'Accessibility', demand: 'Medium', status: 'Done', source: 'Role listings' },
    ],
  },
];

export const getGoal = id => GOALS.find(g => g.id === id) || GOALS[0];

export const SESSION_TYPES = ['Mock interview', 'Resume review', 'Career advice', 'Portfolio review'];

export const SORTS = [
  { id: 'relevance', label: 'Relevance to your roadmap' },
  { id: 'rating', label: 'Top rated' },
  { id: 'reviews', label: 'Most reviews' },
  { id: 'experience', label: 'Most experienced' },
  { id: 'soonest', label: 'Available soonest' },
];

export const DAYS = [
  { n: '23', label: 'MON', full: 'Monday, Nov 23', iso: '2026-11-23' },
  { n: '24', label: 'TUE', full: 'Tuesday, Nov 24', iso: '2026-11-24' },
  { n: '25', label: 'WED', full: 'Wednesday, Nov 25', iso: '2026-11-25' },
  { n: '26', label: 'THU', full: 'Thursday, Nov 26', iso: '2026-11-26' },
  { n: '27', label: 'FRI', full: 'Friday, Nov 27', iso: '2026-11-27' },
  { n: '28', label: 'SAT', full: 'Saturday, Nov 28', iso: '2026-11-28' },
];

// Every mentor offers every session type unless noted, so a learner can book
// career advice or a portfolio review, not only a mock interview.
const ALL_TYPES = SESSION_TYPES;

export const MENTORS = [
  {
    id: 'priya',
    availability: [{ day: 'Tue', from: 17, to: 19 }, { day: 'Thu', from: 17, to: 20 }, { day: 'Fri', from: 16, to: 17 }],
    name: 'Priya N.',
    initials: 'PN',
    avatarIndex: 1,
    role: 'Senior Product Manager',
    company: 'Fintech',
    years: 8,
    goals: ['pm'],
    rating: 4.9,
    reviewCount: 127,
    sessions: 312,
    responds: '~4h',
    timezone: 'Eastern Time (ET)',
    tz: 'ET',
    topics: ['Mock interview', 'PM cases', 'Resume'],
    sessionTypes: ALL_TYPES,
    nextSlot: 'Tue 5:00 PM',
    nextSlotDay: 24,
    roadmapSignal: '3 learners on your roadmap',
    verifiedOn: 'Oct 2026',
    about:
      'I review PM portfolios and run mock interviews for students moving into product. Most of my sessions are a 20-minute case run and 10 minutes of direct feedback on how you framed it. I read your roadmap progress before we start, so bring the part you are stuck on rather than a summary.',
    helpWith: ['Mock interview', 'PM case practice', 'Resume review', 'Portfolio', 'Behavioral', 'Offer negotiation'],
    breakdown: { 5: 86, 4: 10, 3: 3, 2: 1, 1: 0 },
    reviews: [
      {
        name: 'Sam K.', initials: 'SK', index: 2, who: 'CS student, 3rd year', stars: 5, date: 'Nov 12, 2026',
        text: 'Walked me through two case prompts and pointed at the exact gap in how I framed tradeoffs. Came in knowing which modules I had finished, so we skipped the warm-up.',
      },
      {
        name: 'Riya M.', initials: 'RM', index: 3, who: 'MS Analytics', stars: 5, date: 'Nov 4, 2026',
        text: 'Rewrote the way I talk about my capstone. The before and after was night and day.',
      },
      {
        name: 'Ben A.', initials: 'BA', index: 4, who: 'Career switcher', stars: 4, date: 'Oct 28, 2026',
        text: 'Useful and direct. We ran out of time before the behavioral half, so I got less than I hoped for out of the second question.',
      },
      {
        name: 'Chris D.', initials: 'CD', index: 5, who: '2nd year', stars: 3, date: 'Oct 9, 2026',
        text: 'Fine session, but most of it was advice I had already read. Probably better once I have something concrete to review.',
      },
    ],
  },
  {
    id: 'marcus',
    availability: [{ day: 'Wed', from: 19, to: 21 }, { day: 'Thu', from: 18, to: 20 }],
    name: 'Marcus T.',
    initials: 'MT',
    avatarIndex: 2,
    role: 'Group Product Manager',
    company: 'Enterprise SaaS',
    years: 11,
    goals: ['pm'],
    rating: 4.8,
    reviewCount: 94,
    sessions: 201,
    responds: '~1 day',
    timezone: 'Pacific Time (PT)',
    tz: 'PT',
    topics: ['Career strategy', 'Interview prep'],
    sessionTypes: ALL_TYPES,
    nextSlot: 'Wed 7:30 PM',
    nextSlotDay: 25,
    roadmapSignal: '2 learners on your roadmap',
    verifiedOn: 'Sep 2026',
    about:
      'Eleven years in enterprise product. I am most useful on the strategy questions that trip people up in final rounds, and on deciding which of two offers actually moves your career.',
    helpWith: ['Career strategy', 'Interview prep', 'Final rounds', 'Offer choice'],
    breakdown: { 5: 80, 4: 14, 3: 4, 2: 2, 1: 0 },
    reviews: [
      {
        name: 'Tomas L.', initials: 'TL', index: 5, who: '4th year, CS', stars: 5, date: 'Nov 9, 2026',
        text: 'Gave me a way to compare two offers that had nothing to do with salary. Still thinking about it.',
      },
      {
        name: 'Ada N.', initials: 'AN', index: 6, who: 'MBA candidate', stars: 4, date: 'Oct 30, 2026',
        text: 'Strong on strategy. Slightly less helpful on the early-career questions I came in with, which is on me for booking the wrong session type.',
      },
    ],
  },
  {
    id: 'dana',
    availability: [{ day: 'Mon', from: 17, to: 18 }, { day: 'Tue', from: 17, to: 18 }, { day: 'Thu', from: 17, to: 19 }],
    name: 'Dana K.',
    initials: 'DK',
    avatarIndex: 3,
    role: 'Product Manager',
    company: 'Consumer',
    years: 5,
    goals: ['pm', 'ux'],
    rating: 5.0,
    reviewCount: 61,
    sessions: 88,
    responds: '~2h',
    timezone: 'Eastern Time (ET)',
    tz: 'ET',
    topics: ['New grad PM', 'Behavioral'],
    sessionTypes: ALL_TYPES,
    nextSlot: 'Mon 5:00 PM',
    nextSlotDay: 23,
    roadmapSignal: 'Completed this roadmap',
    verifiedOn: 'Nov 2026',
    about:
      'I went through the same PM Foundations path two years ago, so I know which modules feel pointless and which ones interviewers actually ask about.',
    helpWith: ['New grad PM', 'Behavioral', 'First 90 days', 'Portfolio'],
    breakdown: { 5: 97, 4: 3, 3: 0, 2: 0, 1: 0 },
    reviews: [
      {
        name: 'Nina P.', initials: 'NP', index: 6, who: '3rd year', stars: 5, date: 'Nov 15, 2026',
        text: 'She had done the exact path I am on. Told me which two modules to stop worrying about.',
      },
      {
        name: 'Omar H.', initials: 'OH', index: 0, who: 'New grad', stars: 5, date: 'Nov 2, 2026',
        text: 'Clearest half hour I have had on this. Left with three specific things to change in my resume.',
      },
    ],
  },
  {
    id: 'luis',
    availability: [{ day: 'Fri', from: 16, to: 18 }, { day: 'Sat', from: 10, to: 11 }],
    name: 'Luis R.',
    initials: 'LR',
    avatarIndex: 4,
    role: 'Principal PM',
    company: 'Cloud & AI',
    years: 13,
    goals: ['pm', 'swe'],
    rating: 4.7,
    reviewCount: 212,
    sessions: 430,
    responds: '~6h',
    timezone: 'Central Time (CT)',
    tz: 'CT',
    topics: ['System thinking', 'Exec comms'],
    sessionTypes: ALL_TYPES,
    nextSlot: 'Fri 4:00 PM',
    nextSlotDay: 27,
    roadmapSignal: '6 learners on your roadmap',
    verifiedOn: 'Aug 2026',
    about:
      'Thirteen years building cloud and AI products. I will push you on how you explain a technical decision to someone who does not share your context.',
    helpWith: ['System thinking', 'Exec comms', 'Technical depth'],
    breakdown: { 5: 74, 4: 18, 3: 6, 2: 1, 1: 1 },
    reviews: [
      {
        name: 'Grace T.', initials: 'GT', index: 1, who: 'MS CS', stars: 5, date: 'Nov 1, 2026',
        text: 'Made me re-explain my project until it was actually clear. Hard session, and the most useful one so far.',
      },
      {
        name: 'Ivan S.', initials: 'IS', index: 2, who: '4th year', stars: 4, date: 'Oct 22, 2026',
        text: 'Knows an enormous amount. The feedback came fast and I would have liked more time to write it down.',
      },
      {
        name: 'Hana W.', initials: 'HW', index: 3, who: 'Bootcamp grad', stars: 3, date: 'Oct 3, 2026',
        text: 'Pitched a level above where I am. Good mentor, wrong match for someone at my stage.',
      },
    ],
  },
  {
    id: 'amara',
    availability: [{ day: 'Mon', from: 18.5, to: 19.5 }, { day: 'Tue', from: 18.5, to: 19.5 }, { day: 'Thu', from: 18.5, to: 20.5 }],
    name: 'Amara O.',
    initials: 'AO',
    avatarIndex: 5,
    role: 'Senior PM, Analytics',
    company: 'Data products',
    years: 7,
    goals: ['pm', 'data'],
    rating: 4.9,
    reviewCount: 88,
    sessions: 176,
    responds: '~3h',
    timezone: 'Eastern Time (ET)',
    tz: 'ET',
    topics: ['Data storytelling', 'Mock interview'],
    sessionTypes: ALL_TYPES,
    nextSlot: 'Mon 6:30 PM',
    nextSlotDay: 23,
    roadmapSignal: '4 learners on your roadmap',
    verifiedOn: 'Oct 2026',
    about:
      'Analytics PM. If you can build the model but freeze when someone asks which metric matters, that is the conversation I have most often.',
    helpWith: ['Data storytelling', 'Success metrics', 'Mock interview'],
    breakdown: { 5: 88, 4: 9, 3: 2, 2: 1, 1: 0 },
    reviews: [
      {
        name: 'Alex R.', initials: 'AR', index: 0, who: '3rd year, CS', stars: 5, date: 'Nov 18, 2026',
        text: 'We spent the whole session on one question: which metric would you pick and why. Exactly what I needed.',
      },
      {
        name: 'Priya S.', initials: 'PS', index: 1, who: '3rd year', stars: 4, date: 'Nov 6, 2026',
        text: 'Really practical. Docked one star only because we overran and I had to drop off before the wrap-up.',
      },
    ],
  },
  {
    id: 'jon',
    availability: [{ day: 'Sat', from: 11, to: 13 }],
    name: 'Jon W.',
    initials: 'JW',
    avatarIndex: 6,
    role: 'Product Lead',
    company: 'Marketplace',
    years: 9,
    goals: ['pm', 'ux'],
    rating: 4.8,
    reviewCount: 143,
    sessions: 265,
    responds: '~8h',
    timezone: 'Mountain Time (MT)',
    tz: 'MT',
    topics: ['Portfolio review', 'Negotiation'],
    sessionTypes: ALL_TYPES,
    nextSlot: 'Sat 11:00 AM',
    nextSlotDay: 28,
    roadmapSignal: '1 learner on your roadmap',
    verifiedOn: 'Jul 2026',
    about:
      'Marketplace product lead. Good on portfolios and on the negotiation conversation most students avoid having.',
    helpWith: ['Portfolio review', 'Negotiation', 'Resume'],
    breakdown: { 5: 82, 4: 12, 3: 4, 2: 1, 1: 1 },
    reviews: [
      {
        name: 'Grace T.', initials: 'GT', index: 1, who: 'New grad', stars: 5, date: 'Oct 20, 2026',
        text: 'Talked me through asking for more. I did, and it worked.',
      },
      {
        name: 'Leo M.', initials: 'LM', index: 4, who: '4th year', stars: 4, date: 'Oct 11, 2026',
        text: 'Good portfolio feedback. Scheduling took a couple of tries because of the time difference.',
      },
    ],
  },

  // ---- Software engineering ----
  {
    id: 'kenji',
    availability: [{ day: 'Tue', from: 19, to: 20 }, { day: 'Thu', from: 19, to: 21 }, { day: 'Fri', from: 18, to: 19 }],
    name: 'Kenji A.',
    initials: 'KA',
    avatarIndex: 0,
    role: 'Staff Software Engineer',
    company: 'Infrastructure',
    years: 12,
    goals: ['swe'],
    rating: 4.9,
    reviewCount: 168,
    sessions: 340,
    responds: '~5h',
    timezone: 'Pacific Time (PT)',
    tz: 'PT',
    topics: ['System design', 'Coding interviews'],
    sessionTypes: ALL_TYPES,
    nextSlot: 'Tue 7:00 PM',
    nextSlotDay: 24,
    roadmapSignal: '5 learners on your roadmap',
    verifiedOn: 'Sep 2026',
    about:
      'Infrastructure engineer. I run the system design round the way it actually gets run, including the part where the interviewer interrupts you.',
    helpWith: ['System design', 'Coding interviews', 'Technical depth'],
    breakdown: { 5: 90, 4: 7, 3: 2, 2: 1, 1: 0 },
    reviews: [
      {
        name: 'Sam K.', initials: 'SK', index: 2, who: '3rd year, CS', stars: 5, date: 'Nov 14, 2026',
        text: 'Interrupted me three times on purpose, which is exactly what happens in the real thing. Worth it.',
      },
      {
        name: 'Dev M.', initials: 'DM', index: 4, who: 'MS CS', stars: 4, date: 'Oct 25, 2026',
        text: 'Excellent technically. I would have liked a written summary afterwards rather than only spoken feedback.',
      },
    ],
  },
  {
    id: 'rosa',
    availability: [{ day: 'Mon', from: 18, to: 19 }, { day: 'Wed', from: 18, to: 20 }, { day: 'Fri', from: 17, to: 18 }],
    name: 'Rosa B.',
    initials: 'RB',
    avatarIndex: 2,
    role: 'Software Engineer',
    company: 'Consumer apps',
    years: 4,
    goals: ['swe'],
    rating: 4.8,
    reviewCount: 52,
    sessions: 74,
    responds: '~1h',
    timezone: 'Eastern Time (ET)',
    tz: 'ET',
    topics: ['New grad SWE', 'Algorithms'],
    sessionTypes: ALL_TYPES,
    nextSlot: 'Mon 6:00 PM',
    nextSlotDay: 23,
    roadmapSignal: 'Completed this roadmap',
    verifiedOn: 'Nov 2026',
    about:
      'Four years in, so the new grad loop is still fresh. I am the right person for your first few mock interviews, not your last.',
    helpWith: ['New grad SWE', 'Algorithms', 'Behavioral'],
    breakdown: { 5: 85, 4: 13, 3: 2, 2: 0, 1: 0 },
    reviews: [
      {
        name: 'Noor H.', initials: 'NH', index: 5, who: '2nd year', stars: 5, date: 'Nov 17, 2026',
        text: 'Patient with a messy first attempt and showed me how to narrate while coding.',
      },
      {
        name: 'Ben A.', initials: 'BA', index: 4, who: 'Career switcher', stars: 4, date: 'Nov 3, 2026',
        text: 'Helpful and encouraging. For harder system design I will need someone more senior, which she said herself.',
      },
    ],
  },

  // ---- Data ----
  {
    id: 'theo',
    availability: [{ day: 'Wed', from: 18, to: 19 }, { day: 'Thu', from: 18, to: 19 }, { day: 'Sat', from: 9, to: 10 }],
    name: 'Theo M.',
    initials: 'TM',
    avatarIndex: 3,
    role: 'Analytics Lead',
    company: 'Retail',
    years: 10,
    goals: ['data', 'pm'],
    rating: 4.7,
    reviewCount: 76,
    sessions: 150,
    responds: '~12h',
    timezone: 'Central Time (CT)',
    tz: 'CT',
    topics: ['SQL interviews', 'Stakeholder comms'],
    sessionTypes: ALL_TYPES,
    nextSlot: 'Wed 6:00 PM',
    nextSlotDay: 25,
    roadmapSignal: '2 learners on your roadmap',
    verifiedOn: 'Aug 2026',
    about:
      'Analytics lead in retail. Most analyst candidates can write the query and cannot explain why anyone should care about the answer. That second half is what we work on.',
    helpWith: ['SQL interviews', 'Stakeholder comms', 'Dashboard critique'],
    breakdown: { 5: 76, 4: 17, 3: 5, 2: 1, 1: 1 },
    reviews: [
      {
        name: 'Riya M.', initials: 'RM', index: 3, who: 'MS Analytics', stars: 5, date: 'Nov 10, 2026',
        text: 'Tore apart my dashboard in the best way. I rebuilt it the same evening.',
      },
      {
        name: 'Chris D.', initials: 'CD', index: 5, who: '3rd year', stars: 3, date: 'Sep 28, 2026',
        text: 'Solid advice but the session started late and we only got through half of what I prepared.',
      },
    ],
  },

  // ---- UX ----
  {
    id: 'mira',
    availability: [{ day: 'Tue', from: 18, to: 19 }, { day: 'Wed', from: 18, to: 19 }, { day: 'Fri', from: 16.5, to: 17.5 }],
    name: 'Mira V.',
    initials: 'MV',
    avatarIndex: 6,
    role: 'Senior Product Designer',
    company: 'Health tech',
    years: 9,
    goals: ['ux'],
    rating: 4.9,
    reviewCount: 104,
    sessions: 198,
    responds: '~2h',
    timezone: 'Eastern Time (ET)',
    tz: 'ET',
    topics: ['Portfolio', 'Case studies'],
    sessionTypes: ALL_TYPES,
    nextSlot: 'Tue 6:00 PM',
    nextSlotDay: 24,
    roadmapSignal: '3 learners on your roadmap',
    verifiedOn: 'Oct 2026',
    about:
      'Product designer in health tech. Portfolio reviews are most of what I do: specifically, turning a pile of screens into a case study someone will read to the end.',
    helpWith: ['Portfolio', 'Case studies', 'Usability testing', 'Critique'],
    breakdown: { 5: 89, 4: 9, 3: 2, 2: 0, 1: 0 },
    reviews: [
      {
        name: 'Ada N.', initials: 'AN', index: 6, who: 'Design student', stars: 5, date: 'Nov 16, 2026',
        text: 'Cut my case study in half and it got twice as convincing.',
      },
      {
        name: 'Leo M.', initials: 'LM', index: 4, who: 'Self-taught', stars: 4, date: 'Oct 18, 2026',
        text: 'Really useful critique. A lot to take in for one session, so I booked a second.',
      },
    ],
  },
];

export const getMentor = id => MENTORS.find(m => m.id === id);

export function sortMentors(list, sort, goalId) {
  const out = [...list];
  switch (sort) {
    case 'rating':
      return out.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    case 'reviews':
      return out.sort((a, b) => b.reviewCount - a.reviewCount);
    case 'experience':
      return out.sort((a, b) => b.years - a.years);
    case 'soonest':
      return out.sort((a, b) => a.nextSlotDay - b.nextSlotDay);
    default:
      // Relevance: mentors whose first listed goal is yours, then by rating.
      return out.sort(
        (a, b) =>
          (a.goals[0] === goalId ? 0 : 1) - (b.goals[0] === goalId ? 0 : 1) ||
          b.rating - a.rating
      );
  }
}

// Mentor-side sample data
export const MENTEES = [
  { id: 'alex', name: 'Alex R.', initials: 'AR', index: 0, goal: 'Product Manager', progress: 62, delta: '+2 modules since you met', deltaKind: 'good', next: 'Thu, Nov 26', focus: 'Defining success metrics' },
  { id: 'sam', name: 'Sam K.', initials: 'SK', index: 1, goal: 'Software Engineer', progress: 78, delta: '+1 badge this week', deltaKind: 'good', next: 'Not scheduled', focus: 'System design depth' },
  { id: 'riya', name: 'Riya M.', initials: 'RM', index: 2, goal: 'Data Analyst', progress: 41, delta: 'No activity in 9 days', deltaKind: 'warn', next: 'Mon, Nov 30', focus: 'Portfolio framing' },
  { id: 'ben', name: 'Ben A.', initials: 'BA', index: 3, goal: 'Product Manager', progress: 25, delta: 'Just started roadmap', deltaKind: 'neutral', next: 'Not scheduled', focus: 'Career switch story' },
];

export const MENTOR_BADGES = [
  { name: 'Verified Mentor', desc: 'Identity and experience confirmed', earned: true },
  { name: 'Interview Coach', desc: '25 mock interviews with feedback', earned: true },
  { name: '50 Sessions', desc: 'Milestone credential', earned: false, current: 38, total: 50 },
  { name: 'Roadmap Mover', desc: '10 learners advance a level after meeting you', earned: false, current: 7, total: 10 },
];

export const POD_MEMBERS = [
  { name: 'Alex R. (you)', initials: 'AR', index: 0, progress: 62, module: 'Module 4', you: true },
  { name: 'Priya S.', initials: 'PS', index: 1, progress: 66, module: 'Module 4' },
  { name: 'Sam K.', initials: 'SK', index: 2, progress: 58, module: 'Module 4' },
  { name: 'Dev M.', initials: 'DM', index: 4, progress: 71, module: 'Module 5' },
  { name: 'Noor H.', initials: 'NH', index: 5, progress: 49, module: 'Module 3' },
];

export const POD_ACTIVITY = [
  { icon: 'check_circle', tone: 'green', text: '**Priya** completed Evaluating model performance', when: '2h ago' },
  { icon: 'forum', tone: 'default', text: '**Sam** asked: how literal should the metric tradeoff answer be?', when: '5h ago' },
  { icon: 'workspace_premium', tone: 'amber', text: '**Dev** earned the Product Analytics badge', when: 'yesterday' },
  { icon: 'description', tone: 'default', text: '**Noor** shared a metrics one-pager template', when: '2 days ago' },
  { icon: 'trending_up', tone: 'green', text: 'Pod average moved from 54% to 61% this week', when: '3 days ago' },
];

// Used by the pod's "Open prompt pack" dialog.
export const PROMPT_PACK = {
  'Mock interview': [
    'Walk me through a product you use daily and one metric you would change.',
    'You launch a feature and engagement rises but retention falls. What do you do?',
    'How would you decide whether to build, buy, or partner?',
  ],
  Behavioral: [
    'Tell me about a time you disagreed with someone more senior.',
    'Describe a project that failed. What did you actually change afterwards?',
    'When have you had to pick between speed and quality?',
  ],
  'Success metrics': [
    'Pick a feature on your roadmap. What is the one metric that proves it worked?',
    'What would make you roll a launch back?',
    'Which metric would you refuse to optimise, and why?',
  ],
};

export const COURSE_MODULES = [
  { name: 'Introduction to BigQuery ML', state: 'done', dur: '12 min' },
  { name: 'Creating a model', state: 'done', dur: '25 min' },
  { name: 'Evaluating model performance', state: 'done', dur: '30 min' },
  { name: 'Defining success metrics', state: 'current', dur: '45 min' },
  { name: 'Batch inference at scale', state: 'todo', dur: '35 min' },
  { name: 'Lab: End-to-end pipeline', state: 'todo', dur: '60 min' },
];
