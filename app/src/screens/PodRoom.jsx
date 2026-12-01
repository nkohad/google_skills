// One pod. The panel is the course page's, the tabs are the roadmap page's, and the blue
// strip is the course page's challenge. Pods you aren't in show only who is there.
import { stuckLink } from '../data/booking.js';
import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Copy } from '../components/Copy.jsx';
import { Switch } from '../components/launchpad.jsx';
import { A, Ms, asset } from '../components/skills.jsx';
import { findPod, groupRoadmap, inPod, loadRoom, members, pairs, prompts, saveRoom, together } from '../data/podRoom.js';
import { POD_SIZE, loadPods, meets, podStats, savePods } from '../data/pods.js';
import { CreateDialog } from './Pods.jsx';

const Avatar = ({ m, small }) => <span className={`pr-avatar${m.you ? ' you' : ''}${small ? ' small' : ''}`} data-tone={m.tone} aria-hidden="true">{m.initials}</span>;

function Dialog({ id, title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} className="pd-dialog" aria-labelledby={id} onClose={onClose}>
      <form method="dialog"><h2 id={id}>{title}</h2>{children}<div className="pd-dialog-actions"><button className="btn btn-filled">Done</button></div></form>
    </dialog>
  );
}

function EventDialog({ onAdd, onClose }) {
  const ref = useRef(null);
  const [f, setF] = useState({ title: '', date: '', time: '18:00' });
  const [tried, setTried] = useState(false);
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const now = new Date(), today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const errors = { title: !f.title.trim() && 'Enter a name for the event', date: (!f.date && 'Choose a date') || (f.date < today && 'Choose today or a later date'), time: !f.time && 'Choose a time' };
  const submit = e => {
    e.preventDefault();
    const bad = ['title', 'date', 'time'].find(k => errors[k]);
    if (bad) { setTried(true); ref.current.querySelector(`#pr-${bad}`).focus(); return; }
    onAdd({ ...f, title: f.title.trim() });
  };
  const field = (k, name, more) => {
    const error = tried && errors[k];
    return (
      <div className={`pd-field${error ? ' bad' : ''}`}>
        <label htmlFor={`pr-${k}`}>{name}</label>
        <input id={`pr-${k}`} value={f[k]} onChange={set(k)} autoComplete="off" aria-invalid={!!error} aria-describedby={error ? `pr-${k}-e` : undefined} {...more} />
        {error && <p id={`pr-${k}-e`} className="pd-error"><Ms>error</Ms>{error}</p>}
      </div>
    );
  };
  return (
    <dialog ref={ref} className="pd-dialog" aria-labelledby="pr-add" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <h2 id="pr-add">Add an event</h2>
        {field('title', 'What is it?', { placeholder: 'Extra mock interview', maxLength: 80, autoFocus: true })}
        <div className="pd-pair">{field('date', 'Date', { type: 'date', min: today })}{field('time', 'Time', { type: 'time' })}</div>
        <div className="pd-dialog-actions"><button type="button" className="btn btn-text" onClick={() => ref.current.close()}>Cancel</button><button className="btn btn-filled">Add event</button></div>
      </form>
    </dialog>
  );
}

function Tabs({ tabs, tab, setTab }) {
  const refs = useRef({});
  const onKey = e => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    const next = tabs[(tabs.findIndex(t => t[0] === tab) + step + tabs.length) % tabs.length][0];
    setTab(next); refs.current[next].focus();
  };
  return (
    <div className="pr-tabs" role="tablist" aria-label="Pod sections" onKeyDown={onKey}>
      {tabs.map(([k, name, n]) => (
        <button key={k} ref={el => { refs.current[k] = el; }} role="tab" id={`pr-tab-${k}`} aria-controls={`pr-panel-${k}`} aria-selected={tab === k} tabIndex={tab === k ? 0 : -1} onClick={() => setTab(k)}>{name}{n != null && ` (${n})`}</button>
      ))}
    </div>
  );
}

