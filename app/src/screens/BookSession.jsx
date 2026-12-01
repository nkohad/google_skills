// Booking a session: type, day and time, what you're stuck on, a note, and sharing progress.
// ?type picks a type, ?stuck fills in what you're stuck on, ?reschedule moves a booked session.
import { useLayoutEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { A, Ms } from '../components/skills.jsx';
import { Switch, useRoadmapLink } from '../components/launchpad.jsx';
import { SESSIONS, busyAt, carry, clock, loadCalendar, longDay, progressOf, saveCalendar, typesOf, zone } from '../data/booking.js';
import { MENTORS } from '../data/launchpad.js';
import { dayText, initialsOf, loadSessions, saveSessions, slots, toneOfMentor } from '../data/mentors.js';

const dayKey = t => new Date(t).toDateString();
const monthOf = t => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), 1); };

function Month({ times, day, onDay, connected }) {
  const [month, setMonth] = useState(() => monthOf(day));
  const shift = n => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const days = Array.from({ length: count }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1));
  const open = d => times.filter(t => dayKey(t) === d.toDateString() && !(connected && busyAt(t))).length;
  const title = month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  return (
    <div className="bk-month" role="group" aria-label="Pick a day">
      <div className="bk-month-top"><strong aria-live="polite">{title}</strong>
        <button type="button" className="icon-btn" aria-label="Previous month" disabled={month <= monthOf(times[0])} onClick={() => shift(-1)}><Ms>chevron_left</Ms></button>
        <button type="button" className="icon-btn" aria-label="Next month" disabled={month >= monthOf(times.at(-1))} onClick={() => shift(1)}><Ms>chevron_right</Ms></button>
      </div>
      <div className="bk-days">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} className="bk-dow" aria-hidden="true">{d}</span>)}
        {days.map((d, i) => {
          const n = open(d), on = d.toDateString() === day;
          return <button key={+d} type="button" style={i ? undefined : { gridColumnStart: d.getDay() + 1 }} disabled={!n} aria-pressed={on}
            className={dayKey(Date.now()) === d.toDateString() ? 'today' : undefined}
            aria-label={`${longDay(d)}${n ? `, ${n} ${n === 1 ? 'time' : 'times'} open` : ', no open times'}`} onClick={() => onDay(d.toDateString())}>{d.getDate()}</button>;
        })}
      </div>
    </div>
  );
}

