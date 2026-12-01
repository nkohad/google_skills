// Pods: the ones you are in, the ones that suit your roadmap, the other open ones,
// and a form to start your own.
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PodFacts, PodGroup } from '../components/Pod.jsx';
import { A, Ms, asset } from '../components/skills.jsx';
import { TOPICS } from '../data/builder.js';
import { RoadmapPicker, Snack, useRoadmapLink } from '../components/launchpad.jsx';
import { DAYS, hourText, loadPods, myPods, openPods, podStats, recommendedPods, savePods } from '../data/pods.js';

const ROLES = [...new Set(['Software engineer', ...TOPICS.flatMap(t => Object.keys(t.roles))])].sort();
const HOURS = Array.from({ length: 14 }, (_, i) => i + 8);

const Role = ({ children }) => <span className="chip-badge">{children || 'Any role'}</span>;

function MyPod({ p, stats, onLeave }) {
  const alone = stats.people.length === 1;
  return (
    <li className="pd-mine">
      <div className="pd-main">
        <div className="pd-labels"><Role>{p.role}</Role>{p.own && <span className="chip-badge">Created by you</span>}</div>
        <h3><A className="pod-open" to={`/launchpad/pods/${p.id}`}>{p.name}</A></h3>
        <p>{p.goal}</p>
      </div>
      <PodFacts p={p} />
      <PodGroup stats={stats} />
      <div className="pd-buttons">
        {!alone && <A className="btn btn-filled" aria-label={`Join the meeting for ${p.name}`}>Join meeting</A>}
        <button className="btn btn-text" onClick={() => onLeave(p)} aria-label={`${p.own ? 'Delete' : 'Leave'} pod: ${p.name}`}>{p.own ? 'Delete pod' : 'Leave pod'}</button>
      </div>
    </li>
  );
}

function RecommendedPod({ p, stats, onJoin }) {
  return (
    <article className="activity-card pd-rec">
      <div>
        <div className="card-labels">
          <span className="chip-type"><img src={asset('shared/chip-pod.svg')} width="12" height="12" alt="" />Pod</span>
          <Role>{p.role}</Role>
        </div>
        <h3><A className="pod-open" to={`/launchpad/pods/${p.id}`}>{p.name}</A></h3>
        <p className="card-desc">{p.goal}. {p.does}</p>
      </div>
      <div className="pd-rec-foot">
        <ul className="pd-why" role="list">{p.why.map(w => <li key={w}><Ms>check</Ms>{w}</li>)}</ul>
        <PodFacts p={p} />
        <PodGroup stats={stats} />
        <button className="btn btn-tonal" onClick={() => onJoin(p)} aria-label={`Join pod: ${p.name}`}>Join pod</button>
      </div>
    </article>
  );
}

function OpenPod({ p, stats, onJoin }) {
  return (
    <li className="pd-open">
      <div className="pd-main"><h3><A className="pod-open" to={`/launchpad/pods/${p.id}`}>{p.name}</A></h3><p>{p.goal}</p><Role>{p.role}</Role></div>
      <PodFacts p={p} />
      <PodGroup stats={stats} />
      <button className="btn btn-tonal" onClick={() => onJoin(p)} aria-label={`Join pod: ${p.name}`}>Join pod</button>
    </li>
  );
}

export function CreateDialog({ role = '', initial, onCreate, onClose }) {
  const ref = useRef(null);
  const [f, setF] = useState(() => ({ role, name: '', goal: '', does: '', day: 2, hour: 18, ...(initial && { role: initial.role, name: initial.name, goal: initial.goal, does: initial.does, day: initial.day, hour: initial.hour }) }));
  const [tried, setTried] = useState(false);
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);
  const set = key => e => setF({ ...f, [key]: key === 'day' || key === 'hour' ? +e.target.value : e.target.value });
  const bad = key => tried && !f[key].trim();
  const submit = e => {
    e.preventDefault();
    const missing = ['name', 'goal', 'role'].find(k => !f[k].trim());
    if (missing) { setTried(true); ref.current.querySelector(`#pd-${missing}`).focus(); return; }
    onCreate({ ...f, name: f.name.trim(), goal: f.goal.trim(), role: f.role.trim(), does: f.does.trim() });
  };
  const field = (key, label, hint, error, more) => (
    <div className={`pd-field${error && bad(key) ? ' bad' : ''}`}>
      <label htmlFor={`pd-${key}`}>{label}</label>
      <input id={`pd-${key}`} value={f[key]} onChange={set(key)} placeholder={hint} maxLength={120} autoComplete="off"
        aria-required={!!error} aria-invalid={!!error && bad(key)} aria-describedby={error && bad(key) ? `pd-${key}-e` : undefined} {...more} />
      {error && bad(key) && <p id={`pd-${key}-e`} className="pd-error"><Ms>error</Ms>{error}</p>}
    </div>
  );
  return (
    <dialog ref={ref} className="pd-dialog" aria-labelledby="pd-create" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <h2 id="pd-create">{initial ? 'Edit pod' : 'Create a pod'}</h2>
        <p>Up to five other students can join. You’ll meet every week on Google Meet.</p>
        {field('name', 'Name your pod', 'SQL Mock Circle', 'Enter a name for your pod', { autoFocus: true, maxLength: 40 })}
        {field('goal', 'What’s the goal?', 'Interview-ready in 3 weeks', 'Enter a goal for your pod')}
        {field('role', 'Which role is it for?', 'Data analyst', 'Enter a role', { list: 'pd-roles' })}
        <datalist id="pd-roles">{ROLES.map(r => <option key={r} value={r} />)}</datalist>
        {field('does', 'What will you do together? (optional)', 'Trade mock interviews')}
        <div className="pd-pair">
          <div className="pd-field"><label htmlFor="pd-day">Day</label><select id="pd-day" value={f.day} onChange={set('day')}>{DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}</select></div>
          <div className="pd-field"><label htmlFor="pd-hour">Time (PT)</label><select id="pd-hour" value={f.hour} onChange={set('hour')}>{HOURS.map(h => <option key={h} value={h}>{hourText(h)}</option>)}</select></div>
        </div>
        <div className="pd-dialog-actions">
          <button type="button" className="btn btn-text" onClick={() => ref.current.close()}>Cancel</button>
          <button type="submit" className="btn btn-filled">{initial ? 'Save' : 'Create pod'}</button>
        </div>
      </form>
    </dialog>
  );
}

