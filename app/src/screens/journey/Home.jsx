import { useEffect, useRef, useState } from 'react';
import { A, Accordion, ActivityCard, Ms, SectionNav, asset } from '../../components/skills.jsx';
import { CATEGORIES } from '../../data/home.js';

const SECTIONS = [['learn-ai', 'Learn AI'], ['for-students', 'For students'], ['join-gear', 'Join GEAR'], ['train-your-team', 'Train your team'], ['get-credentialed', 'Get credentialed']];
const TYPE = { Path: 'learning_path', Course: 'course', Lab: 'lab' };
const CREDENTIALS = [
  {"title": "Kickstart your career with certificates", "body": "Unlock new career paths and gain in-demand skills with certificates. Complete a certificate learning path on Google Skills to earn a shareable digital credential. No prerequisites required.", "to": "/soon/certificate", "linkLabel": "Explore certificates", "img": "shared/cred-certificates.svg"},
  {"title": "Level up with skill badges", "body": "Prove your practical, technical skills with skill badges. Complete a series of skill badge courses on Google Skills, earn a badge, then share your achievements with peers and employers.", "to": "/soon/skill-badge", "linkLabel": "Explore skill badges", "img": "shared/cred-badges.svg"},
  {"title": "Prove your expertise with certifications", "body": "Validate your knowledge and skills with industry-recognized Google Cloud certifications. Prove your ability to solve real-world business challenges with Google Cloud. The certification process involves a rigorous exam.", "to": "/soon/certification", "linkLabel": "Explore certifications", "img": "shared/cred-certifications.svg"},
];

function HeroSearch() {
  const [q, setQ] = useState('');
  const input = useRef(null);
  return (
    <form className="hero-search" role="search" onSubmit={e => e.preventDefault()}>
      <input ref={input} type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="What do you want to learn today?" aria-label="What do you want to learn today?" />
      {q && <button className="icon-btn clear" type="button" aria-label="Clear search" onClick={() => { setQ(''); input.current.focus(); }}><Ms>close</Ms></button>}
      <button className="icon-btn" aria-label="Search"><Ms>search</Ms></button>
    </form>
  );
}

function Trending() {
  const [id, setId] = useState(CATEGORIES[0].id);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    setShown(false);
    const t = setTimeout(() => setShown(true), 40);
    return () => clearTimeout(t);
  }, [id]);
  const { cards } = CATEGORIES.find(c => c.id === id);
  return (
    <>
      <div className="categories" role="tablist" aria-label="Topics">
        {CATEGORIES.map(c => <button key={c.id} className="chip" role="tab" aria-selected={c.id === id} onClick={() => setId(c.id)}>{c.label}</button>)}
      </div>
      <div className="cards" id="cards">
        {cards.map(c => <ActivityCard key={id + c.title} card={{ ...c, type: TYPE[c.type] }} dark className={shown ? 'in' : ''} />)}
      </div>
    </>
  );
}

