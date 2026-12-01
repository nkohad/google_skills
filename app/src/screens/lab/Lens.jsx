// Interview Lens: interview questions beside a lab, then what to do with the answers.
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ms } from '../../components/skills.jsx';
import { LABS, LENS_ROLES, lensRoleFor } from '../../data/labs.js';
import { clearHelpRequest, resetLens, saveLab, sendHelpRequest, setLabStatus, toast } from '../../state/store.js';
import Copy from './Copy.jsx';

export function highlight(id, block = 'center') {
  const el = document.getElementById(id);
  if (!el) return;
  el.focus({ preventScroll: true });
  el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block });
  el.classList.remove('highlight');
  void el.offsetWidth;
  el.classList.add('highlight');
}

function Summary({ request: r }) {
  const rows = [['Skill', r.skill], ['Lab', r.lab], ['Role and company', [r.role, r.company].filter(Boolean).join(' · ')],
    ['Questions reviewed', `${r.reviewed} of ${r.total}`]];
  return <dl className="handoff">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}

// Course version: every part is a collapsible section, as in pod 2's mockup.
function Part({ icon, title, start = true, children }) {
  const [open, setOpen] = useState(start);
  return (
    <section>
      <h3><button type="button" className="part-head" aria-expanded={open} onClick={() => setOpen(!open)}><Ms>{icon}</Ms><span>{title}</span><Ms>{open ? 'expand_less' : 'expand_more'}</Ms></button></h3>
      {open && children}
    </section>
  );
}

