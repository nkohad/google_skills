// Mentors: the ones you have, and everyone you can book, by what you want help with.
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { A, Ms } from '../components/skills.jsx';
import { MentorCard, RoadmapPicker, Snack, StuckNote, Switch, useRoadmapLink, workplace } from '../components/launchpad.jsx';
import { carry, typeName } from '../data/booking.js';
import { MENTORS, match } from '../data/launchpad.js';
import { HELP, SORTS, dayText, loadSessions, myMentors, saveSessions, slots, timeText, initialsOf, toneOfMentor } from '../data/mentors.js';

function MyMentor({ m, upcoming, last, onCancel }) {
  return (
    <li className="mt-mine">
      <div className="lp-person">
        <span className="lp-avatar" data-tone={toneOfMentor(m)} aria-hidden="true">{initialsOf(m)}</span>
        <div>
          <h3><A to={`/launchpad/mentors/${m.id}`}>{m.name}</A></h3>
          <p className="lp-role">{m.jobs[0][0]}{m.peer && ' intern'}</p>
          <p className="lp-company">{workplace(m)}</p>
        </div>
      </div>
      <div className="mt-sessions">
        {upcoming.map(s => (
          <div key={s.id} className="mt-session">
            <div><strong>{typeName(s.help)}</strong><p className="pd-when"><Ms>calendar_today</Ms>{timeText(s.time)}</p></div>
            <div className="mt-actions">
              <A className="btn btn-filled" aria-label={`Join the meeting with ${m.name}, ${timeText(s.time)}`}>Join meeting</A>
              <A className="btn btn-text" to={`/launchpad/mentors/sessions/${s.id}`} aria-label={`Details of the session with ${m.name}, ${timeText(s.time)}`}>Details</A>
              <button className="btn btn-text" onClick={() => onCancel(s, m)} aria-label={`Cancel the session with ${m.name}, ${timeText(s.time)}`}>Cancel</button>
            </div>
          </div>
        ))}
        {!upcoming.length && (
          <div className="mt-session">
            <div><strong>{typeName(last.help)}</strong><p className="pd-when"><Ms>history</Ms>Last met {dayText(last.time)}</p></div>
            <div className="mt-actions"><A className="btn btn-tonal" to={`/launchpad/mentors/${m.id}/book`} aria-label={`Book ${m.name} again`}>Book again</A></div>
          </div>
        )}
      </div>
    </li>
  );
}

export default function Mentors() {
  // ?help=resume starts filtered; ?stuck=… goes along into the booking.
  const [params, setParams] = useSearchParams();
  const { g, choose } = useRoadmapLink();
  const [sessions, setSessions] = useState(loadSessions);
  const [help, setHelp] = useState(() => (params.get('help') || '').split(',').filter(h => Object.hasOwn(HELP, h)));
  const [sort, setSort] = useState('relevance');
  const [relevantOnly, setRelevantOnly] = useState(false);
  const [note, setNote] = useState(null);
  const mineRef = useRef(null), findRef = useRef(null);
  useEffect(() => {
    const el = params.get('help') && findRef.current;
    if (el) el.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const toMine = () => requestAnimationFrame(() => mineRef.current?.focus({ preventScroll: true }));
  const save = next => { setSessions(next); saveSessions(next); };
  const apply = (next, text) => { setNote({ text, undo: sessions }); save(next); toMine(); };
  const undo = () => { save(note.undo); setNote(null); toMine(); };
  const cancel = (s, m) => apply(sessions.filter(x => x.id !== s.id), `Session with ${m.name} canceled`);

  // Relevance needs a roadmap. Without one, the list falls back to top rated.
  const sortBy = !g && sort === 'relevance' ? 'rating' : sort;
  const mine = myMentors(sessions);
  const list = MENTORS.map(m => ({ m, match: g && match(m, g), free: slots(m, sessions)[0] }))
    .filter(x => help.every(h => x.m.help.includes(h)) && (!g || !relevantOnly || x.match.relevant))
    .sort(SORTS[sortBy][1]);
  const filtered = help.length > 0 || (g && relevantOnly);
  const clear = () => { setHelp([]); setRelevantOnly(false); findRef.current?.focus({ preventScroll: true }); };
  const pick = id => setHelp(help.includes(id) ? help.filter(h => h !== id) : [...help, id]);
  // the filters as they are now, not as they were in the address
  const linkParams = new URLSearchParams({ ...(params.get('stuck') && { stuck: params.get('stuck') }), ...(help.length && { help: help.join(',') }) });
  return (
    <main id="main" tabIndex={-1} className="pg-pods pg-mentors">
      <div className="pd-wrap">
        <header>
          <div className="pd-top">
            <div>
              <h1>Mentors</h1>
              <p>Get 30 minutes, one-on-one, with someone who’s been where you’re going.</p>
            </div>
          </div>
          <RoadmapPicker g={g} choose={choose} />
        </header>

        <section aria-labelledby="mt-mine-h">
          <h2 id="mt-mine-h" ref={mineRef} tabIndex={-1}>My mentors</h2>
          {mine.length > 0
            ? <ul className="pd-list" role="list">{mine.map(x => <MyMentor key={x.m.id} {...x} onCancel={cancel} />)}</ul>
            : <p className="pd-empty">You don’t have a mentor yet. Book a session below, and they’ll show up here.</p>}
        </section>

        <section aria-labelledby="mt-find-h">
          <h2 id="mt-find-h" ref={findRef} tabIndex={-1}>Find a mentor</h2>
          <StuckNote params={params} setParams={setParams} />
          <div className="mt-filter" role="group" aria-labelledby="mt-help">
            <h3 id="mt-help">What do you want help with?</h3>
            <div className="mt-chips">
              {Object.entries(HELP).map(([id, text]) => (
                <button key={id} className="mt-chip" aria-pressed={help.includes(id)} onClick={() => pick(id)}>{help.includes(id) && <Ms>check</Ms>}{text}</button>
              ))}
            </div>
          </div>
          <div className="mt-bar">
            <p role="status">{list.length} {list.length === 1 ? 'mentor' : 'mentors'}</p>
            {filtered && <button className="btn btn-text" onClick={clear}>Clear filters</button>}
            <div className="mt-bar-end">
              {g && <Switch on={relevantOnly} onClick={() => setRelevantOnly(!relevantOnly)}>Only relevant to my roadmap</Switch>}
              <label className="mt-sort">Sort by
                <select value={sortBy} onChange={e => setSort(e.target.value)}>
                  {Object.entries(SORTS).filter(([id]) => g || id !== 'relevance').map(([id, [text]]) => <option key={id} value={id}>{text}</option>)}
                </select>
              </label>
            </div>
          </div>
          {list.length > 0
            ? <div className="card-grid">{list.map(x => <MentorCard key={x.m.id} {...x} picked={help} sessions={sessions} mine={mine.some(y => y.m.id === x.m.id)} bookTo={carry(`/launchpad/mentors/${x.m.id}`, linkParams)} />)}</div>
            : <p className="pd-empty">No mentor fits all of that. Try removing a filter.</p>}
        </section>
      </div>

      <Snack note={note} onUndo={undo} onClose={() => setNote(null)} />
    </main>
  );
}
