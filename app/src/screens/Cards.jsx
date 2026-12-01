// Preview of every card state. Not in the side nav: open it at /#/cards.
import { ActivityCard, CardGrid } from '../components/ActivityCard.jsx';
import { ROADMAPS } from '../data/roadmaps.js';

const managed = 'Managed by Google Cloud';
const PATHS = [
  { title: 'Gemini for legal', meta: managed },
  { title: 'Gemini for financial services', meta: managed, progress: .25 },
  { title: 'Govern and Secure Enterprise Agents', meta: managed },
];
const COURSES = [
  { title: 'Migrating to Google Cloud: Fundamentals', duration: '1 hour 30 minutes', description: "This course guides you through Google Cloud's proven four-phase migration framework: Assess, Plan, Deploy, and Optimize. You'll learn about the tools and services for each phase." },
  { title: 'Privileged Access with IAM', duration: '30 minutes', skillBadge: true, description: 'Complete the intermediate Privileged Access with IAM skill badge to demonstrate skills in the following: custom roles using Identity and Access Management, and more.' },
  { title: 'Google Cloud Architecture: Design Principles', progress: .04, description: 'In this course, you’ll learn how to apply the Google Cloud Well-Architected Framework to design resilient, production-grade cloud solutions on Google Cloud.' },
];
const DARK = [
  { type: 'learning_path', title: 'Build and Modernize Applications With Generative AI', duration: '16 hours 11 minutes', description: 'This learning path is for application developers who want to enhance their projects with the power of generative AI. From understanding the core concepts to building applications.' },
  { type: 'lab', title: 'A lab, with a skill badge', duration: '45 minutes', skillBadge: true },
  { type: 'course', title: 'A course in progress', progress: .6 },
];

export default function Cards() {
  return (
    <main id="main" tabIndex={-1} className="pg-cards">
      <h1 className="display-small">Cards</h1>
      <section>
        <h2 className="title-large">Paths</h2>
        <CardGrid rowHeight={320} gap={20}>{PATHS.map(c => <ActivityCard key={c.title} type="learning_path" {...c} />)}</CardGrid>
      </section>
      <section>
        <h2 className="title-large">Roadmaps</h2>
        <CardGrid>
          {Object.entries(ROADMAPS).map(([id, r]) => <ActivityCard key={id} type="roadmap" title={r.title} meta={`${r.skills.length} skills`} description="Build the skills a data analyst uses, from SQL to dashboards." to={`/roadmaps/${id}`} />)}
        </CardGrid>
      </section>
      <section>
        <h2 className="title-large">Courses</h2>
        <CardGrid>{COURSES.map(c => <ActivityCard key={c.title} {...c} />)}</CardGrid>
      </section>
      <section className="on-black">
        <h2 className="title-large">On black</h2>
        <CardGrid rowHeight={310} gap={16}>{DARK.map(c => <ActivityCard key={c.title} dark {...c} />)}</CardGrid>
      </section>
    </main>
  );
}