export default function Pods() {
  const { g, choose } = useRoadmapLink();
  const [s, setS] = useState(loadPods);
  const [creating, setCreating] = useState(false);
  const { state } = useLocation(), go = useNavigate();
  const [note, setNote] = useState(state); // { text, undo: the state before }. Passed in when you leave a pod from its page.
  const mineRef = useRef(null);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (state) go('.', { replace: true, state: null }); // so a reload doesn't show it again
  }, []);

  // The button that was pressed goes away, so focus moves to the "My pods" heading.
  const apply = (next, text, reveal) => {
    setNote({ text, undo: s });
    setS(next);
    savePods(next);
    requestAnimationFrame(() => {
      mineRef.current?.focus({ preventScroll: true });
      if (reveal) mineRef.current?.scrollIntoView({ block: 'center' });
    });
  };
  const undo = () => { setS(note.undo); savePods(note.undo); setNote(null); mineRef.current?.focus({ preventScroll: true }); };
  const join = p => apply({ ...s, joined: [...s.joined, p.id] }, `You joined “${p.name}”`);
  const leave = p => apply({ joined: s.joined.filter(id => id !== p.id), created: s.created.filter(c => c.id !== p.id) }, p.own ? `“${p.name}” deleted` : `You left “${p.name}”`);
  const create = f => {
    setCreating(false);
    apply({ ...s, created: [{ ...f, id: `own-${Date.now()}`, own: true, members: [], skills: [] }, ...s.created] }, `“${f.name}” created`, true);
  };

  const mine = myPods(s);
  const recommended = g ? recommendedPods(s, g) : [];
  const open = openPods(s).filter(p => !recommended.some(r => r.id === p.id));
  return (
    <main id="main" tabIndex={-1} className="pg-pods">
      <div className="pd-wrap">
        <header>
          <div className="pd-top">
            <div>
              <h1>Pods</h1>
              <p>Meet weekly with a small group working toward the same goal.</p>
            </div>
            <button className="btn btn-medium btn-filled pd-create" onClick={() => setCreating(true)}><Ms>add</Ms>Create a pod</button>
          </div>
          <RoadmapPicker g={g} choose={choose} />
        </header>

        <section aria-labelledby="pd-mine-h">
          <h2 id="pd-mine-h" ref={mineRef} tabIndex={-1}>My pods</h2>
          {mine.length > 0
            ? <ul className="pd-list" role="list">{mine.map(p => <MyPod key={p.id} p={p} stats={podStats(p, s)} onLeave={leave} />)}</ul>
            : <p className="pd-empty">You’re not in a pod yet. Join one below, or create your own.</p>}
        </section>

        {g && (
          <section aria-labelledby="pd-rec-h">
            <h2 id="pd-rec-h">Recommended for you</h2>
            {recommended.length > 0
              ? <div className="card-grid">{recommended.map(p => <RecommendedPod key={p.id} p={p} stats={podStats(p, s)} onJoin={join} />)}</div>
              : <p className="pd-empty">No open pod matches your roadmap right now. You can create one for your role.</p>}
          </section>
        )}

        <section aria-labelledby="pd-open-h">
          <h2 id="pd-open-h">{recommended.length ? 'More open pods' : 'Open pods'}</h2>
          {open.length > 0
            ? <ul className="pd-list pd-rows" role="list">{open.map(p => <OpenPod key={p.id} p={p} stats={podStats(p, s)} onJoin={join} />)}</ul>
            : <p className="pd-empty">No other pods are open right now.</p>}
        </section>
      </div>

      <Snack note={note} onUndo={undo} onClose={() => setNote(null)} />
      {creating && <CreateDialog role={!g || g.example ? '' : g.role} onCreate={create} onClose={() => setCreating(false)} />}
    </main>
  );
}