function Member({ m, same }) {
  return (
    <li className="pr-member">
      <Avatar m={m} />
      <h3>{m.name}</h3>
      {m.progress == null
        ? <A className="pr-link" to="/roadmaps/new">Build a roadmap</A>
        : (
          <div className="card-progress">
            <div className="bar" role="progressbar" aria-label={`Roadmap progress: ${m.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={m.progress}>
              {m.progress > 0 && <div className="bar-fill" style={{ width: `${m.progress}%` }} />}
            </div>
            <span className="percent" aria-hidden="true">{m.progress}%</span>
          </div>
        )}
      {m.on && <span className={`pr-on${same ? ' same' : ''}`}>{m.on}</span>}
    </li>
  );
}

// What the group is working toward, and the skills on the way there.
function Plan({ p, people }) {
  const steps = groupRoadmap(p, people);
  return (
    <section className="pr-card pr-plan" aria-labelledby="pr-plan">
      <h2 id="pr-plan">What {inPodText(p, people)} working toward</h2>
      <p className="pr-goal">{p.goal}</p>
      {p.does && <p className="pr-quiet">{p.does}</p>}
      <h3>Group roadmap</h3>
      <ol role="list">
        {steps.map(x => (
          <li key={x.name} className={x.state}>
            <span className="pr-dot"><Ms>{{ done: 'check', now: 'arrow_forward', next: 'circle' }[x.state]}</Ms></span>
            <div>
              <strong>{x.name}</strong>
              <p>{[x.here.length && `${x.here.length} working on it`, x.past && `${x.past} done`].filter(Boolean).join(', ') || 'Up next'}</p>
              {x.here.length > 0 && <div className="pr-here">{x.here.map(m => <Avatar key={m.initials} m={m} small />)}<span className="sr-only">{x.here.map(m => m.name).join(', ')}</span></div>}
            </div>
          </li>
        ))}
        <li className="goal"><span className="pr-dot"><Ms>flag</Ms></span><div><strong>{p.goal}</strong></div></li>
      </ol>
    </section>
  );
}
const inPodText = (p, people) => (people.length === 1 && p.own ? 'you’re' : people.some(m => m.you) ? 'we’re' : 'this pod is');

const when = t => new Date(t).toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' });
const Messages = ({ list }) => (
  <ul className="pr-messages" role="list">{list.map(x => (
    <li key={x.time}><Avatar m={{ you: true, initials: 'You' }} small /><div><p><strong>You</strong> <small>{when(x.time)}</small></p><p>{x.text}</p></div></li>
  ))}</ul>
);

function Chat({ name, list, onSend }) {
  const [text, setText] = useState('');
  return (
    <div className="pr-card">
      <h2>Chat</h2>
      <div className="pr-log" role="log" aria-label="Messages">{list.length ? <Messages list={list} /> : <p className="pr-quiet">No messages yet. Say hello to the group.</p>}</div>
      <form className="pr-send" onSubmit={e => { e.preventDefault(); if (text.trim()) { onSend(text.trim()); setText(''); } }}>
        <div className="pd-field"><input aria-label={`Message ${name}`} placeholder={`Message ${name}`} value={text} onChange={e => setText(e.target.value)} maxLength={500} autoComplete="off" /></div>
        <button className="btn btn-filled" disabled={!text.trim()}>Send</button>
      </form>
    </div>
  );
}

// Keyed by pod, so opening another pod starts clean.
export default function PodRoom() {
  const { id } = useParams();
  return findPod(id) ? <Room key={id} id={id} /> : <Navigate to="/launchpad/pods" replace />;
}

function Room({ id }) {
  const go = useNavigate();
  const [s, setS] = useState(loadPods);
  const [room, setRoom] = useState(() => loadRoom(id));
  const [tab, setTab] = useState('overview');
  const [dialog, setDialog] = useState(null); // invite, settings, edit, prompts, event
  const main = useRef(null);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, []);

  const p = findPod(id, s);
  const mine = inPod(p, s);
  const people = members(p, s);
  const { average } = podStats(p, s);
  const { on, count } = together(people);
  const week = pairs(people);
  const free = POD_SIZE - people.length;
  const close = () => setDialog(null);
  const keep = next => { setRoom(next); saveRoom(id, next); };
  const keepPods = next => { setS(next); savePods(next); };
  const join = () => { keepPods({ ...s, joined: [...s.joined, id] }); main.current.focus({ preventScroll: true }); };
  const leave = () => {
    savePods({ ...s, joined: s.joined.filter(x => x !== id), created: s.created.filter(c => c.id !== id) });
    go('/launchpad/pods', { state: { text: p.own ? `“${p.name}” deleted` : `You left “${p.name}”`, undo: s } });
  };
  const edit = f => {
    keepPods({ ...s, created: s.created.map(c => (c.id === id ? { ...c, ...f } : c)) });
    close();
    go(`/launchpad/pods/${id}`, { replace: true }); // so the breadcrumb picks up the new name
  };

  const title = people.length === 1 ? 'You’re the first one here'
    : count < 2 ? 'Everyone is on a different skill this week'
    : count === people.length ? `${mine ? 'All of you are' : 'Everyone is'} on ${on} this week`
    : `${count} ${mine ? 'of you' : 'members'} are on ${on} this week`;
  const tabs = [['overview', 'Overview'], ['events', 'Events', room.events.length], ['chat', 'Chat', room.messages.length]];
  const panel = k => ({ role: 'tabpanel', id: `pr-panel-${k}`, 'aria-labelledby': `pr-tab-${k}`, hidden: tab !== k });
  const events = room.events.toSorted((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  const group = (
    <section aria-labelledby="pr-group">
      <h2 id="pr-group">{title}</h2>
      <p className="pr-sub">{people.length === 1 ? 'Invite up to five students who are working toward the same goal.' : p.own ? p.goal : 'Skills matched this pod on roadmap position, not just role.'}</p>
      <ul className="pr-people" role="list">
        {people.map(m => <Member key={m.initials} m={m} same={count > 1 && m.on === on} />)}
        {mine && free > 0 && (
          <li><button className="pr-invite" onClick={() => setDialog('invite')}><span className="pr-avatar empty"><Ms>add</Ms></span><strong>Invite</strong><span>{free} {free === 1 ? 'spot' : 'spots'} left</span></button></li>
        )}
      </ul>
    </section>
  );

  return (
    <main id="main" ref={main} tabIndex={-1} className="pg-pods pg-pod">
      <div className="pr-wrap">
        <header className="pr-hero">
          <div className="pr-top">
            <div>
              <span className="chip-type"><img src={asset('shared/chip-pod-dark.svg')} width="12" height="12" alt="" />Pod</span>
              <h1>{p.name}</h1>
              <ul className="pr-details" role="list">
                <li><Ms>group</Ms>{people.length} of {POD_SIZE} members</li>
                <li>{p.role || 'Any role'}</li><li>{meets(p)}</li>
                <li className="streak"><Ms>mode_heat</Ms>{p.streak ? `${p.streak}-week streak` : 'Starts this week'}</li>
              </ul>
            </div>
            <img className="pr-shape" src={asset('shared/pod-hero.svg?6')} width="120" height="120" alt="" />
          </div>
          <div className="pr-actions">
            {!mine ? <button className="btn pr-start" onClick={join}><Ms>group_add</Ms>Join pod</button>
              : people.length > 1 ? <A className="btn pr-start"><Ms>videocam</Ms>Join meeting</A>
              : <button className="btn pr-start" onClick={() => setDialog('invite')}><Ms>person_add</Ms>Invite</button>}
            {average != null && (
              <>
                <div className="pr-bar" role="progressbar" aria-label="Average roadmap progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={average}><i style={{ width: `${average}%` }} /></div>
                <span className="pr-percent" aria-hidden="true">{average}% average</span>
              </>
            )}
          </div>
          {/* in the gap beside the panel's tab */}
          <ul className="pr-petals" role="list" aria-label="Members">
            {people.map(m => <li key={m.initials} title={m.name}><Avatar m={m} /><span className="sr-only">{m.name}</span></li>)}
            {Array.from({ length: free }, (_, i) => <li key={i} aria-hidden="true"><span className="pr-avatar empty" /></li>)}
          </ul>
        </header>

        {!mine ? <div className="pr-split first">{group}<Plan p={p} people={people} /></div> : (
          <>
            <div className="pr-tools">
              <Tabs tabs={tabs} tab={tab} setTab={setTab} />
              <div>
                <button className="btn btn-outlined" onClick={() => setDialog('invite')} disabled={!free}><Ms>person_add</Ms>Invite</button>
                <button className="btn btn-outlined" onClick={() => setDialog('settings')}><Ms>settings</Ms>Settings</button>
              </div>
            </div>

            <div {...panel('overview')}>
              <div className="pr-split first">{group}<Plan p={p} people={people} /></div>
              <div className={`pr-split${week.pairs.length ? '' : ' one'}`}>
                <section className="pr-card" aria-labelledby="pr-recent">
                  <div className="pr-head"><h2 id="pr-recent">Recent messages</h2><button className="btn btn-text" onClick={() => { setTab('chat'); document.getElementById('pr-tab-chat').focus(); }}>Open chat</button></div>
                  {room.messages.length ? <Messages list={room.messages.slice(-3)} /> : <p className="pr-quiet">No messages yet.</p>}
                </section>
                {week.pairs.length > 0 && (
                  <section className="pr-card" aria-labelledby="pr-pair">
                    <h2 id="pr-pair">This week’s pairing</h2>
                    <p className="pr-quiet">Rotates weekly, so you practice with everyone.</p>
                    <ul className="pr-pairs" role="list">
                      {week.pairs.map(([a, b]) => {
                        const [x, y] = b.you ? [b, a] : [a, b];
                        return <li key={x.initials}><span><Avatar m={x} small /><strong>{x.first}</strong></span><small>{x.you ? 'interview' : 'interviews'}</small><span><Avatar m={y} small /><strong>{y.first}</strong></span></li>;
                      })}
                      {week.observer && <li><span><Avatar m={week.observer} small /><strong>{week.observer.first}</strong></span><small>{week.observer.you ? 'observe' : 'observes'}</small></li>}
                    </ul>
                    <button className="btn btn-tonal" onClick={() => setDialog('prompts')}>Open prompt pack</button>
                  </section>
                )}
              </div>
              <section className="pr-strip" aria-labelledby="pr-stuck">
                <div>
                  <span className="chip-badge">Mentor</span>
                  <h2 id="pr-stuck">Stuck as a group?</h2>
                  <p>Bring in a verified mentor for a session with the whole pod.</p>
                </div>
                <A className="btn pr-raised" to={stuckLink(`Getting my pod, ${p.name}, unstuck`)}>Find a mentor</A>
              </section>
            </div>

            <div {...panel('events')}>
              <div className="pr-card">
                <div className="pr-head"><h2>Events</h2><button className="btn btn-tonal" onClick={() => setDialog('event')}><Ms>add</Ms>Add event</button></div>
                {events.length ? (
                  <ul className="pr-events" role="list">{events.map(e => (
                    <li key={e.id}><Ms>event</Ms><div><strong>{e.title}</strong><p>{new Date(`${e.date}T${e.time}`).toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</p></div>
                      <button className="btn btn-text" aria-label={`Remove ${e.title}`} onClick={() => keep({ ...room, events: room.events.filter(x => x.id !== e.id) })}>Remove</button></li>
                  ))}</ul>
                ) : <p className="pr-quiet">No extra events yet. Your weekly meeting is {meets(p)}.</p>}
              </div>
            </div>

            <div {...panel('chat')}><Chat name={p.name} list={room.messages} onSend={text => keep({ ...room, messages: [...room.messages, { text, time: Date.now() }] })} /></div>
          </>
        )}
      </div>

      {dialog === 'invite' && (
        <Dialog id="pr-d-invite" title={`Invite to ${p.name}`} onClose={close}>
          <p>Share this link with anyone who wants to join. {free} {free === 1 ? 'spot is' : 'spots are'} left.</p>
          <div className="pr-copy"><span>{window.location.href}</span><Copy text={window.location.href} label="Copy link" /></div>
        </Dialog>
      )}
      {dialog === 'prompts' && (
        <Dialog id="pr-d-prompts" title="Prompt pack" onClose={close}>
          <p>Take turns asking these. Leave a few minutes at the end for feedback.</p>
          <ol className="pr-prompts">{prompts(p).map(x => <li key={x}>{x}</li>)}</ol>
        </Dialog>
      )}
      {dialog === 'settings' && (
        <Dialog id="pr-d-settings" title="Settings" onClose={close}>
          <Switch on={room.remind} onClick={() => keep({ ...room, remind: !room.remind })}>Remind me before meetings</Switch>
          {p.own && <button type="button" className="btn btn-outlined" onClick={() => setDialog('edit')}>Edit pod details</button>}
          <button type="button" className="btn pr-leave" onClick={leave}>{p.own ? 'Delete pod' : 'Leave pod'}</button>
        </Dialog>
      )}
      {dialog === 'edit' && <CreateDialog initial={p} onCreate={edit} onClose={close} />}
      {dialog === 'event' && <EventDialog onAdd={e => { keep({ ...room, events: [...room.events, { ...e, id: Date.now() }] }); close(); }} onClose={close} />}
    </main>
  );
}
