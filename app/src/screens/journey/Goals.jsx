import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import FlowPage from './FlowPage.jsx';
import { Ms } from '../../components/skills.jsx';
import { ROLE_NAMES } from '../../data/roles.js';
import { SAMPLE_JD, detectCompany } from '../../lib/jobDescription.js';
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

const today = () => {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
const dateLabel = iso => 'By ' + new Date(iso + 'T00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export default function Goals() {
  const edit = useSearchParams()[0].has('edit');
  const navigate = useNavigate();
  const [flow] = useState(getFlow);
  const [role, setRole] = useState(flow.role);
  const [timeline, setTimeline] = useState(flow.timeline);
  const [hours, setHours] = useState(flow.hours);
  const [readyDate, setReadyDate] = useState(flow.readyDate);
  const [dateOn, setDateOn] = useState(!!flow.readyDate);
  const [customHours, setCustomHours] = useState(flow.customHours);
  const [hoursOn, setHoursOn] = useState(!!flow.customHours);
  const [jdText, setJdText] = useState(flow.jd?.text || '');
  const [company, setCompany] = useState(flow.jd?.company || '');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const input = useRef(null);
  const combo = useRef(null);
  const matches = ROLE_NAMES.filter(r => r.toLowerCase().includes(q.toLowerCase()) && r !== role);
  const typed = q.trim();
  const canType = typed && !ROLE_NAMES.some(r => r.toLowerCase() === typed.toLowerCase());
  const dateOk = !!readyDate && readyDate >= today();
  const n = Number(customHours);
  const hoursOk = customHours !== '' && n >= 1 && n <= 80;
  const ready = role && (dateOn ? dateOk : timeline) && (hoursOn ? hoursOk : hours);

  // The company follows the pasted text until the learner types their own.
  const changeJd = text => {
    if (!company || company === detectCompany(jdText)) setCompany(detectCompany(text));
    setJdText(text);
  };
  const pick = r => { setRole(r); setQ(''); setOpen(false); };

  useEffect(() => {
    const out = e => { if (!combo.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('click', out);
    return () => document.removeEventListener('click', out);
  }, []);

  const submit = e => {
    e.preventDefault();
    if (!ready) return;
    setFlow({
      role,
      timeline: dateOn ? dateLabel(readyDate) : timeline,
      hours: hoursOn ? `${n} ${n === 1 ? 'hour' : 'hours'}` : hours,
      readyDate: dateOn ? readyDate : '',
      customHours: hoursOn ? customHours : '',
      jd: jdText.trim() ? { text: jdText.trim(), company: company.trim() } : null,
    });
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
                if (e.key === 'Enter') { e.preventDefault(); if (open && matches[0]) pick(matches[0]); else if (canType) pick(typed); }
              }} />
            {open && (
              <ul id="role-list" role="listbox" onMouseDown={e => e.preventDefault()}>
                {matches.length || canType
                  ? matches.map(r => <li key={r} role="option" aria-selected={false} tabIndex={-1} onClick={() => pick(r)}>{r}</li>).concat(canType
                    ? <li key="typed" role="option" aria-selected={false} tabIndex={-1} onClick={() => pick(typed)}>Use &ldquo;{typed}&rdquo; as your role</li> : [])
                  : <li className="none">No roles found. Try another search.</li>}
              </ul>
            )}
          </div>
        </fieldset>
        <fieldset className="jd">
          <legend>Job description <span className="optional">(optional)</span></legend>
          <p className="body-medium">Paste one and we'll tailor your roadmap to what this company asks for.</p>
          <textarea rows={6} aria-label="Job description" placeholder="Paste the job description here" value={jdText} onChange={e => changeJd(e.target.value)} />
          {jdText.trim() && (
            <label className="field">Company
              <input type="text" autoComplete="organization" value={company} onChange={e => setCompany(e.target.value)} />
            </label>
          )}
          <button type="button" className="link-btn" onClick={() => { setJdText(SAMPLE_JD); setCompany('Google'); pick('Software Engineer'); }}>Use a sample Google job description</button>
        </fieldset>
        <fieldset>
          <legend>When do you want to be ready by?<span className="req" aria-label="required">*</span></legend>
          <Radios name="tl" options={TIMELINES} value={dateOn ? '' : timeline} onChange={v => { setTimeline(v); setDateOn(false); }} />
          <button type="button" className="custom-btn" aria-pressed={dateOn} onClick={() => setDateOn(!dateOn)}>Custom</button>
          {dateOn && (
            <label className="field">Pick your date
              <input type="date" min={today()} value={readyDate} onChange={e => setReadyDate(e.target.value)} />
              {readyDate && !dateOk && <span className="error" role="alert">Pick a date in the future.</span>}
            </label>
          )}
        </fieldset>
        <fieldset>
          <legend>How much time can you put in each week?<span className="req" aria-label="required">*</span></legend>
          <Radios name="hrs" options={HOURS} value={hoursOn ? '' : hours} onChange={v => { setHours(v); setHoursOn(false); }} />
          <button type="button" className="custom-btn" aria-pressed={hoursOn} onClick={() => setHoursOn(!hoursOn)}>Custom</button>
          {hoursOn && (
            <label className="field">Hours per week
              <input type="number" min="1" max="80" step="1" placeholder="For example, 4" value={customHours} onChange={e => setCustomHours(e.target.value)} />
              {customHours !== '' && !hoursOk && <span className="error" role="alert">Enter a number of hours from 1 to 80.</span>}
            </label>
          )}
        </fieldset>
        <div className="flow-actions"><button className="btn btn-filled btn-medium" type="submit" disabled={!ready}>{edit ? 'Update my results' : 'Start tailoring'}</button></div>
      </form>
    </FlowPage>
  );
}