export default function Home() {
  return (
    <div className="pg-home">
    <main id="main" tabIndex={-1}>
      <section className="hero">
        <div className="floaters" aria-hidden="true">
          <div id="f-path" className="float" style={{ '--delay': '-1s' }}><img src={asset('home/path.png')} className="rotate" alt="" /></div>
          <img src={asset('home/lab.png')} className="floatAndRotateSmall" id="f-lab" alt="" />
          <img src={asset('home/lesson.png')} className="float" id="f-lesson" alt="" />
          <div id="f-course2" className="float" style={{ '--delay': '-3s' }}><img src={asset('home/course2.png')} className="rotate" alt="" /></div>
          <div id="f-module" className="rotate"><img src={asset('home/module.png')} className="float" style={{ '--delay': '-2s' }} alt="" /></div>
          <div id="f-course" className="float" style={{ '--delay': '-5s' }}><img src={asset('home/course.png')} className="rotateReverse" alt="" /></div>
          <img src={asset('home/lab.png')} className="floatAndRotateSmall reverse" id="f-lab2" alt="" />
          <div id="f-path2" className="float" style={{ '--delay': '-8s' }}><img src={asset('home/path2.png')} className="rotateReverse" alt="" /></div>
        </div>

        <div className="hero-body">
          <h1 className="display-large">Build AI skills for tomorrow, today</h1>
          <p className="hero-sub">Whether you’re just getting started or looking to deepen your knowledge, future proof your skills on Google’s new learning platform built for you.</p>

          <HeroSearch />
          <div className="hero-suggestions">
            <A className="suggestion" to="/soon/ai-boost-bites"><Ms>prompt_suggestion</Ms>AI Boost Bites</A>
            <A className="suggestion"><Ms>prompt_suggestion</Ms>DeepMind</A>
            <A className="suggestion"><Ms>prompt_suggestion</Ms>Gemini</A>
          </div>

          <A className="btn btn-outlined hero-build" to="/goals"><Ms>route</Ms>Build a Roadmap</A>

          <A className="btn btn-filled hero-cta">Get started</A>
        </div>
      </section>

      <SectionNav items={SECTIONS} />

      <div className="blocks">

        <section className="block trending" id="learn-ai">
          <div className="top-matter">
            <h2 className="display-medium">Skill up on <strong className="ai-gradient">AI</strong> today</h2>
            <p className="subheader">AI isn’t a future state. It’s here to stay. With more than a decade of AI innovation and integration in the cloud, Google is your trusted partner in navigating this new reality.</p>
          </div>

          <Trending />

          <A className="btn btn-tonal" to="/soon/catalog">Explore catalog</A>
        </section>

        <section className="block students" id="for-students" aria-labelledby="students-h">
          <span className="team-chip"><Ms>school</Ms>For students</span>
          <h2 id="students-h" className="display-medium">Build your first Google Cloud project</h2>
          <p className="students-sub">Start with one beginner lab and see exactly what you will build before you sign in.</p>
          <div className="students-actions">
            <A className="btn btn-filled" to="/soon/students">See what you can build</A>
            <A className="btn btn-outlined" to="/goals">Build my roadmap</A>
          </div>
        </section>

        <section className="block media-msg" id="join-gear">
          <div className="media-msg-text">
            <h2 className="display-medium">Learn and build with other developers</h2>
            <p>Continuous learning starts with community. Join the GEAR program and fuel your cloud journey with 35 monthly credits for hands-on learning in Google Skills, at no cost to you.</p>
            <A className="btn btn-outlined">Join GEAR</A>
          </div>
          <div className="media-msg-thumb">
            <img src={asset('shared/gear.png')} alt="GEAR: Gemini Agent Ready" />
          </div>
        </section>

        <section className="block stats" id="train-your-team">
          <span className="team-chip"><Ms>corporate_fare</Ms>For teams</span>
          <h2 className="display-medium">Hands-on learning is better for business</h2>
          <div className="metrics">
            <div className="metric">
              <h3>77%</h3>
              <p>of <A>learners</A> prefer some level of instructor-led training vs. on-demand training alone.</p>
            </div>
            <div className="metric">
              <h3>90%</h3>
              <p>of <A>instructor-led learning</A> is completed vs. less than 5% of self-paced.</p>
            </div>
            <div className="metric">
              <h3>133%</h3>
              <p>increase in <A>employee retention</A> when companies invest in hands-on learning.</p>
            </div>
          </div>
          <A className="btn btn-outlined" to="/soon/organizations">Skill up your workforce</A>
        </section>

        <section className="block credentials" id="get-credentialed">
          <div className="credentials-header">
            <h2 className="display-medium">Future proof your career with Google credentials</h2>
            <p className="credential-description">Certifications can be a big step, and a big investment. Need to build your skills first? Explore our Skill Badges and Certificates.</p>
          </div>

          <Accordion items={CREDENTIALS} />
        </section>

        <section className="block closing">
          <img src={asset('home/superg.svg')} alt="" width="62" height="63" />
          <h2 className="display-medium">Start building your tomorrow, today</h2>
          <p>Whether you’re all-in on AI, just want to brush up on the latest, or you’re here to skill up your team, get ready for the latest innovations with the technical experts behind Google Skills.</p>
          <A className="btn btn-filled">Get started</A>
        </section>
      </div>
    </main>
    </div>
  );
}
