// Launchpad overview: for students who are stuck. Explains mentors and pods, shows a few
// of each, and leads to their own pages.
import { A, Accordion, Ms, SectionNav, asset } from '../components/skills.jsx';
import { PodFacts, PodGroup } from '../components/Pod.jsx';
import { MentorCard, RoadmapLink, targetOf, useRoadmapLink } from '../components/launchpad.jsx';
import { topMentors } from '../data/launchpad.js';
import { loadSessions } from '../data/mentors.js';
import { PODS, loadPods, podStats, recommendedPods } from '../data/pods.js';

const SECTIONS = [['overview', 'Overview'], ['mentors', 'Mentors'], ['pods', 'Pods'], ['how-it-works', 'How it works']];
const jump = id => e => { e.preventDefault(); document.getElementById(id)?.scrollIntoView(); };
const toMentors = help => ({ linkLabel: 'Find a mentor', to: `/launchpad/mentors?help=${help}` });
const toPods = { linkLabel: 'Find a pod', onClick: jump('pods') };

const STUCK = [
  { title: 'I don’t know what this team looks for', body: 'A job description only says so much. Ask a mentor who works in the role what gets someone hired.', img: 'shared/stuck-team.svg', ...toMentors('career') },
  { title: 'I can’t tell if my resume is any good', body: 'A mentor can read it the way a hiring team would, and tell you what to change for the job you want.', img: 'shared/stuck-resume.svg', ...toMentors('resume') },
  { title: 'I need someone to practice interviews with', body: 'In a pod, everyone is preparing for the same kind of interview. Take turns asking and answering.', img: 'shared/stuck-interview.svg', ...toPods },
  { title: 'I keep losing momentum on my own', body: 'A pod meets every week and works toward the same deadline, so someone notices when you go quiet.', img: 'shared/stuck-momentum.svg', ...toPods },
];

const STEPS = [
  { icon: 'chat', title: 'Say where you’re stuck', body: 'Share the role you want, when you need to be ready and what’s in your way.' },
  { icon: 'group', title: 'Pick a person or a pod', body: 'Choose a mentor by what they can help with, or a pod by its goal and meeting time.' },
  { icon: 'event', title: 'Leave with a next step', body: 'Meet on Google Meet, then finish with one thing to do before you apply or meet again.' },
];

// Who the mentors below are for.
const Goal = ({ g }) => (
  <p className="lp-goal">{g
    ? <span>{g.example ? 'Matched to an example roadmap' : 'Matched to your roadmap'}: <strong>{targetOf(g)}</strong></span>
    : <span>Top rated, across every role</span>}</p>
);

function PodCard({ p, stats }) {
  return (
    <A className="activity-card dark" to="/launchpad/pods">
      <div className="card-text">
        <div className="card-labels">
          <span className="chip-type"><img src={asset('shared/chip-pod-dark.svg')} width="12" height="12" alt="" />Pod</span>
          <span className="chip-badge">{p.role || 'Any role'}</span>
        </div>
        <h3>{p.name}</h3>
        <p className="card-desc">{p.goal}</p>
        <PodFacts p={p} />
      </div>
      <PodGroup stats={stats} />
    </A>
  );
}

const Actions = () => (
  <div className="lp-actions">
    <A className="btn btn-medium btn-filled" onClick={jump('mentors')}>Find a mentor</A>
    <A className="btn btn-medium btn-outlined" onClick={jump('pods')}>Find a pod</A>
  </div>
);

export default function Launchpad() {
  const { g, connected, toggle } = useRoadmapLink();
  const pods = loadPods();
  const sessions = loadSessions();
  const recommended = g ? recommendedPods(pods, g) : [];
  const shown = [...recommended, ...PODS.filter(p => !recommended.some(r => r.id === p.id))].slice(0, 3);
  return (
    <main id="main" tabIndex={-1} className="pg-launchpad">
      <section className="lp-hero">
        <img className="lp-shape" src={asset('shared/launchpad-hero.svg')} width="600" height="600" alt="" />
        <span className="chip-type"><Ms>rocket_launch</Ms>Launchpad</span>
        <h1>Stuck? Get help from <strong>people who’ve been there</strong></h1>
        <p>Job searching is hard to do alone. Talk one-on-one with a mentor in the role you want, or join a pod of students working toward the same one.</p>
        <Actions />
        <RoadmapLink connected={connected} toggle={toggle} />
      </section>

      <SectionNav items={SECTIONS} />

      <div className="lp-blocks">
        <section className="lp-block" id="overview" aria-labelledby="overview-h">
          <div className="lp-top">
            <h2 id="overview-h">Where are you stuck?</h2>
            <p>Start with what’s in your way. We’ll point you to the people who can help.</p>
          </div>
          <Accordion items={STUCK} />
        </section>

        <section className="lp-block" id="mentors" aria-labelledby="mentors-h">
          <div className="lp-top">
            <h2 id="mentors-h">Talk to a mentor</h2>
            <p>Get 30 minutes, one-on-one, with someone who works in the role you want or is a year or two ahead of you. Bring one question and get advice for your situation.</p>
          </div>
          <Goal g={g} />
          <div className="card-grid">{topMentors(g).map(x => <MentorCard key={x.m.id} {...x} sessions={sessions} bookTo={`/launchpad/mentors?book=${x.m.id}`} />)}</div>
          <A className="btn btn-medium btn-outlined" to="/launchpad/mentors">Explore mentors</A>
        </section>

        <section className="lp-block lp-dark" id="pods" aria-labelledby="pods-h">
          <div className="lp-top">
            <h2 id="pods-h">Join a pod</h2>
            <p>Meet weekly with up to five other students who want the same role, on a similar deadline. Practice together, share what works and keep each other going.</p>
          </div>
          <div className="card-grid">{shown.map(p => <PodCard key={p.id} p={p} stats={podStats(p, pods)} />)}</div>
          <A className="btn btn-medium btn-tonal" to="/launchpad/pods">Explore pods</A>
        </section>

        <section className="lp-block" id="how-it-works" aria-labelledby="how-h">
          <div className="lp-top"><h2 id="how-h">How Launchpad works</h2></div>
          <ol className="lp-steps" role="list">
            {STEPS.map(s => <li key={s.title}><Ms>{s.icon}</Ms><h3>{s.title}</h3><p>{s.body}</p></li>)}
          </ol>
        </section>
      </div>

      <section className="lp-closing" aria-labelledby="closing-h">
        <img src={asset('shared/launchpad-shape.svg')} width="64" height="64" alt="" />
        <h2 id="closing-h">You don’t have to figure it out alone</h2>
        <p>Pick the kind of help you need today. You can always try the other one later.</p>
        <Actions />
      </section>
    </main>
  );
}
