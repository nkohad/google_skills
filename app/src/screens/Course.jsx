// Course page for one roadmap module, with the Interview Lens beside it (pod 2's ui-mockup-lens.png)
// and the "stuck here?" mentors underneath (pod 3). Lessons are sample content.
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Ms } from '../components/skills.jsx';
import { labFor, slugOf } from '../data/labs.js';
import { profileOf } from '../data/roles.js';
import { getLabState, setLessons, setModuleDone, startModule, useStore } from '../state/store.js';
import CourseInContext, { Nudge } from './CourseInContext.jsx';
import Lens from './lab/Lens.jsx';

const genericLessons = skill => [[`${skill} foundations`, 45], [`${skill} in practice`, 50], ['Check your understanding', 20]];

export default function Course() {
  const { roadmap, flow, labs, myPods } = useStore();
  const { slug } = useParams();
  const navigate = useNavigate();
  const profile = { ...profileOf(flow), role: roadmap.title, key: roadmap.roleKey };
  const modules = roadmap.fromFlow ? roadmap.gaps.filter(g => g.hours && (g.status !== 'Done' || g.touched)) : [];
  const gap = modules.find(g => slugOf(g.skill) === slug) || modules.find(g => g.skill === roadmap.currentModule) || modules[0];

  if (!gap) return <div className="lp min-h-screen bg-surface-low"><main id="main" tabIndex={-1} className="px-4 pb-14 pt-6 sm:px-6 lg:px-8"><CourseInContext /></main></div>;

  const skill = gap.skill;
  const lab = labFor(roadmap.roleKey, skill);
  const ui = lab && { ...getLabState(lab.id), ...labs[lab.id] };
  const lessons = lab?.lessons || genericLessons(skill.split(' (')[0]);
  const ticked = labs['course:' + skill]?.lessons || [];
  const toggle = i => setLessons(skill, ticked.includes(i) ? ticked.filter(n => n !== i) : [...ticked, i]);
  const total = lessons.length + (lab ? 1 : 0);
  const finished = ticked.length + (ui?.completed ? 1 : 0);
  const done = gap.status === 'Done';
  const open = name => { startModule(roadmap.id, name); navigate(`/course/${slugOf(name)}`); };
  const openLab = () => { startModule(roadmap.id, skill); navigate(`/lab/${lab.id}`); };

  return (
    <div className="pg-course">
      <nav className="crumb-row" aria-label="Breadcrumb">
        <Link to="/" aria-label="Home"><Ms>home</Ms></Link><Ms>chevron_right</Ms>
        <Link to="/roadmap">{profile.jd?.title || roadmap.title} Roadmap</Link><Ms>chevron_right</Ms>
        <span aria-current="page">Module {modules.indexOf(gap) + 1}: {skill}</span>
      </nav>
      <main id="main" tabIndex={-1} className="course-grid">
        <div className="course-column">
          <header className="course-hero">
            <span className="hero-kind"><Ms>school</Ms>Course</span>
            <h1>{skill}</h1>
            <div className="hero-meta">{[`${gap.hours} hours`, lab?.level || 'Introductory', `${gap.demand}% of employers ask for this`].map(l => <span key={l}>{l}</span>)}</div>
            <div className="hero-actions">
              {lab ? <button type="button" className="btn hero-btn" onClick={openLab}><Ms>arrow_forward</Ms>{ui.completed ? 'Review lab' : ui.endsAt ? 'Continue lab' : 'Start lab'}</button>
                : <button type="button" className="btn hero-btn" onClick={() => setModuleDone(roadmap.id, skill, !done)}><Ms>{done ? 'undo' : 'check'}</Ms>{done ? 'Mark as not done' : 'Mark as complete'}</button>}
              <progress aria-label="Course progress" value={finished} max={total} />
              <span className="hero-count">{finished} of {total}</span>
            </div>
          </header>

          <label className="contents-field"><span>Contents</span>
            <select value={skill} onChange={e => open(e.target.value)}>
              {modules.map((g, i) => <option key={g.skill} value={g.skill}>{`Module ${i + 1}: ${g.skill}${g.status === 'Done' ? ' (done)' : ''}`}</option>)}
            </select>
          </label>
          <p className="course-about">{lab ? lab.overview : `Build practical experience with ${skill} for ${roadmap.title} roles.`}</p>

          <div className="lesson-grid">
            {lessons.map(([name, min], i) => {
              const on = ticked.includes(i);
              return (
                <button key={name} type="button" className={`lesson${on ? ' done' : ''}`} aria-pressed={on} onClick={() => toggle(i)}>
                  <span className="lesson-kind"><Ms>menu_book</Ms>Lesson {i + 1}</span>
                  <strong>{name}</strong>
                  <span className="lesson-foot"><Ms>schedule</Ms>{min} min<Ms className="tick">{on ? 'check_circle' : 'radio_button_unchecked'}</Ms></span>
                </button>
              );
            })}
            {lab && (
              <button type="button" className={`lesson${ui.completed ? ' done' : ''}`} onClick={openLab}>
                <span className="lesson-kind"><Ms>science</Ms>Lab</span>
                <strong>{lab.title}</strong>
                <span className="lesson-foot"><Ms>schedule</Ms>{lab.minutes} min<Ms className="tick">{ui.completed ? 'check_circle' : 'arrow_forward'}</Ms></span>
              </button>
            )}
          </div>
          <div><div className="lp flex flex-col gap-5"><Nudge roadmap={roadmap} myPod={myPods[0]} module={skill} /></div></div>
        </div>
        {lab ? <Lens key={lab.id} lab={lab} ui={ui} profile={profile} course /> : (
          <aside id="lens" aria-label="Interview Lens">
            <div className="lens-head"><Ms>work_outline</Ms><h2>Interview Lens</h2><span className="beta">Beta</span></div>
            <div className="lens-body"><p>Interview questions for {skill} are coming soon.</p></div>
          </aside>
        )}
      </main>
    </div>
  );
}
