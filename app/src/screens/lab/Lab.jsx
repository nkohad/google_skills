// Simulated Google Cloud lab with the Interview Lens, from pod 2. Commands, output and the timer are all mock.
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Ms } from '../../components/skills.jsx';
import { getLab, lensRoleFor, slugOf } from '../../data/labs.js';
import { profileOf } from '../../data/roles.js';
import { getLabState, saveLab, toast, useStore } from '../../state/store.js';
import Copy, { copyText } from './Copy.jsx';
import Lens, { highlight } from './Lens.jsx';

const CREDENTIALS = [['Username', 'maya@example.test'], ['Password', 'demo-session-45'], ['Project ID', 'skills-lab-demo']];
const BRAND = [...'Google'].map((c, i) => <b key={i} className={`g${i}`}>{c}</b>);

const bold = text => text.split(/\*\*(.+?)\*\*/g).map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : t));
const Steps = ({ items }) => <ol>{items.map(s => <li key={s}>{bold(s)}</li>)}</ol>;
const shell = source => source.split(/("[^"]*"|'[^']*'|--[\w-]+|\bgcloud\b)/g).map((t, i) =>
  (i % 2 ? <span key={i} className={`syntax-${t.startsWith('-') ? 'flag' : t === 'gcloud' ? 'command' : 'string'}`}>{t}</span> : t));
const output = text => text.split('\n').map((line, i) => {
  const [, first, rest] = line.match(/^(.+?)((?:: | {2,}).*|$)/);
  return <span key={i} style={{ color: 'inherit' }}><span>{first}</span>{rest}{'\n'}</span>;
});