function Form({ m, moving }) {
  const go = useNavigate();
  const [params] = useSearchParams();
  const { g } = useRoadmapLink();
  const sessions = loadSessions();
  const [times] = useState(() => slots(m, sessions.filter(s => s.id !== moving?.id)));
  const first = m.name.split(' ')[0], types = typesOf(m), stuckParam = params.get('stuck') || '';
  const [type, setType] = useState(() => {
    if (moving) return types.includes(moving.help) ? moving.help : types[0];
    if (types.includes(params.get('type'))) return params.get('type');
    const wanted = (params.get('help') || '').split(',').find(h => types.includes(h));
    return wanted || (stuckParam ? 'unstuck' : null);
  });
  const [connected, setConnected] = useState(loadCalendar);
  const [time, setTime] = useState(() => (moving && times.includes(moving.time) ? moving.time : null));
  const free = t => !connected || !busyAt(t);
  const [day, setDay] = useState(() => dayKey(time ?? times.find(t => !loadCalendar() || !busyAt(t)) ?? times[0] ?? Date.now()));
  const [calKey, setCalKey] = useState(0); // a new one shows the picked day's month
  const [stuck, setStuck] = useState(moving?.stuck ?? stuckParam);
  const [note, setNote] = useState(moving?.question ?? '');
  const rows = progressOf(g);
  const [sharing, setSharing] = useState(!!moving?.share?.length);
  const [share, setShare] = useState(moving?.share?.length ? moving.share : rows.map(r => r[0]));
  const [tried, setTried] = useState(false);
  const typeRef = useRef(null), timeRef = useRef(null);
  const soonest = times.find(free);
  const today = times.filter(t => dayKey(t) === day);
  const back = moving ? `/launchpad/mentors/sessions/${moving.id}` : carry(`/launchpad/mentors/${m.id}`, params);

  const pick = t => { setTime(t); setDay(dayKey(t)); setCalKey(calKey + 1); };
  const connect = on => {
    saveCalendar(on); setConnected(on);
    if (!on) return;
    if (time && busyAt(time)) setTime(null);
    const ok = times.find(t => !busyAt(t));
    if (ok && !times.some(t => dayKey(t) === day && !busyAt(t))) { setDay(dayKey(ok)); setCalKey(calKey + 1); }
  };
  const submit = e => {
    e.preventDefault(); setTried(true);
    const bad = !type ? typeRef.current : !time ? timeRef.current : null;
    if (bad) { bad.scrollIntoView({ block: 'start' }); bad.focus({ preventScroll: true }); return; }
    const s = { id: moving?.id ?? `s-${Date.now()}`, mentor: m.id, help: type, time, stuck: stuck.trim(), question: note.trim(), share: sharing ? share : [] };
    const now = loadSessions();
    saveSessions(moving ? now.map(x => (x.id === s.id ? s : x)) : [...now, s]);
    go(`/launchpad/mentors/sessions/${s.id}`, { replace: true, state: { done: moving ? 'moved' : 'booked' } });
  };
  const err = text => <p className="pd-error" role="alert"><Ms>error</Ms>{text}</p>;
  return (
    <main id="main" tabIndex={-1} className="pg-pods pg-mentors">
      <div className="pd-wrap mp-wrap">
        <header>
          <A className="bk-back" to={back}><Ms>arrow_back</Ms>{moving ? 'Back to your session' : `Back to ${first}’s profile`}</A>
          <h1>{moving ? 'Change your session' : `Book a session with ${first}`}</h1>
        </header>
        {!times.length ? <p className="pd-empty">{first} has no open times right now.</p> : (
        <form className="bk-cols" onSubmit={submit} noValidate>
          <div className="bk-steps">
            <section className="bk-card" aria-labelledby="bk-type">
              <h2 id="bk-type" ref={typeRef} tabIndex={-1}>What kind of session?</h2>
              <div className="bk-types" role="radiogroup" aria-labelledby="bk-type">{types.map(t => (
                <label key={t} className="bk-type"><input type="radio" name="type" checked={type === t} onChange={() => setType(t)} />
                  <Ms>{SESSIONS[t][2]}</Ms><span><strong>{SESSIONS[t][0]}</strong><small>{SESSIONS[t][1]}</small></span></label>
              ))}</div>
              {tried && !type && err('Choose a session type')}
            </section>

            <section className="bk-card" aria-labelledby="bk-time">
              <h2 id="bk-time" ref={timeRef} tabIndex={-1}>When works for you?</h2>
              <div className={`bk-cal${connected ? ' on' : ''}`}>
                <Ms>{connected ? 'event_available' : 'calendar_month'}</Ms>
                <div><strong>{connected ? 'Google Calendar connected' : 'Find a time you’re both free'}</strong>
                  <p>{connected ? `Compared with ${first}’s calendar. ${first} can’t see your events.` : `Connect Google Calendar to check your schedule against ${first}’s.`}</p></div>
                {connected ? <button type="button" className="btn btn-text" onClick={() => connect(false)}>Disconnect</button>
                  : <button type="button" className="btn btn-tonal" onClick={() => connect(true)}>Connect</button>}
              </div>
              {soonest && <button type="button" className="bk-soon" aria-pressed={time === soonest} onClick={() => pick(soonest)}>
                <Ms>bolt</Ms><span>{connected ? 'First time you’re both free' : `${first}’s first open time`}</span><strong>{dayText(soonest)}, {clock(soonest)}</strong></button>}
              <div className="bk-when">
                <Month key={calKey} times={times} day={day} connected={connected} onDay={d => { setDay(d); if (time && dayKey(time) !== d) setTime(null); }} />
                <div className="bk-times" role="radiogroup" aria-label={`Times on ${longDay(day)}`}>
                  <strong>{longDay(day)}</strong>
                  {today.map(t => {
                    const busy = connected && busyAt(t);
                    return <label key={t} className={`bk-time${busy ? ' busy' : ''}`}><input type="radio" name="time" disabled={!!busy} checked={time === t} onChange={() => setTime(t)} /><span>{clock(t)}</span>{busy ? <small>You have {busy}</small> : time === t && <Ms>check</Ms>}</label>;
                  })}
                  <p>Times are in {zone()}.</p>
                </div>
              </div>
              {tried && !time && err('Pick a time')}
            </section>

            <section className="bk-card" aria-labelledby="bk-about">
              <h2 id="bk-about">Give {first} a heads-up</h2>
              <div className="pd-field">
                <label htmlFor="bk-stuck">What are you stuck on? <span>(optional)</span></label>
                <textarea id="bk-stuck" rows={3} maxLength={500} value={stuck} onChange={e => setStuck(e.target.value)} placeholder="I keep freezing when they ask about tradeoffs" aria-describedby={stuckParam ? 'bk-filled' : undefined} />
                {stuckParam && stuck === stuckParam && <p id="bk-filled" className="bk-filled"><Ms>auto_awesome</Ms>Filled in from where you got stuck. You can edit it.</p>}
              </div>
              <div className="pd-field">
                <label htmlFor="bk-note">What do you want to discuss? <span>(optional)</span></label>
                <textarea id="bk-note" rows={3} maxLength={500} value={note} onChange={e => setNote(e.target.value)} placeholder={`Anything ${first} should know, or that you’re worried about`} />
              </div>
            </section>

            <section className="bk-card" aria-labelledby="bk-share">
              <h2 id="bk-share">Share your progress</h2>
              <Switch on={sharing} onClick={() => setSharing(!sharing)}>Let {first} see what you’ve been working on</Switch>
              {sharing && <fieldset className="bk-share"><legend>{first} will see</legend>
                {rows.map(([id, icon, title, text]) => (
                  <label key={id}><Ms>{icon}</Ms><span><strong>{title}</strong><small>{text}</small></span>
                    <input type="checkbox" checked={share.includes(id)} onChange={() => setShare(share.includes(id) ? share.filter(x => x !== id) : [...share, id])} /></label>
                ))}
                <p>Only {first} sees this. You can stop sharing anytime.</p>
              </fieldset>}
            </section>
          </div>

          <aside className="bk-side" aria-label="Your session">
            <div className="bk-card">
              <div className="lp-person"><span className="lp-avatar" data-tone={toneOfMentor(m)} aria-hidden="true">{initialsOf(m)}</span>
                <div><h3>{m.name}</h3><p className="lp-company">{m.jobs[0][0]}{m.peer && ' intern'} · {m.jobs[0][1]}</p></div></div>
              <ul className="bk-facts" role="list">
                <li className={type ? '' : 'todo'}><Ms>{type ? SESSIONS[type][2] : 'category'}</Ms>{type ? SESSIONS[type][0] : 'Choose a session type'}</li>
                <li className={time ? '' : 'todo'}><Ms>calendar_today</Ms>{time ? `${dayText(time)}, ${clock(time)}` : 'Pick a time'}</li>
                <li><Ms>videocam</Ms>30 minutes on Google Meet</li>
                <li><Ms>{sharing && share.length ? 'visibility' : 'visibility_off'}</Ms>{sharing && share.length ? 'Sharing your progress' : 'Not sharing your progress'}</li>
              </ul>
              <button type="submit" className="btn btn-medium btn-filled">{moving ? 'Save changes' : 'Book session'}</button>
            </div>
          </aside>
        </form>)}
      </div>
    </main>
  );
}

export default function BookSession() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const moveId = params.get('reschedule');
  useLayoutEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [id, moveId]);
  const m = MENTORS.find(x => x.id === id);
  if (!m) return <Navigate to="/launchpad/mentors" replace />;
  const moving = moveId ? loadSessions().find(s => s.id === moveId && s.mentor === id && s.time > Date.now()) : null;
  return <Form key={`${id}/${moveId}`} m={m} moving={moving} />;
}
