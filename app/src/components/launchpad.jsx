// Pieces shared by the Launchpad pages: the roadmap picker, mentor cards, the snackbar.
import { useEffect, useId, useRef, useState } from 'react';
import { A, Ms } from './skills.jsx';
import { myRoadmaps } from '../data/launchpad.js';
import { HELP, dayText, experience, loadChoice, saveChoice, slots, initialsOf, toneOfMentor } from '../data/mentors.js';

// One setting for all of Launchpad. g is the roadmap in use, or null when there's none.
export function useRoadmapLink() {
  const [choice, setChoice] = useState(loadChoice);
  const all = myRoadmaps();
  const choose = id => { saveChoice(id); setChoice(id); };
  return { g: choice === 'off' ? null : all.find(r => r.id === choice) ?? all[0], choose };
}

export const targetOf = g => (g.company ? `${g.role} at ${g.company}` : g.role);

export function Switch({ on, onClick, children, ...rest }) {
  return <button type="button" className="lp-switch" role="switch" aria-checked={on} onClick={onClick} {...rest}><span>{children}</span><i aria-hidden="true" /></button>;
}

// One line of text that opens a menu of your roadmaps.
export function RoadmapPicker({ g, choose }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null), button = useRef(null), name = useId();
  const close = () => { setOpen(false); button.current?.focus({ preventScroll: true }); };
  useEffect(() => {
    if (!open) return;
    box.current.querySelector('input:checked')?.focus({ preventScroll: true });
    const away = e => !box.current?.contains(e.target) && setOpen(false);
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);
  const option = (id, label, note) => (
    <label key={id} className="lp-option">
      <input type="radio" name={name} checked={id === (g?.id ?? 'off')} onChange={() => choose(id)} />
      <span><b>{label}</b>{note && <small>{note}</small>}</span>
      <Ms>check</Ms>
    </label>
  );
  return (
    <div className="lp-picker" ref={box}
      onKeyDown={e => { if (open && e.key === 'Escape') { e.preventDefault(); close(); } }}
      onBlur={e => { if (e.relatedTarget && !box.current.contains(e.relatedTarget)) setOpen(false); }}>
      <button ref={button} type="button" className="lp-pick" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{g ? <>Matched to <strong>{targetOf(g)}</strong></> : 'Not matched to a roadmap'}</span><Ms>{open ? 'arrow_drop_up' : 'arrow_drop_down'}</Ms>
      </button>
      {open && (
        <div className="lp-menu">
          <fieldset onClick={e => { if (e.target.matches('input') && e.detail > 0) close(); }} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); close(); } }}>
            <legend>Match mentors and pods to</legend>
            {myRoadmaps().map(r => option(r.id, targetOf(r), r.example ? 'Example roadmap' : r.updated))}
            {option('off', 'No roadmap', 'Browse every role')}
          </fieldset>
          <div className="lp-menu-links">
            {g && !g.example && <A to={`/roadmaps/${g.id}`}><Ms>arrow_forward</Ms>View this roadmap</A>}
            <A to="/roadmaps/new"><Ms>add</Ms>Build a roadmap</A>
          </div>
        </div>
      )}
    </div>
  );
}

// Where they work, and their years in the industry. ex: the company you want, if they've left it.
export const workplace = (m, ex) => [m.jobs[0][1], !m.peer && `${experience(m)}Y`, ex && `ex‑${ex}`].filter(Boolean).join(' · ');

// The one mentor card, on the overview and the mentors page. bookTo is the mentor’s page.
// match is there only when Launchpad is connected to a roadmap. picked: help to point out.
export function MentorCard({ m, match, picked = [], sessions = [], mine, bookTo }) {
  const free = slots(m, sessions)[0];
  const label = `Book a session with ${m.name}`;
  return (
    <article className="activity-card lp-mentor">
      <div className="lp-person">
        <span className="lp-avatar" data-tone={toneOfMentor(m)} aria-hidden="true">{initialsOf(m)}</span>
        <div>
          <h3><A to={bookTo}>{m.name}</A><span className="ms filled" role="img" aria-label="Verified">verified</span></h3>
          <p className="lp-role">{m.jobs[0][0]}{m.peer && ' intern'}</p>
          <p className="lp-company">{workplace(m, match?.ex)}</p>
        </div>
        {match?.percent >= 50 && <span className="lp-match">{match.percent}% match</span>}
      </div>
      <div className="lp-tags">
        {match?.label && <span className="chip-badge">{match.label}</span>}
        {mine && <span className="chip-badge">Your mentor</span>}
        <ul className="lp-help" role="list" aria-label="Can help with">{m.help.map(id => <li key={id} className={`chip-badge${picked.includes(id) ? ' on' : ''}`}>{HELP[id]}</li>)}</ul>
      </div>
      <div className="lp-book">
        <div>
          <span className="lp-rating" role="img" aria-label={`Rated ${m.rating} out of 5 in ${m.ratings} reviews`}><Ms className="filled">star</Ms>{m.rating} <small>({m.ratings})</small></span>
          <p className="lp-free">{free ? `Available ${dayText(free)}` : 'No open times'}</p>
        </div>
        <A className="btn btn-tonal" to={bookTo} aria-label={label}>Book a session</A>
      </div>
    </article>
  );
}

// What you said you're stuck on (?stuck). It goes into the booking unless you remove it.
export function StuckNote({ params, setParams }) {
  const stuck = params.get('stuck');
  if (!stuck) return null;
  const clear = () => { const q = new URLSearchParams(params); q.delete('stuck'); setParams(q, { replace: true }); };
  return (
    <div className="stuck-note">
      <Ms>rocket_launch</Ms><div><strong>You’re stuck on</strong><p>{stuck}</p></div>
      <button type="button" className="icon-btn" aria-label="Remove what you’re stuck on" onClick={clear}><Ms>close</Ms></button>
    </div>
  );
}

// note: { text, undo }
export function Snack({ note, onUndo, onClose }) {
  return (
    <div className="pd-live" role="status">
      {note && <div className="pd-snack"><span>{note.text}</span><button onClick={onUndo}>Undo</button><button className="pd-x" aria-label="Dismiss" onClick={onClose}><Ms>close</Ms></button></div>}
    </div>
  );
}
