// A booked session. Right after booking it is the confirmation; later, the place to manage it.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useParams } from 'react-router-dom';
import { A, Ms } from '../components/skills.jsx';
import { Switch, useRoadmapLink } from '../components/launchpad.jsx';
import { LENGTH, SESSIONS, clock, downloadIcs, googleLink, longDay, progressOf, typeName } from '../data/booking.js';
import { MENTORS } from '../data/launchpad.js';
import { initialsOf, loadSessions, saveSessions, toneOfMentor } from '../data/mentors.js';

function AddToCalendar({ m, s }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null), button = useRef(null);
  useEffect(() => {
    if (!open) return;
    const away = e => !box.current?.contains(e.target) && setOpen(false);
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);
  return (
    <div className="bk-add" ref={box} onKeyDown={e => { if (e.key === 'Escape' && open) { setOpen(false); button.current.focus(); } }}
      onBlur={e => { if (e.relatedTarget && !box.current.contains(e.relatedTarget)) setOpen(false); }}>
      <button ref={button} type="button" className="btn btn-medium btn-filled" aria-expanded={open} onClick={() => setOpen(!open)}><Ms>calendar_add_on</Ms>Add to calendar<Ms>{open ? 'arrow_drop_up' : 'arrow_drop_down'}</Ms></button>
      {open && <div className="bk-menu">
        <a href={googleLink(m, s)} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}><Ms>open_in_new</Ms>Google Calendar</a>
        <button type="button" onClick={() => { downloadIcs(m, s); setOpen(false); button.current.focus(); }}><Ms>download</Ms>Apple or Outlook (.ics)</button>
      </div>}
    </div>
  );
}

function View({ initial, m }) {
  const { state } = useLocation();
  const { g } = useRoadmapLink();
  const [s, setS] = useState(initial);
  const [canceled, setCanceled] = useState(false);
  const h1 = useRef(null), dialog = useRef(null);
  useLayoutEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, []);
  useEffect(() => { h1.current?.focus({ preventScroll: true }); }, [canceled]);
  const first = m.name.split(' ')[0], past = s.time + LENGTH < Date.now(), sharing = s.share?.length > 0;
  const put = x => { setS(x); saveSessions(loadSessions().map(y => (y.id === x.id ? x : y))); };
  const cancel = () => { dialog.current.close(); saveSessions(loadSessions().filter(x => x.id !== s.id)); setCanceled(true); window.scrollTo({ top: 0, behavior: 'instant' }); };
  const restore = () => { saveSessions([...loadSessions().filter(x => x.id !== s.id), s]); setCanceled(false); };
  const title = canceled ? 'Session canceled' : past ? `You met with ${first}` : { booked: 'Booking confirmed', moved: 'Session updated' }[state?.done] ?? 'You’re booked';
  const when = `${longDay(s.time)}, ${clock(s.time)} – ${clock(s.time + LENGTH)}`;
  const rows = progressOf(g);
  return (
    <main id="main" tabIndex={-1} className="pg-pods pg-mentors">
      <div className="bk-done">
        <span className={`bk-tick${canceled || past ? ' quiet' : ''}`} aria-hidden="true">
          {canceled ? <Ms>event_busy</Ms> : past ? <Ms>history</Ms> : <svg viewBox="0 0 48 48"><path d="M12 25l8 8 16-17" /></svg>}
        </span>
        <h1 ref={h1} tabIndex={-1}>{title}</h1>
        <p className="bk-lead">{canceled ? `Your session with ${first} on ${longDay(s.time)} is off.` : past ? longDay(s.time) : `You’re meeting ${first} on ${longDay(s.time)} at ${clock(s.time)}.`}</p>
        {canceled && <p className="bk-lead">If you added it to your calendar, delete it there too.</p>}
        {canceled || past ? (
          <div className="bk-actions">
            <A className="btn btn-medium btn-filled" to={`/launchpad/mentors/${m.id}/book`}>{past ? 'Book again' : 'Book another time'}</A>
            {canceled && s.time > Date.now() && <button type="button" className="btn btn-medium btn-outlined" onClick={restore}>Undo cancellation</button>}
          </div>
        ) : <>
          <div className="bk-actions"><AddToCalendar m={m} s={s} /><A className="btn btn-medium btn-outlined"><Ms>videocam</Ms>Join meeting</A></div>
        </>}
        {!canceled && (
          <div className="bk-card bk-receipt">
            <div className="lp-person"><span className="lp-avatar" data-tone={toneOfMentor(m)} aria-hidden="true">{initialsOf(m)}</span>
              <div><h2><A to={`/launchpad/mentors/${m.id}`}>{m.name}</A></h2><p className="lp-company">{m.jobs[0][0]}{m.peer && ' intern'} · {m.jobs[0][1]}</p></div></div>
            <dl>
              <div><dt><Ms>{SESSIONS[s.help]?.[2] ?? 'category'}</Ms>Session</dt><dd>{typeName(s.help)}</dd></div>
              <div><dt><Ms>calendar_today</Ms>When</dt><dd>{when}</dd></div>
              <div><dt><Ms>videocam</Ms>Where</dt><dd>Google Meet</dd></div>
              {s.stuck && <div><dt><Ms>help</Ms>Stuck on</dt><dd>{s.stuck}</dd></div>}
              {s.question && <div><dt><Ms>chat</Ms>To discuss</dt><dd>{s.question}</dd></div>}
              {!past && <div><dt><Ms>visibility</Ms>Progress</dt><dd>
                <Switch on={sharing} onClick={() => put({ ...s, share: sharing ? [] : rows.map(r => r[0]) })}>{sharing ? 'Shared' : 'Not shared'}</Switch>
                {sharing && <small>{rows.filter(r => s.share.includes(r[0])).map(r => r[2]).join(', ')}</small>}
              </dd></div>}
            </dl>
            {!past && <div className="bk-manage">
              <A className="btn btn-text" to={`/launchpad/mentors/${m.id}/book?reschedule=${s.id}`}><Ms>edit_calendar</Ms>Reschedule or edit</A>
              <button type="button" className="btn bk-cancel" onClick={() => dialog.current.showModal()}><Ms>event_busy</Ms>Cancel booking</button>
            </div>}
          </div>
        )}
        <A className="btn btn-text" to="/launchpad/mentors">Back to mentors</A>
      </div>
      <dialog ref={dialog} className="pd-dialog" aria-labelledby="bk-sure">
        <h2 id="bk-sure">Cancel this session?</h2>
        <p className="bk-sure">{typeName(s.help)} with {m.name}, {when}.</p>
        <div className="pd-dialog-actions">
          <button type="button" className="btn btn-text" onClick={() => dialog.current.close()}>Keep it</button>
          <button type="button" className="btn btn-filled bk-danger" onClick={cancel}>Cancel booking</button>
        </div>
      </dialog>
    </main>
  );
}

export default function Session() {
  const { id } = useParams();
  const [s] = useState(() => loadSessions().find(x => x.id === id));
  const m = s && MENTORS.find(x => x.id === s.mentor);
  return m ? <View key={id} initial={s} m={m} /> : <Navigate to="/launchpad/mentors" replace />;
}
