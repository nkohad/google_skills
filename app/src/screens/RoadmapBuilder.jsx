// Four questions that become a roadmap. Opens from "Build my roadmap" on the homepage.
import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Analyzing from '../components/Analyzing.jsx';
import RoadMap, { MapKey } from '../components/RoadMap.jsx';
import { Ms } from '../components/skills.jsx';
import { EXAMPLE_JD, EXAMPLE_RESUME, TOPICS } from '../data/builder.js';
import { EMPTY, answersFrom, daysUntil, hoursText, plan, readSkills, reviewed, saveRoadmap } from '../data/buildRoadmap.js';
import { chooseNew } from '../data/mentors.js';
import { ACCEPT, readFile } from '../data/readFile.js';

const STEPS = ['Goal', 'Job description', 'Resume', 'Time'];
const WEEKS = [1, 2, 4, 8, 12];
const drafts = {}; // answers by roadmap id ('new' for one not built yet), so "Edit answers" returns to them; gone on reload

const ErrorText = ({ children, ...props }) => <p className="rb-error" role="alert" {...props}><Ms>error</Ms>{children}</p>;

function Field({ label, optional, error, ...props }) {
  const id = useId();
  return (
    <div className={`rb-field${error ? ' bad' : ''}`}>
      <input id={id} placeholder=" " autoComplete="off" aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} {...props} />
      <label htmlFor={id}>{label}{optional && ' (optional)'}</label>
      {error && <ErrorText id={`${id}-e`}>{error}</ErrorText>}
    </div>
  );
}

function Chip({ on, children, ...props }) {
  return <button type="button" className="rb-chip" aria-pressed={on} {...props}>{on && <Ms>check</Ms>}{children}</button>;
}

// Paste, drop or upload. Phrases we recognize are marked in the text itself.
function DocField({ label, value, onChange, example }) {
  const id = useId();
  const file = useRef(null), back = useRef(null), turn = useRef(0);
  const [status, setStatus] = useState(null); // { busy } | { name } | { error }
  const [over, setOver] = useState(false);
  const { marks } = readSkills(value);
  useEffect(() => () => { turn.current++; }, []); // a file still loading when you leave is dropped

  const type = v => { turn.current++; setStatus(null); onChange(v); };
  const take = async f => {
    if (!f) return;
    const mine = ++turn.current;
    setStatus({ busy: f.name });
    try {
      const text = await readFile(f);
      if (mine === turn.current) { onChange(text); setStatus({ name: f.name }); }
    } catch (e) { if (mine === turn.current) setStatus({ error: e.message }); }
  };

  const parts = [];
  let at = 0;
  for (const [s, e] of marks) { parts.push(value.slice(at, s), <mark key={s}>{value.slice(s, e)}</mark>); at = e; }
  parts.push(value.slice(at), '\n');

  return (
    <div className={`rb-doc${over ? ' over' : ''}`}
      onDragOver={e => { e.preventDefault(); setOver(true); }}
      onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(false); }}
      onDrop={e => {
        setOver(false);
        if (!e.dataTransfer.files.length) return; // dragged text drops as usual
        e.preventDefault();
        take(e.dataTransfer.files[0]);
      }}>
      <label className="sr-only" htmlFor={id}>{label}</label>
      <div className="rb-paper">
        <div className="rb-marks" ref={back} aria-hidden="true">{parts}</div>
        <textarea id={id} value={value} spellCheck={false} placeholder={`Paste your ${label.toLowerCase()} here, or drop a file`}
          onChange={e => type(e.target.value)} onScroll={e => { back.current.scrollTop = e.target.scrollTop; }} />
      </div>
      <div className="rb-doc-bar">
        <button type="button" className="btn btn-tonal" onClick={() => file.current.click()}><Ms>upload_file</Ms>Upload a file</button>
        {value
          ? <button type="button" className="btn btn-text" onClick={() => type('')}>Clear</button>
          : <button type="button" className="btn btn-text" onClick={() => type(example)}>Try an example</button>}
        <span className="rb-hint">Word or text. Stays in your browser.</span>
        <input ref={file} type="file" accept={ACCEPT} hidden onChange={e => { take(e.target.files[0]); e.target.value = ''; }} />
      </div>
      <div className="rb-status" role="status">
        {status?.busy && <p className="rb-hint">Reading {status.busy}</p>}
        {status?.name && <p className="rb-ok"><Ms>check_circle</Ms>Read {status.name}</p>}
        {status?.error && <p className="rb-error"><Ms>error</Ms>{status.error}</p>}
      </div>
    </div>
  );
}

