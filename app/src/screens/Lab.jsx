// A lab, in a course or on its own. Follows the live lab page. Nothing is provisioned:
// Start runs a timer and shows example credentials, checkpoints pass once it's running,
// and End completes the lab.
import { useEffect, useLayoutEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import ContentsMenu from '../components/ContentsMenu.jsx';
import { Copy } from '../components/Copy.jsx';
import InterviewLens, { WhyItMatters, useArrived, useReading } from '../components/InterviewLens.jsx';
import { A, Ms, asset } from '../components/skills.jsx';
import { POINTS, checkpoints, getCourse, getLab, onRoadmap, saveCheckpoints } from '../data/courses.js';

const jump = id => document.getElementById(id)?.scrollIntoView({ block: 'start' });
const clock = s => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, '0')).join(':');

function Check({ task, i, done, state, check }) {
  return (
    <div className={`lb-check${done ? ' done' : ''}`}>
      <p>{done && <Ms className="filled">check_circle</Ms>}{task[0]}</p>
      <button type="button" className="btn lb-outlined" disabled={done || state !== 'running'} onClick={() => check(i)}>Check my progress</button>
      <span className="lb-score">{done ? POINTS[i] : 0} / {POINTS[i]}</span>
      {!done && state !== 'running' && <small>Start the lab to check your progress.</small>}
    </div>
  );
}

