import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import FlowPage from './FlowPage.jsx';
import { Ms } from '../../components/skills.jsx';
import { ROLE_NAMES } from '../../data/roles.js';
import { getFlow, setFlow } from '../../state/store.js';

const TIMELINES = ['2 weeks', '1 month', '2–3 months', '6 months or more', 'No set date, just exploring'];
const HOURS = ['1–2 hours', '3–5 hours', '6–10 hours', '10+ hours'];

function Radios({ name, options, value, onChange }) {
  return (
    <div className="radios">
      {options.map(o => (
        <label key={o} className="radio">
          <input type="radio" name={name} value={o} checked={o === value} onChange={() => onChange(o)} /><span className="rb" />{o}
        </label>
      ))}
    </div>
  );
}

export default function Goals() {
  const edit = useSearchParams()[0].has('edit');
  const navigate = useNavigate();
  const [flow] = useState(getFlow);
  const [role, setRole] = useState(flow.role);
  const [timeline, setTimeline] = useState(flow.timeline);
  const [hours, setHours] = useState(flow.hours);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const input = useRef(null);
  const combo = useRef(null);
  const matches = ROLE_NAMES.filter(r => r.toLowerCase().includes(q.toLowerCase()) && r !== role);
  const pick = r => { setRole(r); setQ(''); setOpen(false); };

  useEffect(() => {
    const out = e => { if (!combo.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('click', out);
    return () => document.removeEventListener('click', out);
  }, []);

  const submit = e => {
    e.preventDefault();
    if (!(role && timeline)) return;
    setFlow({ role, timeline, hours });
    navigate(edit ? '/strengths' : '/documents');
  };

  return (
    <FlowPage step={1} page="goals">
      <h1>What are your goals?</h1>
      <p className="body-large lede">This will shape what skills you need and how long your roadmap is.</p>
      <form className="flow-card goals-form" noValidate onSubmit={submit}>
        <fieldset>
          <legend>What is your target role?<span className="req" aria-label="required">*</span></legend>
          <div className="chips">
            {role && <span className="chip">{role}<button type="button" aria-label={`Remove ${role}`} onClick={e => { e.stopPropagation(); setRole(''); input.current.focus(); setOpen(true); }}><Ms>close</Ms></button></span>}
          </div>
          <div className="combo" ref={combo}>
            <Ms>search</Ms>
            <input ref={input} type="text" placeholder="Search roles" aria-label="Search roles" autoComplete="off" role="combobox" aria-expanded={open} aria-controls="role-list"
              value={q} onFocus={() => setOpen(true)} onChange={e => { setQ(e.target.value); setOpen(true); }}
              onKeyDown={e => {
                if (e.key === 'Escape') setOpen(false);
                if (e.key === 'Enter') { e.preventDefault(); if (open && matches[0]) pick(matches[0]); }
              }} />
            {open && (
              <ul id="role-list" role="listbox" onMouseDown={e => e.preventDefault()}>
                {matches.length
                  ? matches.map(r => <li key={r} role="option" aria-selected={false} tabIndex={-1} onClick={() => pick(r)}>{r}</li>)
                  : <li className="none">No roles found. Try another search.</li>}
              </ul>
            )}
          </div>
        </fieldset>
        <fieldset>
          <legend>When do you want to be ready by?<span className="req" aria-label="required">*</span></legend>
          <Radios name="tl" options={TIMELINES} value={timeline} onChange={setTimeline} />
        </fieldset>
        <fieldset>
          <legend>How much time can you put in each week?</legend>
          <Radios name="hrs" options={HOURS} value={hours} onChange={setHours} />
        </fieldset>
        <div className="flow-actions"><button className="btn btn-filled btn-medium" type="submit" disabled={!(role && timeline)}>{edit ? 'Update my results' : 'Start tailoring'}</button></div>
      </form>
    </FlowPage>
  );
}