// course: shown on the course page instead of beside the lab.
export default function Lens({ lab, ui, profile, course }) {
  const [sure, setSure] = useState(false);
  const navigate = useNavigate();
  const heading = useRef(null);
  const content = lab.lens;
  const { jd } = profile;
  const roleId = lensRoleFor(profile.key);
  const target = jd?.company || 'Google';
  const isTarget = q => q.company.toLowerCase() === target.toLowerCase();
  const questions = [...content.questions].sort((a, b) => isTarget(b) - isTarget(a));
  const count = questions.length;
  const others = count - questions.filter(isTarget).length;
  const asked = lab.skill === 'System design' && profile.learn.some(s => s.name === lab.skill && s.asked);
  const why = asked
    ? `${jd.company ? `${jd.company}'s` : 'Your'} job description asks for experience building scalable systems, and SWE intern interviews often include a light system design question. This lab covers the basics: scaling a service and adding a cache.`
    : (jd?.company ? `Your target company is ${target}. ` : '') + content.why;
  const save = patch => saveLab(lab.id, patch);
  const supported = !ui.roleId || ui.roleId === roleId;

  // Move focus to the panel heading when its step changes, not on first load.
  const shown = useRef(ui.panel);
  useEffect(() => {
    if (shown.current !== ui.panel && !ui.expanded) {
      heading.current?.focus({ preventScroll: true });
      heading.current?.closest('#lens').scrollTo(0, 0);
    }
    shown.current = ui.panel;
  }, [ui.panel, ui.expanded]);

  const toPlan = () => { toast('Your plan was updated'); navigate('/roadmap'); };
  const ready = () => {
    setLabStatus(lab, 'interview-ready', { panel: 'ready' });
    clearHelpRequest();
    toast('+1 interview-ready skill');
  };
  const help = () => {
    const request = { labId: lab.id, skill: lab.skill, lab: lab.title, role: LENS_ROLES[roleId],
      company: jd?.company || '', reviewed: ui.revealed.length, total: count };
    setLabStatus(lab, 'needs-help', { panel: 'needs-help', request });
    sendHelpRequest(request);
  };
  const reset = () => { resetLens(LABS); toast('Demo reset'); navigate('/goals'); };

  const roleSelect = (
    <div className="audience">
      <label>For: <select aria-label="Target role" value={ui.roleId || roleId} onChange={e => save({ roleId: e.target.value, expanded: null })}>
        {Object.entries(LENS_ROLES).map(([id, label]) => <option key={id} value={id}>{jd?.company ? `${target} ` : ''}{label}</option>)}
      </select></label>
      <span className="jd-target">{target}</span>{others > 0 && <span>+{others} {content.faang ? 'FAANG' : 'more'}</span>}
    </div>
  );

  const question = q => {
    const open = q.id === ui.expanded;
    return (
      <div key={q.id} className={`question${open ? ' expanded' : ''}${isTarget(q) ? ' jd-question' : ''}`}>
        <button type="button" id={`q-${q.id}`} aria-expanded={open} aria-controls={`answer-${q.id}`} onClick={() => save({ expanded: open ? null : q.id })}>
          <span className="company">{isTarget(q) && jd?.company ? `Your target: ${q.company}` : q.company}</span><strong>{q.prompt}</strong>
          <Ms>{open ? 'expand_less' : 'expand_more'}</Ms>
        </button>
        <div id={`answer-${q.id}`} className="answer" hidden={!open}>
          {ui.revealed.includes(q.id) ? (
            <>
              <strong>Key points a strong answer covers</strong>
              <ul>{q.points.map(p => <li key={p}>{p}</li>)}</ul>
              {q.task && !course && !ui.completed && <button type="button" className="text-link" onClick={() => highlight(`task-${q.task}`, 'start')}>You did this in Task {q.task}</button>}
            </>
          ) : (
            <>
              <p>Try answering out loud first.</p>
              <button type="button" className="btn btn-outlined" onClick={() => { save({ revealed: [...ui.revealed, q.id] }); document.getElementById(`q-${q.id}`).focus({ preventScroll: true }); }}>Show key points</button>
            </>
          )}
        </div>
      </div>
    );
  };

  const body = () => {
    if (ui.panel === 'wrapup' && !course) return (
      <>
        {[['resume', 'article', 'Say it on your resume', 'resume bullet'], ['interview', 'chat', 'Say it in your interview', 'interview line']].map(([key, icon, title, label]) => (
          <section key={key}><h3><Ms>{icon}</Ms>{title}</h3><div className="proof"><p>{content[key]}</p><Copy value={content[key]} label={label} withText /></div></section>
        ))}
        <section className="decision"><h3>Can you answer {count === 1 ? 'this question' : 'these questions'}?</h3>
          <button type="button" className="btn btn-filled" onClick={ready}><Ms>check</Ms>I can answer these</button>
          <button type="button" className="btn btn-outlined" onClick={help}>Not yet, I need help</button>
        </section>
      </>
    );
    if (ui.panel === 'ready') return (
      <section className="outcome"><span className="success-icon"><Ms>check_circle</Ms></span>
        <h3>{lab.skill} is interview-ready</h3><p>Added to your plan</p>
        <button type="button" className="btn btn-filled" onClick={toPlan}>Back to my plan<Ms>arrow_forward</Ms></button>
        <button type="button" className="btn btn-outlined" onClick={() => navigate('/pods')}>Practice with a peer on Launchpad</button>
        <button type="button" className="btn btn-text" onClick={() => setLabStatus(lab, 'to-learn', { panel: ui.completed ? 'wrapup' : 'open' })}>Undo</button>
      </section>
    );
    if (ui.panel === 'needs-help') return (
      <section className="decision"><h3>That's normal. A person can help.</h3>
        <p>We'll share this with Launchpad so a peer or mentor knows where you're stuck:</p>
        <Summary request={ui.request} />
        <button type="button" className="btn btn-filled" onClick={() => navigate('/launchpad')}>Open Launchpad<Ms>arrow_forward</Ms></button>
        <button type="button" className="btn btn-outlined" onClick={toPlan}>Back to my plan</button>
        <button type="button" className="btn btn-text" onClick={() => { setLabStatus(lab, 'to-learn', { panel: ui.completed ? 'wrapup' : 'open' }); clearHelpRequest(); }}>Undo</button>
      </section>
    );
    if (course) return (
      <>
        <section className="target-row"><Ms>target</Ms><strong>Target role</strong><span>{jd?.title || profile.role}</span></section>
        <Part icon="auto_awesome" title="Why this course matters"><p>{why}</p></Part>
        <Part icon="forum" title="Practice interview questions">
          {questions.map(question)}
          {content.moreComing && <p>More questions coming soon</p>}
          <p className="review-count" aria-live="polite">{ui.revealed.length} of {count} reviewed</p>
        </Part>
        <Part icon="article" title="Say it on your resume">
          <div className="proof"><p>{content.resume}</p><Copy value={content.resume} label="resume bullet" withText /></div>
          {!ui.completed && <p className="jd-caption">Use this once you've finished the lab.</p>}
        </Part>
        <section className="confirm">
          <label><input type="checkbox" checked={sure} onChange={e => setSure(e.target.checked)} />I can confidently answer {count === 1 ? 'this interview question' : 'these interview questions'}.</label>
          <button type="button" className="btn btn-filled" disabled={!sure} onClick={ready}>Mark as interview-ready</button>
          <button type="button" className="btn btn-text" onClick={help}>Not yet, I need help</button>
        </section>
      </>
    );
    if (!supported) return <>{roleSelect}<p>Questions for this role are coming soon.</p></>;
    if (ui.panel === 'open') return (
      <>
        {roleSelect}
        <section><h3><Ms>target</Ms>Why it matters</h3><p>{why}</p></section>
        <section><h3><Ms>forum</Ms>Real interview questions</h3>
          <p className="jd-caption">{content.faang ? 'From FAANG interviews' : 'From company interviews'}{jd?.company && others > 0 && others < count ? ` · ${target} first because it's your target` : ''}</p>
          {questions.map(question)}
          {content.moreComing && <p>More questions coming soon</p>}
          <p className="review-count" aria-live="polite">{ui.revealed.length} of {count} reviewed</p>
        </section>
      </>
    );
    return (
      <>
        {roleSelect}<p>{count} interview question{count === 1 ? '' : 's'} on this lab</p>
        <button type="button" data-action="open" className="btn btn-filled" onClick={() => save({ panel: 'open', expanded: null })}>Open Lens<Ms>expand_more</Ms></button>
      </>
    );
  };

  return (
    <aside id="lens" aria-label="Interview Lens">
      <div className="lens-head"><Ms>work_outline</Ms><div><h2 ref={heading} tabIndex={-1}>Interview Lens</h2>{course && <p>Turn what you're learning into interview and career readiness.</p>}</div>
        {course ? <span className="beta">Beta</span> : supported && ui.panel === 'open' && <button type="button" className="btn btn-text" onClick={() => save({ panel: 'collapsed', expanded: null })}>Collapse<Ms>expand_less</Ms></button>}
      </div>
      <div className="lens-body">{body()}</div>
      <div className="lens-foot"><button type="button" onClick={reset}>Reset demo</button></div>
    </aside>
  );
}