function Page({ lab, course }) {
  const go = useNavigate();
  const total = 3600;
  const [state, setState] = useState('idle'); // idle, starting, running
  const [end, setEnd] = useState(0);
  const [left, setLeft] = useState(total);
  const [done, setDone] = useState(() => checkpoints(lab.key));
  const [lensOpen, setLensOpen] = useState(false); // only matters below 1280px
  const arrived = useArrived(lab.tasks.length) * 2; // two questions for each task
  const task = useReading(lab.tasks.length);
  const points = done.reduce((n, d, i) => n + (d ? POINTS[i] : 0), 0);

  useLayoutEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, []);
  useEffect(() => {
    if (state === 'starting') { const t = setTimeout(() => { setEnd(Date.now() + total * 1000); setLeft(total); setState('running'); }, 1500); return () => clearTimeout(t); }
    if (state === 'running') {
      const t = setInterval(() => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)); setLeft(s); if (!s) setState('idle'); }, 1000);
      return () => clearInterval(t);
    }
  }, [state, end]);
  const check = i => { const now = done.map((d, j) => d || j === i); setDone(now); saveCheckpoints(lab.key, now); };
  const finish = () => { const all = done.map(() => true); setDone(all); saveCheckpoints(lab.key, all); setState('idle'); setLensOpen(true);
    // back to the top: Completed in the header, the resume bullet in the panel
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (window.matchMedia('(min-width: 1280px)').matches) document.getElementById('il-h').focus({ preventScroll: true });
  };
  const complete = points === 100 && state === 'idle'; // what comes after waits for End

  const sections = [['why', 'Why this matters'], ['overview', 'Overview'], ['objectives', 'Objectives'], ['setup', 'Setup and requirements'], ...lab.tasks.map((t, i) => [`task-${i + 1}`, `Task ${i + 1}. ${t[0]}`]), ['congratulations', 'Congratulations!']];
  const prev = course?.labs[lab.n - 2], next = course?.labs[lab.n];
  return (
    <main id="main" tabIndex={-1} className={`pg-lab${course ? ' in-course' : ''}`}>
      <div className="lb-wrap">
        <div className="lb-main">
        {course && <div className="lb-toc"><ContentsMenu course={course} current={lab.n} /><A className="btn lb-outlined"><Ms>rate_review</Ms>Send feedback</A></div>}
        <header className="lb-header">
          <span className="chip-type"><img className="invert" src={asset('shared/chip-lab.svg')} width="17" height="12" alt="" />Lab</span>
          <h1>{lab.title}</h1>
          <ul role="list"><li>{lab.duration ?? `${lab.minutes} minutes`}</li>{lab.level && <li className="cap">{lab.level}</li>}<li>100 points</li>{complete && <li className="lb-completed"><Ms className="filled">check_circle</Ms>Completed</li>}</ul>
          <div className="lb-actions">
            <button type="button" className={`btn lb-start ${state}`} disabled={state === 'starting'} onClick={state === 'running' ? finish : () => setState('starting')}>
              {state !== 'starting' && <Ms className="filled">{state === 'running' ? 'stop' : 'play_arrow'}</Ms>}{{ idle: complete ? 'Start again' : 'Start', starting: 'Starting', running: 'End' }[state]}
            </button>
            <div className="lb-bar" role="progressbar" aria-label="Lab progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={points}>{points > 0 && <i style={{ width: `${points}%` }} />}</div>
          </div>
        </header>
        <div className="lb-sticky">
          <label className="lb-jump"><span className="sr-only">Lab contents</span>
            <select value="" onChange={e => jump(e.target.value)}><option value="">Lab contents</option>{sections.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select><Ms>arrow_drop_down</Ms>
          </label>
          {state === 'running' && <span className="lb-chip" role="timer" aria-label="Time left"><Ms>timer</Ms>{clock(left)} left</span>}
          <span className="lb-chip" aria-live="polite"><Ms>checklist</Ms>{points}/100</span>
        </div>

        {state === 'running' && (
          <section className="lb-access" aria-labelledby="lb-access-h">
            <div><h2 id="lb-access-h">Lab setup and access</h2><p>Example credentials. No cloud project is created in this prototype.</p></div>
            <A className="btn btn-filled"><Ms>open_in_new</Ms>Open Google Cloud console</A>
            <dl>{[['Username', 'student-00@example.com'], ['Password', 'example-password'], ['Project ID', 'example-project-00']].map(([k, v]) => <div key={k}><dt>{k}</dt><dd><span>{v}</span><Copy text={v} /></dd></div>)}</dl>
          </section>
        )}

        <article className="lb-body">
          <WhyItMatters why={lab.lens.why} fit={course ? onRoadmap('course', course.id) : onRoadmap('lab', lab.key.slice(4))} />
          <h2 id="overview">Overview</h2>
          <p>{lab.description}</p>
          {lab.challenge && <aside className="lb-info">In a challenge lab you’re given a scenario and a set of tasks. Instead of following step-by-step instructions, you use the skills from the labs in the course to work out how to complete them.</aside>}
          <h2 id="objectives">Objectives</h2>
          <p>In this lab, you will learn how to perform the following tasks:</p>
          <ul>{lab.tasks.map(t => <li key={t[0]}>{t[0]}</li>)}</ul>
          <h2 id="setup">Setup and requirements</h2>
          <h3>Before you click the Start button</h3>
          <p>Read these instructions. Labs are timed and you cannot pause them. The timer, which starts when you click <b>Start</b>, shows how long Google Cloud resources are made available to you.</p>
          <p>To complete this lab, you need:</p>
          <ul><li>Access to a standard internet browser (Chrome browser recommended).</li><li>Time to complete the lab. Remember, once you start, you cannot pause a lab.</li></ul>
          <aside className="lb-warn"><b>Note:</b> Use only the student account for this lab. If you use a different Google Cloud account, you may incur charges to that account.</aside>
          <h3>How to start your lab</h3>
          <ol><li>Click <b>Start</b>. The <b>Lab setup and access</b> panel opens with your temporary credentials.</li><li>Click <b>Open Google Cloud console</b> and sign in with the student account.</li><li>Accept the terms and conditions.</li></ol>
          {lab.tasks.map((t, i) => (
            <section key={t[0]}>
              <h2 id={`task-${i + 1}`}>Task {i + 1}. {t[0]}</h2>
              {lab.challenge ? <p>Complete this task on your own: {t[0].toLowerCase()}. Use what you practiced in the earlier labs.</p> : (
                <><p>{t[1]}</p>{t[2] && <div className="lb-code"><pre><code>{t[2]}</code></pre><Copy text={t[2]} /></div>}</>
              )}
              <h3>Test completed task</h3>
              <p>Click <b>Check my progress</b> to verify your performed task.</p>
              <Check task={t} i={i} done={done[i]} state={state} check={check} />
            </section>
          ))}
          <h2 id="congratulations">Congratulations!</h2>
          {state === 'running'
            ? <><p>Finished? End the lab to mark it complete.</p><button type="button" className="btn lb-start running" onClick={finish}><Ms className="filled">stop</Ms>End</button></>
            : <p>{complete ? 'You completed this lab and earned all 100 points.' : 'Start the lab, work through the tasks, then end it to mark it complete.'}</p>}
        </article>
        </div>
        <InterviewLens lab={lab} task={task} lens={lab.lens} arrived={arrived} complete={complete} open={lensOpen} setOpen={setLensOpen} />
      </div>
      {course && (
        <nav className="lb-nav" aria-label="Course activities">
          <button type="button" className="btn lb-outlined" disabled={!prev} onClick={() => go(prev.to)}><Ms>navigate_before</Ms>Previous</button>
          <button type="button" className="btn btn-filled" onClick={() => go(next?.to ?? `/courses/${course.id}`)}>{next ? 'Next' : 'Back to course'}<Ms>navigate_next</Ms></button>
        </nav>
      )}
    </main>
  );
}

export default function Lab() {
  const { id, n } = useParams();
  if (n == null) { const lab = getLab(id); return <Page key={lab.key} lab={lab} />; }
  const course = getCourse(id), lab = course.labs[n - 1];
  return lab ? <Page key={lab.key} lab={lab} course={course} /> : <Navigate to={`/courses/${id}`} replace />;
}
