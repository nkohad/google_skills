// A single pod: who is in it, what is scheduled, and the conversation.

import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Avatar, Breadcrumbs, Button, Card, Chip, EmptyState, Icon, Panel, Pill, ProgressBar, Toggle,
} from '../components/ui.jsx';
import Dialog from '../components/Dialog.jsx';
import { PATH_LIBRARY } from '../data/catalog.js';
import { PROMPT_PACK } from '../data/mentors.js';
import { calendarUrl } from '../lib/calendar.js';
import { DAY_NAMES, ZONES, hourLabel } from '../lib/availability.js';
import {
  getEvents, getMessages, leavePod, postMessage, proposeEvent, setPodSettings, toast, toggleGoing,
  useStore,
} from '../state/store.js';

const ME = 'Alex R. (you)';

function Member({ m }) {
  const sameModule = m.module === 'Module 4';
  return (
    <div className="flex w-26 flex-none flex-col items-center gap-1.5">
      <Avatar initials={m.initials} size={52} index={m.index} ring={m.you} />
      <p className="text-center title-small">{m.name}</p>
      <ProgressBar value={m.progress} className="w-18" height={6} label={`${m.name} progress`} />
      <span className="body-small text-on-surface-variant">{m.progress}%</span>
      <Chip tone={sameModule ? 'info' : 'neutral'} className="!px-2">
        {m.module}
      </Chip>
    </div>
  );
}