function useNarrow() {
  const q = '(max-width: 1023px)';
  const [narrow, setNarrow] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const mq = matchMedia(q);
    const on = () => setNarrow(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return narrow;
}

export default function Lab() {
  const lab = getLab(useParams().id);
  if (!lab) return (
    <main id="main" tabIndex={-1} style={{ minHeight: '60vh', padding: '96px 24px', textAlign: 'center' }}>
      <h1 className="headline-large">Lab unavailable</h1>
      <Link className="btn btn-filled" to="/roadmap">Back to my plan</Link>
    </main>
  );
  return <LabPage lab={lab} />;
}

function LabPage({ lab }) {
  const { flow, labs } = useStore();
  const ui = { ...getLabState(lab.id), ...labs[lab.id] };
  const profile = profileOf(flow);
  const hasLens = !!lab.lens && lab.roadmapRoles.includes(profile.key);
  const module = profile.learn.findIndex(s => s.name === lab.skill) + 1 || lab.moduleNumber;
  const narrow = useNarrow();
  const save = patch => saveLab(lab.id, patch);
  const [now, setNow] = useState(Date.now);
  const [section, setSection] = useState(0);
  const dialog = useRef(null);
  const toolbar = useRef(null);

  const sections = [['overview', 'Overview'], ['setup', 'Setup and requirements'],
    ...lab.tasks.map((t, i) => [`task-${i + 1}`, `Task ${i + 1}. ${t.title}`])];
  const running = !!ui.endsAt && !ui.completed;
  const left = running ? Math.max(0, Math.ceil((ui.endsAt - now) / 1000)) : 0;
  const pad = n => String(n).padStart(2, '0');

  const finish = () => {
    save({ completed: true, panel: 'wrapup', expanded: null, endsAt: null });
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => {
    if (running && ui.endsAt <= now) finish();
  }, [running, ui.endsAt, now]);

  useEffect(() => {
    const spy = () => {
      const top = (toolbar.current?.getBoundingClientRect().bottom || 0) + 24;
      let at = 0;
      sections.forEach(([id], i) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= top) at = i; });
      setSection(at);
    };
    window.addEventListener('scroll', spy, { passive: true });
    spy();
    return () => window.removeEventListener('scroll', spy);
  }, [lab.id, ui.completed]);

  const jump = id => (id === 'hero' ? window.scrollTo({ top: 0, behavior: 'instant' }) : document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' }));
  const start = () => { setNow(Date.now()); save({ endsAt: Date.now() + lab.minutes * 60000 }); };
  const check = n => { save({ checked: [...new Set([...ui.checked, n])] }); toast(`Task ${n} checked`); };
  const share = async () => toast((await copyText(location.href)) ? 'Lab link copied' : 'Copy the link from the address bar.');
  const openHint = () => {
    save({ panel: 'open', expanded: lab.lens.hint.question });
    requestAnimationFrame(() => highlight(`q-${lab.lens.hint.question}`, 'nearest'));
  };
  const showHint = hasLens && (!ui.roleId || ui.roleId === lensRoleFor(profile.key));
  const planLabel = `${profile.jd?.title || profile.role} Roadmap`;
  const lens = hasLens && <Lens lab={lab} ui={ui} profile={profile} />;

  return (
    <div className="pg-lab">
      <div className="crumb-row">
        <nav aria-label="Breadcrumb" id="lab-crumbs">
          <Link to="/" aria-label="Home"><Ms>home</Ms></Link><Ms>chevron_right</Ms>
          <Link to="/roadmap">{planLabel}</Link><Ms>chevron_right</Ms>
          <Link to={`/course/${slugOf(lab.skill)}`}>Module {module}: {lab.skill}</Link><Ms>chevron_right</Ms>
          <span aria-current="page">{lab.title}</span>
        </nav>
        <button className="icon-btn" aria-label="Copy lab link" onClick={share}><Ms>share</Ms></button>
      </div>
      <div className="contents-row">
        <label className="contents-field"><span>Contents</span>
          <select value="hero" disabled={ui.completed} onChange={e => jump(e.target.value)}>
            <option value="hero">{lab.title}</option>
            {sections.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
          </select>
        </label>
        <button type="button" className="btn btn-outlined" id="feedback" aria-label="Send feedback" onClick={() => dialog.current.showModal()}><Ms>rate_review</Ms>Send feedback</button>
      </div>

      <main id="main" tabIndex={-1}>
        <div className={`reading-grid${hasLens ? ' with-lens' : ''}`}>
          <div className="reading-column">
            <header className="lab-hero" id="hero">
              <span className="hero-kind"><i aria-hidden="true" /> Lab</span>
              <h1>{lab.title}</h1>
              <div className="hero-meta">{[`${lab.credits} Credits`, `${lab.minutes} minutes`, lab.level, `Updated ${lab.updated}`].map(l => <span key={l}>{l}</span>)}</div>
              <div className="hero-actions">
                {ui.completed ? <span className="complete-tag">Completed</span>
                  : <button type="button" className="btn mint" onClick={running ? finish : start}><Ms>{running ? 'stop' : 'play_arrow'}</Ms>{running ? 'End Lab' : 'Start'}</button>}
                {running && <span id="timer" role="timer" aria-label="Time remaining">{pad(Math.floor(left / 60))}:{pad(left % 60)}</span>}
                <progress id="task-progress" aria-label="Lab task progress" value={ui.checked.length} max={lab.tasks.length} />
              </div>
            </header>
            {narrow && lens}
            {!ui.completed && (
              <div className="section-toolbar" ref={toolbar}><label>
                <select aria-label="Current section" value={sections[section][0]} onChange={e => jump(e.target.value)}>
                  {sections.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
                </select>
              </label></div>
            )}
            {!ui.completed && !ui.aiDismissed && (
              <aside className="ai-banner"><span className="sparkle" aria-hidden="true">✦</span><span>This lab may incorporate AI tools to support your learning.</span>
                <button className="icon-btn" aria-label="Dismiss AI notice" onClick={() => save({ aiDismissed: true })}><Ms>close</Ms></button></aside>
            )}
            <article id="instructions">
              {ui.completed ? (
                <section className="complete-summary"><span className="success-icon"><Ms>check_circle</Ms></span>
                  <h2>Lab complete</h2><p>{lab.title}</p>
                  <p>{ui.checked.length === lab.tasks.length ? `You finished all ${lab.tasks.length} tasks.` : `${ui.checked.length} of ${lab.tasks.length} tasks checked.`}</p>
                  <Link className="back-plan" to="/roadmap"><Ms>arrow_back</Ms>My roadmap</Link>
                </section>
              ) : (
                <>
                  <div className="lab-signature"><h2>{lab.codeLabel}</h2><div className="self-paced"><span aria-label="Google">{BRAND}</span> Cloud <span>Self-Paced Labs</span></div></div>
                  <section id="overview"><h2>Overview</h2><p>{lab.overview}</p><h2>Objectives</h2><p>By the end of this lab, you can:</p>
                    <ul>{lab.objectives.map(o => <li key={o}>{o}</li>)}</ul></section>
                  <section id="setup"><h2>Setup and requirements</h2><h3>Prepare your session</h3><p>{lab.setup}</p>
                    <div className="lab-note pink"><strong>Note:</strong> The timer runs for {lab.minutes} minutes from the moment you select <strong>Start</strong>. Your session continues if you refresh.</div>
                    <h3>Open the sample project</h3>
                    <Steps items={['Select **Start** in the lab header. The countdown appears beside **End Lab**.', 'Expand **Mock credentials** to find the sample project ID used in the commands.']} />
                    <details className="credentials"><summary>Mock credentials</summary>
                      {CREDENTIALS.map(([label, value]) => <div key={label}><small>{label}</small><p><code>{value}</code><Copy value={value} label={label} /></p></div>)}
                    </details>
                    <div className="lab-note"><strong>Note:</strong> All command output comes from the sample project. Use <strong>Check my progress</strong> to record each task in this browser.</div>
                  </section>
                  {lab.tasks.map((t, i) => {
                    const n = i + 1;
                    const done = ui.checked.includes(n);
                    return (
                      <section key={n} id={`task-${n}`} tabIndex={-1}>
                        <h2>Task {n}. {t.title}</h2><p>{t.description}</p><Steps items={t.steps} />
                        <div className="code-sample"><Copy value={t.code} label={`Task ${n} command`} /><pre><code>{shell(t.code)}</code></pre></div>
                        <p className="output-label">Output:</p><pre className="sample-output"><code>{output(t.output)}</code></pre>
                        {showHint && lab.lens.hint.task === n && ['collapsed', 'open'].includes(ui.panel) && (
                          <div className="lab-note"><strong>Note:</strong> {lab.lens.hint.text} · <button type="button" className="text-link" onClick={openHint}>See questions</button></div>
                        )}
                        <button type="button" className={`btn btn-outlined check-task${done ? ' checked' : ''}`} disabled={done} onClick={() => check(n)}>
                          {done ? <><Ms>check_circle</Ms>Progress checked</> : 'Check my progress'}
                        </button>
                      </section>
                    );
                  })}
                  <section id="congratulations"><h2>Congratulations</h2><p>{lab.congratulations}</p>
                    <button type="button" className="text-link" onClick={() => jump('hero')}>Return to the lab header</button></section>
                </>
              )}
            </article>
          </div>
          {!narrow && lens}
        </div>
      </main>

      {!ui.completed && (
        <nav className="bottom-bar" aria-label="Lab sections">
          <button className="btn btn-filled" onClick={() => jump(section ? sections[section - 1][0] : 'hero')}><Ms>chevron_left</Ms>Previous</button>
          <button className="btn btn-filled" disabled={section === sections.length - 1} onClick={() => jump(sections[section + 1][0])}>Next<Ms>chevron_right</Ms></button>
        </nav>
      )}
      <dialog id="feedback-dialog" ref={dialog}>
        <form method="dialog" onSubmit={e => {
          const text = new FormData(e.target).get('feedback').trim();
          if (e.nativeEvent.submitter?.value === 'save' && text) { save({ feedback: text }); toast('Feedback saved'); }
        }}>
          <h2>Lab feedback</h2>
          <label>What could we improve?<textarea name="feedback" rows={4} defaultValue={ui.feedback || ''} /></label>
          <p>Feedback is saved in this browser for the demo.</p>
          <div><button value="cancel" className="btn btn-outlined">Cancel</button><button value="save" className="btn btn-filled">Save feedback</button></div>
        </form>
      </dialog>
    </div>
  );
}
