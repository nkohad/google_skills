// Mentors: the ones you have, and everyone you can book, by what you want help with.
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { A, Ms } from '../components/skills.jsx';
import { MentorCard, RoadmapPicker, Snack, Switch, useRoadmapLink, workplace } from '../components/launchpad.jsx';
import { MENTORS, match } from '../data/launchpad.js';
import { HELP, SORTS, dayText, loadSessions, myMentors, saveSessions, slots, timeText, initialsOf, toneOfMentor } from '../data/mentors.js';

function MyMentor({ m, upcoming, last, onBook, onCancel }) {
  return (
    <li className="mt-mine">
      <div className="lp-person">
        <span className="lp-avatar" data-tone={toneOfMentor(m)} aria-hidden="true">{initialsOf(m)}</span>
        <div>
          <h3>{m.name}</h3>
          <p className="lp-role">{m.jobs[0][0]}{m.peer && ' intern'}</p>
          <p className="lp-company">{workplace(m)}</p>
        </div>
      </div>
      <div className="mt-sessions">
        {upcoming.map(s => (
          <div key={s.id} className="mt-session">
            <div><strong>{HELP[s.help]}</strong><p className="pd-when"><Ms>calendar_today</Ms>{timeText(s.time)}</p></div>
            <div className="mt-actions">
              <A className="btn btn-filled" aria-label={`Join the meeting with ${m.name}, ${timeText(s.time)}`}>Join meeting</A>
              <button className="btn btn-text" onClick={() => onCancel(s, m)} aria-label={`Cancel the session with ${m.name}, ${timeText(s.time)}`}>Cancel</button>
            </div>
          </div>
        ))}
        {!upcoming.length && (
          <div className="mt-session">
            <div><strong>{HELP[last.help]}</strong><p className="pd-when"><Ms>history</Ms>Last met {dayText(last.time)}</p></div>
            <div className="mt-actions"><button className="btn btn-tonal" onClick={() => onBook(m)} disabled={!slots(m).length} aria-label={`Book ${m.name} again`}>Book again</button></div>
          </div>
        )}
      </div>
    </li>
  );
}

function Choices({ legend, name, options, value, onChange }) {
  return (
    <fieldset className="mt-choices">
      <legend>{legend}</legend>
      <div className="mt-chips">
        {options.map(([v, text]) => (
          <label key={v} className="mt-chip">
            <input type="radio" name={name} checked={value === v} onChange={() => onChange(v)} />
            {value === v && <Ms>check</Ms>}{text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function BookDialog({ m, picked, sessions, onBook, onClose }) {
  const ref = useRef(null);
  const times = slots(m, sessions);
  const [help, setHelp] = useState(() => m.help.find(h => picked.includes(h)) || m.help[0]);
  const [time, setTime] = useState(times[0]);
  const [question, setQuestion] = useState('');
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} className="pd-dialog" aria-labelledby="mt-book" onClose={onClose}>
      <form onSubmit={e => { e.preventDefault(); if (time) onBook({ mentor: m.id, help, time, question: question.trim() }); }}>
        <h2 id="mt-book">Book {m.name}</h2>
        <p>30 minutes, one-on-one, on Google Meet.</p>
        <Choices legend="What do you want help with?" name="help" options={m.help.map(h => [h, HELP[h]])} value={help} onChange={setHelp} />
        {times.length
          ? <Choices legend="When?" name="time" options={times.map(t => [t, timeText(t)])} value={time} onChange={setTime} />
          : <p>No times are open right now.</p>}
        <div className="pd-field">
          <label htmlFor="mt-q">What’s your question? (optional)</label>
          <input id="mt-q" value={question} onChange={e => setQuestion(e.target.value)} placeholder="Which project should I lead with?" maxLength={200} autoComplete="off" />
        </div>
        <div className="pd-dialog-actions">
          <button type="button" className="btn btn-text" onClick={() => ref.current.close()}>Cancel</button>
          <button type="submit" className="btn btn-filled" disabled={!time}>Book session</button>
        </div>
      </form>
    </dialog>
  );
}

export default function Mentors() {
  // ?help=resume starts filtered; ?book=mei opens that mentor's booking.
  const [params, setParams] = useSearchParams();
  const { g, choose } = useRoadmapLink();
  const [sessions, setSessions] = useState(loadSessions);
  const [help, setHelp] = useState(() => (params.get('help') || '').split(',').filter(h => Object.hasOwn(HELP, h)));
  const [sort, setSort] = useState('relevance');
  const [relevantOnly, setRelevantOnly] = useState(false);
  const [booking, setBooking] = useState(() => MENTORS.find(m => m.id === params.get('book')) || null);
  const [note, setNote] = useState(null);
  const mineRef = useRef(null), findRef = useRef(null);
  useEffect(() => {
    const el = params.get('help') && findRef.current;
    if (el) el.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
    if (params.get('book')) setParams({}, { replace: true }); // so a reload doesn't reopen it
  }, []);

  const toMine = reveal => requestAnimationFrame(() => {
    mineRef.current?.focus({ preventScroll: true });
    if (reveal) mineRef.current?.scrollIntoView({ block: 'center' });
  });
  const save = next => { setSessions(next); saveSessions(next); };
  const apply = (next, text, reveal) => { setNote({ text, undo: sessions }); save(next); toMine(reveal); };
  const undo = () => { save(note.undo); setNote(null); toMine(); };
  const book = s => {
    const m = booking;
    setBooking(null);
    apply([...sessions, { ...s, id: `s-${Date.now()}` }], `Booked ${m.name} for ${timeText(s.time)}`, true);
  };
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
            ? <ul className="pd-list" role="list">{mine.map(x => <MyMentor key={x.m.id} {...x} onBook={setBooking} onCancel={cancel} />)}</ul>
            : <p className="pd-empty">You don’t have a mentor yet. Book a session below, and they’ll show up here.</p>}
        </section>

        <section aria-labelledby="mt-find-h">
          <h2 id="mt-find-h" ref={findRef} tabIndex={-1}>Find a mentor</h2>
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
            ? <div className="card-grid">{list.map(x => <MentorCard key={x.m.id} {...x} picked={help} sessions={sessions} mine={mine.some(y => y.m.id === x.m.id)} onBook={() => setBooking(x.m)} />)}</div>
            : <p className="pd-empty">No mentor fits all of that. Try removing a filter.</p>}
        </section>
      </div>

      <Snack note={note} onUndo={undo} onClose={() => setNote(null)} />
      {booking && <BookDialog key={booking.id} m={booking} picked={help} sessions={sessions} onBook={book} onClose={() => setBooking(null)} />}
    </main>
  );
}
