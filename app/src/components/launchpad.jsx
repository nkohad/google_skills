// Pieces shared by the Launchpad pages: the roadmap connection, mentor cards, the snackbar.
import { useState } from 'react';
import { A, Ms } from './skills.jsx';
import { goal } from '../data/launchpad.js';
import { HELP, dayText, experience, loadConnected, saveConnected, slots } from '../data/mentors.js';

// One setting for all of Launchpad. g is the roadmap's goal, or null when not connected.
export function useRoadmapLink() {
  const [connected, setConnected] = useState(loadConnected);
  const toggle = () => { saveConnected(!connected); setConnected(!connected); };
  return { g: connected ? goal() : null, connected, toggle };
}

export const targetOf = g => (g.company ? `${g.role} at ${g.company}` : g.role);

export function Switch({ on, onClick, children, ...rest }) {
  return <button type="button" className="lp-switch" role="switch" aria-checked={on} onClick={onClick} {...rest}><span>{children}</span><i aria-hidden="true" /></button>;
}

export function RoadmapLink({ connected, toggle }) {
  const g = goal();
  return (
    <div className={`lp-link${connected ? ' on' : ''}`} role="group" aria-label="Roadmap connection">
      <Ms>{connected ? 'link' : 'link_off'}</Ms>
      <div className="lp-link-text">
        <strong>{!connected ? 'Launchpad isn’t connected to your roadmap'
          : g.example ? `Connected to an example roadmap: ${targetOf(g)}` : `Connected to your roadmap: ${targetOf(g)}`}</strong>
        <span>
          {connected ? 'Mentors and pods are matched to your goal.' : 'You’re browsing mentors and pods for every role.'}{' '}
          <A to={g.example ? '/roadmaps/new' : '/roadmaps/mine'}>{g.example ? 'Build your roadmap' : 'View roadmap'}</A>
        </span>
      </div>
      <Switch on={connected} onClick={toggle}>{g.example ? 'Use example roadmap' : 'Use my roadmap'}</Switch>
    </div>
  );
}

// Who they are, what they can help with, and how to book. Pass onBook or bookTo.
// match is there only when Launchpad is connected to a roadmap. picked: help to point out.
export function MentorCard({ m, match, picked = [], sessions = [], mine, onBook, bookTo }) {
  const [role, company] = m.jobs[0];
  const free = slots(m, sessions)[0];
  const label = `Book a session with ${m.name}`;
  return (
    <article className="activity-card lp-mentor">
      <div className="lp-person">
        <span className="lp-avatar" aria-hidden="true">{m.name[0]}</span>
        <div>
          <h3>{m.name}<span className="ms filled" role="img" aria-label="Verified">verified</span></h3>
          <p className="lp-role">{role}{m.peer && ' intern'}</p>
          <p className="lp-company">{[company, match?.ex && `ex-${match.ex}`].filter(Boolean).join(' · ')}</p>
        </div>
      </div>
      {(match?.percent >= 50 || match?.label || mine) && (
        <div className="lp-tags">
          {match?.percent >= 50 && <span className="lp-match">{match.percent}% match</span>}
          {match?.label && <span className="chip-badge">{match.label}</span>}
          {mine && <span className="chip-badge">Your mentor</span>}
        </div>
      )}
      <div className="lp-help">
        <h4>Can help with</h4>
        <ul role="list">{m.help.map(id => <li key={id} className={picked.includes(id) ? 'on' : undefined}>{HELP[id]}</li>)}</ul>
      </div>
      <div className="lp-facts">
        <p><Ms>work</Ms>{m.peer ? 'Student, 1 year ahead' : `${experience(m)} years in the industry`}</p>
        <p><Ms>event_available</Ms>{free ? `Available ${dayText(free)}` : 'No times open right now'}</p>
      </div>
      <div className="lp-book">
        <span className="lp-rating" role="img" aria-label={`Rated ${m.rating} out of 5 in ${m.ratings} reviews`}><Ms className="filled">star</Ms>{m.rating} <small>({m.ratings} reviews)</small></span>
        {bookTo
          ? <A className="btn btn-tonal" to={bookTo} aria-label={label}>Book</A>
          : <button className="btn btn-tonal" onClick={onBook} disabled={!free} aria-label={label}>Book</button>}
      </div>
    </article>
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