function Goal({ a, set, errors }) {
  const topic = TOPICS.find(t => t.id === a.topic);
  return (
    <>
      <fieldset>
        <legend>Course topic</legend>
        <div className="rb-topics">
          {TOPICS.map(t => (
            <label key={t.id}>
              <input type="radio" name="topic" checked={a.topic === t.id} onChange={() => set({ topic: t.id, removed: [], have: {} })} />
              <Ms>{t.icon}</Ms><span>{t.label}</span>
            </label>
          ))}
        </div>
        {errors.topic && <ErrorText>{errors.topic}</ErrorText>}
      </fieldset>
      <div className="rb-stack">
        <Field label="Role you’re targeting" value={a.role} maxLength={60} error={errors.role} onChange={e => set({ role: e.target.value })} />
        {topic && (
          <div className="rb-chips" role="group" aria-label="Role suggestions">
            {Object.keys(topic.roles).map(r => <Chip key={r} on={a.role === r} onClick={() => set({ role: r })}>{r}</Chip>)}
          </div>
        )}
        <Field label="Company name" optional value={a.company} maxLength={60} onChange={e => set({ company: e.target.value })} />
      </div>
    </>
  );
}

function Job({ a, set, p, errors }) {
  const toggle = id => set({ removed: a.removed.includes(id) ? a.removed.filter(x => x !== id) : [...a.removed, id] });
  return (
    <>
      <DocField label="Job description" value={a.jd} example={EXAMPLE_JD} onChange={jd => set({ jd })} />
      <section className="rb-found">
        <h2 aria-live="polite">{p.source === 'job'
          ? `We found ${p.asked.length} ${p.asked.length === 1 ? 'skill' : 'skills'}`
          : a.jd.trim() ? 'We didn’t recognize a skill, so we’ll start with these' : 'Until you add one, we’ll start with these'}</h2>
        <p className="rb-hint">Turn off any that you don’t want on your roadmap.</p>
        <div className="rb-chips">{p.asked.map(s => <Chip key={s.id} on={!a.removed.includes(s.id)} onClick={() => toggle(s.id)}>{s.label}</Chip>)}</div>
        {errors.skills && <ErrorText>{errors.skills}</ErrorText>}
      </section>
    </>
  );
}

function Resume({ a, set, p }) {
  return (
    <>
      <DocField label="Resume" value={a.resume} example={EXAMPLE_RESUME} onChange={resume => set({ resume })} />
      {p.skills.length > 0 && (
        <section className="rb-found">
          <h2>Which of these do you already have?</h2>
          <p className="rb-hint">{a.resume.trim() ? 'We select the ones your resume mentions. You know best, so change any of them.' : 'Select them yourself, or add your resume and we’ll look for them.'}</p>
          <div className="rb-chips">{p.skills.map(s => <Chip key={s.id} on={s.state === 'have'} onClick={() => set({ have: { ...a.have, [s.id]: s.state !== 'have' } })}>{s.label}</Chip>)}</div>
        </section>
      )}
    </>
  );
}

function Time({ a, set, p, errors }) {
  const id = useId();
  const t = new Date();
  t.setDate(t.getDate() + 1);
  const tomorrow = [t.getFullYear(), t.getMonth() + 1, t.getDate()].map(x => String(x).padStart(2, '0')).join('-');
  const full = Math.max(p.needed, p.budget, 1);
  const total = p.now.length + p.later.length;
  return (
    <>
      <fieldset>
        <legend>Time until you need to be ready</legend>
        <div className="rb-chips">
          {WEEKS.map(w => <Chip key={w} on={a.when === 'weeks' && a.weeks === w} onClick={() => set({ when: 'weeks', weeks: w })}>{w} {w === 1 ? 'week' : 'weeks'}</Chip>)}
          <Chip on={a.when === 'date'} onClick={() => set({ when: 'date' })}>I have a date</Chip>
        </div>
        {a.when === 'date' && <div className="rb-date"><Field type="date" label="Interview or start date" min={tomorrow} max="2099-12-31" value={a.date} error={errors.date} onChange={e => set({ date: e.target.value })} /></div>}
      </fieldset>
      <div className="rb-hours">
        <label htmlFor={id}>Time you can give each week</label>
        <output htmlFor={id}>{a.hours} {a.hours === 1 ? 'hour' : 'hours'}</output>
        <input id={id} type="range" min="1" max="20" value={a.hours} aria-valuetext={`${a.hours} hours a week`} style={{ '--fill': `${(a.hours - 1) / 19 * 100}%` }} onChange={e => set({ hours: +e.target.value })} />
      </div>
      {p.days > 0 && (
        <section className="rb-fit">
          <h2 aria-live="polite">{!total ? 'No stops needed for these skills' : !p.later.length ? 'Your whole roadmap fits' : `${p.now.length} of ${total} stops fit`}</h2>
          <div className="rb-scale" aria-hidden="true">
            <i className="need" style={{ width: `${p.needed / full * 100}%` }} />
            <i className="time" style={{ width: `${p.budget / full * 100}%` }} />
          </div>
          <dl>
            <div><dt className="need">Full roadmap</dt><dd>{hoursText(p.needed)}</dd></div>
            <div><dt className="time">Your time</dt><dd>{hoursText(p.budget)}</dd></div>
          </dl>
          {p.later.length > 0 && <p className="rb-hint">We’ll fit in as many skills as we can, and keep the rest for later.</p>}
        </section>
      )}
    </>
  );
}

