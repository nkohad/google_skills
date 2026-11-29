// Mock content for the plans list: two sample roadmaps shown on a first visit
// with empty storage. Demand numbers and statuses are invented.
window.SEED_ROADMAPS = [
  {
    title: 'Data analyst', targetType: 'job',
    roles: ['Data analyst', 'Business analyst'], stage: 'Applying soon', timeline: '3 months',
    links: [], uploads: [{ name: 'Resume.pdf', kind: 'Resume' }],
    gaps: [
      { skill: 'SQL', demand: 93, status: 'Partial', source: 'Transcript' },
      { skill: 'Spreadsheets and Excel', demand: 88, status: 'Done', source: 'Resume' },
      { skill: 'Data visualization', demand: 84, status: 'To learn', source: 'Resume' },
      { skill: 'Statistics', demand: 76, status: 'Done', source: 'Transcript' },
      { skill: 'Python (pandas)', demand: 72, status: 'To learn', source: 'Syllabus' },
      { skill: 'Data cleaning', demand: 69, status: 'To learn', source: 'Resume' },
    ],
    updatedAt: '2026-11-20T10:00:00.000Z',
  },
  {
    title: 'Intro to machine learning', targetType: 'class',
    roles: ['Machine learning engineer', 'Data scientist'], stage: 'Exploring', timeline: '6 months',
    links: [], uploads: [{ name: 'ML-course-syllabus.pdf', kind: 'Syllabus' }],
    gaps: [
      { skill: 'Python', demand: 96, status: 'Done', source: 'Resume' },
      { skill: 'ML model deployment (MLOps)', demand: 84, status: 'To learn', source: 'Syllabus' },
      { skill: 'Deep learning frameworks', demand: 80, status: 'To learn', source: 'Transcript' },
      { skill: 'Linear algebra and calculus', demand: 74, status: 'Partial', source: 'Transcript' },
      { skill: 'Data pipelines', demand: 72, status: 'To learn', source: 'Resume' },
      { skill: 'Model evaluation', demand: 61, status: 'To learn', source: 'Syllabus' },
    ],
    updatedAt: '2026-11-25T15:30:00.000Z',
  },
];