export default function PodSpace() {
  const { podId } = useParams();
  const store = useStore();
  const { allPods, myPodIds, podSettings, roadmap } = store;

  const pod = allPods.find(p => p.id === podId) || allPods.find(p => myPodIds.includes(p.id));

  const [tab, setTab] = useState('overview');
  const [msg, setMsg] = useState('');
  const [eventOpen, setEventOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [promptsOpen, setPromptsOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [evTitle, setEvTitle] = useState('');
  const [evDay, setEvDay] = useState('Thu');
  const [evHour, setEvHour] = useState(18);
  const [evZone, setEvZone] = useState('ET');
  const [evNote, setEvNote] = useState('');

  if (!pod) {
    return (
      <div className="mx-auto max-w-2xl py-20 text-center">
        <p className="headline-small">You are not in a pod yet.</p>
        <Button as={Link} to="/pods" className="mt-6">
          Browse pods
        </Button>
      </div>
    );
  }

  const messages = getMessages(pod.id, store);
  const events = getEvents(pod.id, store);
  const pathTitle = PATH_LIBRARY.find(p => p.id === pod.pathId)?.title || roadmap.title;
  const inviteLink = `https://skills.google/launchpad/pods/${pod.id}?invite=4KQ2X`;
  const onSameModule = pod.members.filter(m => m.module === 'Module 4').length;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      toast('Invite link copied.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast('Could not copy. Select the link and copy it manually.');
    }
  };

  const send = () => {
    const t = msg.trim();
    if (!t) return;
    postMessage(pod.id, t);
    setMsg('');
  };

  const TABS = [
    ['overview', 'Overview'],
    ['events', `Events (${events.length})`],
    ['chat', `Chat (${messages.length})`],
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5">
      <Breadcrumbs items={[{ label: 'Pods', to: '/pods' }, pod.name]} />

      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-0">
          <h1 className="display-small text-on-surface">{pod.name}</h1>
          <p className="body-large mt-1 text-on-surface-variant">
            {pathTitle} &middot; meets {pod.weeklySlot} {pod.zone}
          </p>
        </div>
        <div className="ml-auto flex flex-wrap gap-2.5">
          <Button kind="outlined" icon="person_add" onClick={() => setInviteOpen(true)}>
            Invite
          </Button>
          <Button kind="outlined" icon="settings" onClick={() => setSettingsOpen(true)}>
            Settings
          </Button>
        </div>
      </div>

      <div className="flex gap-2 border-b border-surface-highest">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            aria-pressed={tab === id}
            className={`cursor-pointer px-4 py-2.5 title-small transition-colors ${
              tab === id
                ? 'border-b-2 border-primary text-primary'
                : 'border-b-2 border-transparent text-on-surface-variant'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ---------------- overview ---------------- */}
      {tab === 'overview' && (
        <div className="flex flex-col gap-5">
          <Card className="flex flex-col gap-4 p-6">
            <div className="flex flex-wrap items-start gap-3.5">
              <Icon name="group" size={22} className="mt-0.5 text-primary" />
              <div className="min-w-0 flex-1">
                <h2 className="title-large">
                  {onSameModule > 1
                    ? `${onSameModule} of you are on Module 4 this week`
                    : 'Matched on where you are in the path'}
                </h2>
                <p className="body-medium mt-0.5 text-on-surface-variant">
                  Skills matched this pod on roadmap position, not just role.
                </p>
              </div>
              <Chip tone="positive" icon="local_fire_department">
                {pod.streakWeeks} week streak
              </Chip>
            </div>
            <div className="flex flex-wrap gap-3.5 pt-1">
              {pod.members.map(m => (
                <Member key={m.name} m={m} />
              ))}
              {pod.members.length < 5 && (
                <button
                  type="button"
                  onClick={() => setInviteOpen(true)}
                  className="flex w-26 flex-none cursor-pointer flex-col items-center gap-1.5"
                >
                  <span className="grid h-13 w-13 place-items-center rounded-full border-2 border-dashed border-outline-variant">
                    <Icon name="add" size={22} className="text-on-surface-variant" />
                  </span>
                  <span className="text-center body-small text-on-surface-variant">Invite</span>
                </button>
              )}
            </div>
          </Card>

          <div className="flex flex-wrap items-start gap-5">
            <div className="flex min-w-0 flex-[999_1_480px] flex-col gap-5">
              {events[0] && (
                <Card className="flex flex-wrap items-center gap-5 p-5">
                  <div className="grid h-17 w-17 flex-none place-items-center rounded-2xl bg-green text-white">
                    <span className="label-small">{events[0].day.toUpperCase()}</span>
                    <span className="headline-small leading-none">26</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="title-large">{events[0].title}</p>
                    <p className="body-medium text-on-surface-variant">
                      {events[0].time} {events[0].zone} &middot; Google Meet
                    </p>
                    {events[0].note && (
                      <p className="body-small mt-1 text-on-surface-variant">{events[0].note}</p>
                    )}
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <Button
                      as="a"
                      href="https://meet.google.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      icon="videocam"
                    >
                      Join Meet
                    </Button>
                    <span className="body-small text-on-surface-variant">
                      {events[0].going.length} of {pod.members.length} going
                    </span>
                  </div>
                </Card>
              )}

              <Card className="flex flex-col gap-3 p-6">
                <div className="flex items-center gap-2">
                  <h2 className="title-large">Recent messages</h2>
                  <Button kind="text" size="small" className="ml-auto" onClick={() => setTab('chat')}>
                    Open chat
                  </Button>
                </div>
                {messages.slice(-3).map(m => (
                  <div key={m.id} className="flex items-start gap-2.5">
                    <Avatar initials={m.initials} size={32} index={m.index} />
                    <div className="min-w-0 flex-1">
                      <p className="title-small">
                        {m.who} <span className="body-small text-on-surface-variant">{m.at}</span>
                      </p>
                      <p className="body-medium text-[#3c4043]">{m.text}</p>
                    </div>
                  </div>
                ))}
                {!messages.length && (
                  <p className="body-medium text-on-surface-variant">No messages yet.</p>
                )}
              </Card>
            </div>

            <div className="flex flex-[1_1_300px] flex-col gap-5">
              <Card className="flex flex-col gap-3 p-5">
                <h2 className="title-medium">This week&rsquo;s pairing</h2>
                <p className="body-small text-on-surface-variant">
                  Rotates weekly so nobody interviews the same person twice.
                </p>
                <Panel className="flex flex-col gap-2.5">
                  {pod.members.length > 1 ? (
                    <>
                      <div className="flex items-center gap-2">
                        <Avatar initials={pod.members[0].initials} size={32} index={pod.members[0].index} />
                        <span className="title-small">You</span>
                        <span className="body-small text-on-surface-variant">interview</span>
                        <Avatar initials={pod.members[1].initials} size={32} index={pod.members[1].index} />
                        <span className="title-small">{pod.members[1].name.split(' ')[0]}</span>
                      </div>
                      {pod.members.length > 3 && (
                        <div className="flex items-center gap-2">
                          <Avatar initials={pod.members[2].initials} size={32} index={pod.members[2].index} />
                          <span className="title-small">{pod.members[2].name.split(' ')[0]}</span>
                          <span className="body-small text-on-surface-variant">interview</span>
                          <Avatar initials={pod.members[3].initials} size={32} index={pod.members[3].index} />
                          <span className="title-small">{pod.members[3].name.split(' ')[0]}</span>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="body-small text-on-surface-variant">
                      Pairing starts once someone else joins.
                    </p>
                  )}
                </Panel>
                <Button kind="outlined" className="w-full" onClick={() => setPromptsOpen(true)}>
                  Open prompt pack
                </Button>
              </Card>

              <Card className="flex flex-col gap-2.5 p-5">
                <h2 className="title-medium">Stuck as a group?</h2>
                <p className="body-medium text-[#3c4043]">
                  Bring in a verified mentor for a session with the whole pod.
                </p>
                <Button as={Link} to="/mentors" kind="outlined" trailingIcon="arrow_forward">
                  Find a mentor
                </Button>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- events ---------------- */}
      {tab === 'events' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <h2 className="title-large">Pod events</h2>
            <Button className="ml-auto" icon="add" onClick={() => setEventOpen(true)}>
              Propose an event
            </Button>
          </div>
          {events.length ? (
            <div className="flex flex-col gap-3">
              {events.map(ev => {
                const going = ev.going.includes(ME);
                return (
                  <Card key={ev.id} className="flex flex-wrap items-center gap-4 p-5">
                    <div className="grid h-14 w-14 flex-none place-items-center rounded-2xl bg-[var(--color-primary-container)]">
                      <span className="label-small text-[var(--color-on-primary-container)]">
                        {ev.day.toUpperCase()}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="title-medium">{ev.title}</p>
                        {ev.proposed && <Chip tone="warn">Proposed</Chip>}
                      </div>
                      <p className="body-small text-on-surface-variant">
                        {ev.day} {ev.time} {ev.zone} &middot; {ev.going.length} going
                      </p>
                      {ev.note && <p className="body-small mt-1 text-on-surface-variant">{ev.note}</p>}
                    </div>
                    <Button
                      as="a"
                      kind="text"
                      size="small"
                      href={calendarUrl({
                        title: `${ev.title} (${pod.name})`,
                        isoDate: '2026-11-26',
                        time: ev.time,
                        details: ev.note || 'Pod session booked through Google Skills Launchpad.',
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      icon="calendar_add_on"
                    >
                      Calendar
                    </Button>
                    <Button
                      kind={going ? 'filled' : 'outlined'}
                      size="small"
                      icon={going ? 'check' : undefined}
                      onClick={() => toggleGoing(pod.id, ev.id)}
                    >
                      {going ? 'Going' : 'I can make it'}
                    </Button>
                  </Card>
                );
              })}
            </div>
          ) : (
            <EmptyState icon="event" title="No events yet">
              Propose a session and the rest of the pod can say whether they can make it.
            </EmptyState>
          )}
        </div>
      )}

      {/* ---------------- chat ---------------- */}
      {tab === 'chat' && (
        <Card className="flex max-h-[62vh] flex-col gap-4 p-6">
          <div className="flex min-h-40 flex-1 flex-col gap-4 overflow-y-auto">
            {messages.length ? (
              messages.map(m => (
                <div key={m.id} className={`flex items-start gap-2.5 ${m.mine ? 'flex-row-reverse' : ''}`}>
                  <Avatar initials={m.initials} size={36} index={m.index} />
                  <div className={`min-w-0 max-w-[75%] ${m.mine ? 'text-right' : ''}`}>
                    <p className="body-small text-on-surface-variant">
                      {m.who} &middot; {m.at}
                    </p>
                    <p
                      className={`mt-1 inline-block rounded-2xl px-3.5 py-2.5 body-medium ${
                        m.mine ? 'bg-primary text-on-primary' : 'bg-surface-c text-[#3c4043]'
                      }`}
                    >
                      {m.text}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="body-medium text-on-surface-variant">
                No messages yet. Say what you are stuck on.
              </p>
            )}
          </div>

          <div className="flex items-end gap-2 border-t border-surface-highest pt-4">
            <label htmlFor="pod-msg" className="sr-only">
              Message your pod
            </label>
            <textarea
              id="pod-msg"
              rows={2}
              value={msg}
              onChange={e => setMsg(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder="Message your pod. Enter to send, Shift and Enter for a new line."
              className="min-w-0 flex-1 resize-none rounded-xl border border-outline-variant px-3.5 py-2.5 body-medium outline-none focus-visible:border-primary"
            />
            <Button onClick={send} disabled={!msg.trim()} icon="send">
              Send
            </Button>
          </div>
        </Card>
      )}

      {/* ---------------- dialogs ---------------- */}
      <Dialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title={`Invite someone to ${pod.name}`}
        description="Pods work best at five. Anyone on this path can join with the link."
        footer={
          <>
            <Button kind="outlined" onClick={() => setInviteOpen(false)}>
              Done
            </Button>
            <Button onClick={copy} icon={copied ? 'check' : 'content_copy'}>
              {copied ? 'Copied' : 'Copy invite link'}
            </Button>
          </>
        }
      >
        <Panel className="break-all body-small text-on-surface-variant">{inviteLink}</Panel>
        <div>
          <p className="title-small mb-2">Suggested from your path</p>
          <ul className="flex flex-col gap-2">
            {[
              { n: 'Tomas L.', i: 'TL', idx: 5, why: 'Same path, Module 3' },
              { n: 'Ada N.', i: 'AN', idx: 6, why: 'Same path, Module 4' },
            ].map(s => (
              <li
                key={s.n}
                className="flex items-center gap-3 rounded-xl border border-outline-variant px-3 py-2"
              >
                <Avatar initials={s.i} size={36} index={s.idx} />
                <span className="min-w-0 flex-1">
                  <span className="block title-small">{s.n}</span>
                  <span className="block body-small text-on-surface-variant">{s.why}</span>
                </span>
                <Button size="small" kind="outlined" onClick={() => toast(`Invite sent to ${s.n}.`)}>
                  Invite
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </Dialog>

      <Dialog
        open={eventOpen}
        onClose={() => setEventOpen(false)}
        title="Propose an event"
        description="The rest of the pod can say whether they can make it."
        footer={
          <>
            <Button kind="outlined" onClick={() => setEventOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!evTitle.trim()}
              onClick={() => {
                proposeEvent(pod.id, {
                  title: evTitle.trim(),
                  day: evDay,
                  time: hourLabel(evHour),
                  zone: evZone,
                  note: evNote.trim(),
                });
                setEventOpen(false);
                setEvTitle('');
                setEvNote('');
                setTab('events');
                toast('Event proposed. Your pod can RSVP.');
              }}
            >
              Propose event
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-2">
          <label htmlFor="ev-title" className="title-small">
            What is it?
          </label>
          <input
            id="ev-title"
            value={evTitle}
            onChange={e => setEvTitle(e.target.value)}
            placeholder="e.g. Extra mock interview before Friday"
            className="rounded-xl border border-outline-variant px-3.5 py-3 body-medium outline-none focus-visible:border-primary"
          />
        </div>
        <div className="flex flex-col gap-2">
          <p className="title-small">Day</p>
          <div className="flex flex-wrap gap-2">
            {DAY_NAMES.map(d => (
              <Pill key={d} selected={evDay === d} onClick={() => setEvDay(d)}>
                {d}
              </Pill>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <p className="title-small">Time</p>
          <div className="flex flex-wrap items-center gap-2">
            {[10, 12, 17, 18, 19, 20].map(h => (
              <Pill key={h} selected={evHour === h} onClick={() => setEvHour(h)}>
                {hourLabel(h)}
              </Pill>
            ))}
            <select
              value={evZone}
              onChange={e => setEvZone(e.target.value)}
              aria-label="Timezone"
              className="rounded-xl border border-outline-variant bg-surface px-3 py-2 body-medium"
            >
              {ZONES.map(z => (
                <option key={z.id} value={z.id}>
                  {z.id}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="ev-note" className="title-small">
            Note (optional)
          </label>
          <textarea
            id="ev-note"
            rows={2}
            value={evNote}
            onChange={e => setEvNote(e.target.value)}
            placeholder="What should people prepare?"
            className="resize-none rounded-xl border border-outline-variant px-3.5 py-2.5 body-medium outline-none focus-visible:border-primary"
          />
        </div>
      </Dialog>

      <Dialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Pod settings"
        footer={
          <>
            <Button
              kind="danger"
              onClick={() => {
                leavePod(pod.id);
                setSettingsOpen(false);
                toast(`Left ${pod.name}.`);
              }}
            >
              Leave pod
            </Button>
            <Button onClick={() => setSettingsOpen(false)}>Done</Button>
          </>
        }
      >
        <Toggle
          id="pod-reminders"
          checked={podSettings.reminders}
          onChange={v => setPodSettings({ reminders: v })}
          label="Remind me before the weekly session"
        />
        <div>
          <p className="title-small mb-2">Who can see my progress</p>
          <div className="flex flex-wrap gap-2">
            {['Pod members only', 'Pod and my mentors', 'Nobody'].map(v => (
              <Pill
                key={v}
                selected={podSettings.visibility === v}
                onClick={() => setPodSettings({ visibility: v })}
              >
                {v}
              </Pill>
            ))}
          </div>
        </div>
      </Dialog>

      <Dialog
        open={promptsOpen}
        onClose={() => setPromptsOpen(false)}
        title="Prompt pack"
        description="Questions for this week's peer interviews. The interviewer picks one and does not show it to the candidate."
        width="max-w-2xl"
        footer={<Button onClick={() => setPromptsOpen(false)}>Close</Button>}
      >
        {Object.entries(PROMPT_PACK).map(([group, items]) => (
          <div key={group}>
            <p className="title-small mb-2">{group}</p>
            <ul className="flex flex-col gap-2">
              {items.map(q => (
                <li
                  key={q}
                  className="rounded-xl border border-outline-variant px-3.5 py-2.5 body-medium text-[#3c4043]"
                >
                  {q}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Dialog>
    </div>
  );
}