const ASK = [
  ['What job are you working toward?', 'Choose a topic and a role. Your roadmap starts here.'],
  ['What does the job ask for?', 'Add the job description and we’ll find the skills in it. No posting yet? Skip this one.'],
  ['What do you already know?', 'Add your resume so your roadmap can leave out what you can do already.'],
  ['How long do you have?', 'Your roadmap is sized to fit the time you have.'],
];
const BODY = [Goal, Job, Resume, Time];

// ?edit=<id> changes a roadmap you built. Without it, you build another one.
export default function RoadmapBuilder() {
  const [params] = useSearchParams();
  const edit = params.get('edit');
  return <Builder key={edit ?? 'new'} edit={edit} />;
}

function Builder({ edit }) {
  const go = useNavigate();
  const [a, setA] = useState(() => drafts[edit ?? 'new'] ?? answersFrom(edit));
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [reviewing, setReviewing] = useState(null); // the saved roadmap's id
  const head = useRef(null), shown = useRef(0), form = useRef(null);
  const p = plan(a);
  useEffect(() => { if (!reviewing) drafts[edit ?? 'new'] = a; }, [a]);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (shown.current !== step) head.current?.focus({ preventScroll: true });
    shown.current = step;
  }, [step]);
  useEffect(() => {
    if (errors.topic) form.current.querySelector('input[name="topic"]')?.focus();
    else if (errors.role || errors.date) form.current.querySelector('[aria-invalid="true"]')?.focus();
  }, [errors]);

  const set = patch => { setA(prev => ({ ...prev, ...patch })); setErrors({}); };
  const move = to => { setErrors({}); setStep(to); };
  const next = e => {
    e.preventDefault();
    const bad = {};
    if (step === 0 && !a.topic) bad.topic = 'Choose a topic.';
    if (step === 0 && !a.role.trim()) bad.role = 'Enter a role, or choose a suggestion.';
    if (step === 1 && !p.skills.length) bad.skills = 'Keep at least one skill.';
    if (step === 3 && a.when === 'date' && !(a.date && daysUntil(a.date) > 0)) bad.date = 'Choose a date after today.';
    if (Object.keys(bad).length) return setErrors(bad);
    if (step < 3) return move(step + 1);
    const id = saveRoadmap(a, edit);
    if (id !== edit) chooseNew(id);
    if (!edit) delete drafts.new;
    drafts[id] = a;
    setReviewing(id);
  };
  const skips = (step === 1 && !a.jd.trim()) || (step === 2 && !a.resume.trim() && !p.skills.some(s => s.state === 'have'));
  const Body = BODY[step];
  const role = a.role.trim(), company = a.company.trim();
  // time isn't known until the last question, so until then every stop counts
  const road = !a.topic ? [] : step === 3 ? p.skills : p.skills.map(s => (s.state === 'later' ? { ...s, state: 'stop' } : s));

  if (reviewing) return <main id="main" tabIndex={-1} className="pg-builder"><Analyzing items={reviewed(a)} onDone={() => go(`/roadmaps/${reviewing}/evaluation`)} /></main>;

  return (
    <main id="main" tabIndex={-1} className="pg-builder">
      <form className="rb-wrap" ref={form} onSubmit={next} noValidate>
        <div className="rb-ask">
          <nav aria-label="Steps">
            <ol className="rb-steps" role="list">
              {STEPS.map((s, i) => (
                <li key={s} className={i <= step ? 'on' : ''}>
                  <button type="button" disabled={i > step} aria-current={i === step ? 'step' : undefined} onClick={() => move(i)}>{s}</button>
                </li>
              ))}
            </ol>
          </nav>
          <div className="rb-question" key={step}>
            <h1 ref={head} tabIndex={-1}>{ASK[step][0]}</h1>
            <p className="rb-sub">{ASK[step][1]}</p>
            <Body a={a} set={set} p={p} errors={errors} />
          </div>
          <div className="rb-nav">
            {step > 0 && <button type="button" className="btn btn-text btn-medium" onClick={() => move(step - 1)}>Back</button>}
            <button type="submit" className="btn btn-filled btn-medium">{step === 3 ? 'Build my roadmap' : skips ? 'Skip for now' : 'Next'}</button>
          </div>
        </div>

        <aside className="rb-map" aria-labelledby="rb-map-h">
          <h2 id="rb-map-h">Your roadmap so far</h2>
          <p>{role ? (company ? `${role} at ${company}` : role) : 'It grows as you answer.'}</p>
          <RoadMap goal={role} skills={road} />
          <MapKey road={road} />
        </aside>
      </form>
    </main>
  );
}
