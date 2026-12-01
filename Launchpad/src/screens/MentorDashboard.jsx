// Mentor dashboard.
//
// Credentials and impact lead, because they are the mentor's reason to be here
// at all. Sessions and mentees follow. Bookings come from the same store the
// learner writes to, so a session booked in the Learner view is waiting here.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Avatar, Breadcrumbs, Button, Card, Chip, EmptyState, Icon, Panel, ProgressBar, Stars, Toggle,
} from '../components/ui.jsx';
import Dialog from '../components/Dialog.jsx';
import AvailabilityEditor from '../components/AvailabilityEditor.jsx';
import { MENTEES, MENTOR_BADGES } from '../data/mentors.js';
import { calendarUrl, nextDateFor } from '../lib/calendar.js';
import { totalHours } from '../lib/availability.js';
import {
  cancelBooking, progressOf, setMentorAvailability, setMentorPaused, setMentorZone, toast, useStore,
} from '../state/store.js';

function Credential({ b }) {
  return (
    <div
      className={`flex flex-col gap-2 rounded-2xl border p-4 ${
        b.earned ? 'border-[#fde293] bg-amber-container/40' : 'border-outline-variant bg-surface'
      }`}
    >
      <span
        className={`grid h-12 w-12 place-items-center rounded-2xl ${
          b.earned ? 'bg-amber-container' : 'bg-surface-c'
        }`}
      >
        <Icon
          name={b.earned ? 'workspace_premium' : 'lock'}
          size={26}
          filled={b.earned}
          className={b.earned ? 'text-[#e37400]' : 'text-outline'}
        />
      </span>
      <div>
        <p className="title-small">{b.name}</p>
        <p className="body-small text-on-surface-variant">{b.desc}</p>
      </div>
      {b.earned ? (
        <Chip tone="positive" className="w-fit">
          Earned
        </Chip>
      ) : (
        <div className="flex flex-col gap-1">
          <ProgressBar value={Math.round((b.current / b.total) * 100)} height={6} label={b.name} />
          <span className="body-small text-on-surface-variant">
            {b.current} of {b.total}
          </span>
        </div>
      )}
    </div>
  );
}

function Stat({ value, label, note, tone }) {
  return (
    <Card className="flex flex-col gap-1 p-5">
      <span className="body-small text-on-surface-variant">{label}</span>
      <span className={`display-small leading-none ${tone === 'green' ? 'text-green-dark' : ''}`}>
        {value}
      </span>
      {note && <span className="body-small text-on-surface-variant">{note}</span>}
    </Card>
  );
}

export default function MentorDashboard() {
  const {
    feedback, roadmap, bookings, mentor, mentorAvailability, mentorZone, mentorPaused,
  } = useStore();

  const [availOpen, setAvailOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [reviewsOpen, setReviewsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const alexPct = progressOf(roadmap);
  const mentees = MENTEES.map(m => (m.id === 'alex' ? { ...m, progress: alexPct } : m));
  const sessionsDone = 38 + feedback.length;
  const profileLink = `https://skills.google/launchpad/mentors/${mentor.id}`;
  const hours = totalHours(mentorAvailability);

  const copyProfile = async () => {
    try {
      await navigator.clipboard.writeText(profileLink);
      setCopied(true);
      toast('Mentor profile link copied.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast('Could not copy. Select the link and copy it manually.');
    }
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <Breadcrumbs items={['Mentor dashboard']} />

      <div className="flex flex-wrap items-center gap-4">
        <Avatar initials={mentor.initials} size={56} index={mentor.avatarIndex} />
        <div className="min-w-0">
          <h1 className="display-small text-on-surface">{mentor.name}</h1>
          <p className="body-large text-on-surface-variant">
            {mentor.role} &middot; mentoring on Google Skills
          </p>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2.5">
          <Chip tone={mentorPaused ? 'warn' : 'positive'} icon={mentorPaused ? 'pause' : 'check'}>
            {mentorPaused ? 'Paused' : 'Taking bookings'}
          </Chip>
          <Button kind="outlined" icon="edit_calendar" onClick={() => setAvailOpen(true)}>
            My hours
          </Button>
          <Button icon="share" onClick={() => setShareOpen(true)}>
            Share profile
          </Button>
        </div>
      </div>

      {/* ---------- impact first ---------- */}
      <section className="flex flex-col gap-3">
        <h2 className="title-large">Your impact</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat value={12} label="Learners who advanced a level" note="Within 2 weeks of meeting you" tone="green" />
          <Stat value={sessionsDone} label="Sessions this quarter" note="Up from 29 last quarter" />
          <Stat value={24} label="Learners met" note="6 of them more than once" />
          <Stat value={mentor.rating} label="Average rating" note={`${mentor.reviewCount} reviews`} />
        </div>
        <Panel tone="positive" className="flex flex-wrap items-center gap-3">
          <Icon name="trending_up" size={20} className="text-green-dark" />
          <span className="body-medium text-[#3c4043]">
            Measured from Skills roadmap data, not self-reported. This is the number no other
            mentoring platform can produce.
          </span>
          <Button kind="text" size="small" className="ml-auto" onClick={() => setReviewsOpen(true)}>
            Read your reviews
          </Button>
        </Panel>
      </section>

      {/* ---------- credentials ---------- */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="title-large">Your credentials</h2>
          <span className="body-small text-on-surface-variant">
            Earned on Google Skills. Verifiable, and shareable to your profile.
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {MENTOR_BADGES.map(b => (
            <Credential key={b.name} b={b} />
          ))}
        </div>
      </section>

      {/* ---------- sessions ---------- */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="title-large">Upcoming sessions</h2>
          {bookings.length > 0 && <Chip tone="info">{bookings.length} booked</Chip>}
          <span className="ml-auto body-small text-on-surface-variant">
            Booked by learners in the Learner view
          </span>
        </div>

        {bookings.length ? (
          <div className="flex flex-col gap-3">
            {bookings.map(b => (
              <Card key={b.id} className="flex flex-wrap items-center gap-5 p-5">
                <div className="grid h-16 w-16 flex-none place-items-center rounded-2xl bg-primary text-on-primary">
                  <span className="label-small">{(b.day || 'Thu').toUpperCase()}</span>
                  <span className="title-large leading-none">{(b.time || '').split(':')[0]}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="title-large">{b.type} with Alex R.</p>
                    {b.shareContext ? (
                      <Chip tone="positive" icon="visibility">
                        Roadmap shared
                      </Chip>
                    ) : (
                      <Chip tone="warn" icon="visibility_off">
                        No context shared
                      </Chip>
                    )}
                  </div>
                  <p className="body-medium text-on-surface-variant">
                    {b.day} {b.time} {b.learnerZone} &middot; meet.google.com/{b.meetCode}
                  </p>
                  {b.shareContext && (
                    <p className="mt-1 flex items-center gap-2 body-small text-[#3c4043]">
                      <Icon name="rocket_launch" size={15} className="text-primary" />
                      {b.roadmapTitle} {b.roadmapPct}%, stuck on{' '}
                      <strong className="font-medium">{b.module}</strong>
                    </p>
                  )}
                  {b.focus && (
                    <p className="mt-1 body-small italic text-on-surface-variant">
                      &ldquo;{b.focus}&rdquo;
                    </p>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <Button
                    as="a"
                    href={`https://meet.google.com/${b.meetCode}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    icon="videocam"
                  >
                    Join Meet
                  </Button>
                  <Button as={Link} to="/mentor/session/alex" kind="outlined">
                    Open prep
                  </Button>
                  <Button
                    as="a"
                    kind="text"
                    size="small"
                    href={calendarUrl({
                      title: `${b.type} with Alex R. (Google Skills)`,
                      isoDate: nextDateFor(b.day),
                      time: b.time,
                      meetCode: b.meetCode,
                      details: b.focus ? `Focus: ${b.focus}` : 'Mentoring session.',
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    icon="calendar_add_on"
                  >
                    Calendar
                  </Button>
                  <Button
                    kind="text"
                    size="small"
                    onClick={() => {
                      cancelBooking(b.id);
                      toast('Session declined. The learner is notified.');
                    }}
                  >
                    Decline
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState icon="event_upcoming" title="No sessions booked yet">
            Switch to the Learner view in the top bar and book a session. It will appear here,
            because both views read the same data.
          </EmptyState>
        )}
      </section>

      {/* ---------- mentees ---------- */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="title-large">Your mentees</h2>
          <Chip>{mentees.length} active</Chip>
          <span className="ml-auto body-small text-on-surface-variant">
            Progress shown with learner consent
          </span>
        </div>
        <Card className="p-2">
          <ul className="flex flex-col">
            {mentees.map(m => {
              const tone = m.deltaKind === 'warn' ? 'warn' : m.deltaKind === 'good' ? 'positive' : 'neutral';
              return (
                <li
                  key={m.id}
                  className="flex flex-wrap items-center gap-3.5 border-b border-surface-highest px-3 py-3.5 last:border-0"
                >
                  <Avatar initials={m.initials} size={44} index={m.index} />
                  <div className="w-44 flex-none">
                    <p className="title-small">{m.name}</p>
                    <p className="body-small text-on-surface-variant">{m.goal}</p>
                  </div>
                  <div className="min-w-40 flex-1">
                    <div className="flex items-center gap-2.5">
                      <ProgressBar value={m.progress} className="max-w-32" label={`${m.name} roadmap`} />
                      <span className="label-medium">{m.progress}%</span>
                    </div>
                    <p className="mt-1 body-small text-on-surface-variant">Focus: {m.focus}</p>
                  </div>
                  <Chip tone={tone}>{m.delta}</Chip>
                  <Button as={Link} to={`/mentor/session/${m.id}`} kind="outlined" size="small">
                    Open
                  </Button>
                </li>
              );
            })}
          </ul>
        </Card>
      </section>

      {/* ---------- dialogs ---------- */}
      <Dialog
        open={availOpen}
        onClose={() => setAvailOpen(false)}
        width="max-w-3xl"
        title="Your mentoring hours"
        description="Learners see these converted into their own timezone, and can filter for mentors whose hours overlap theirs."
        footer={
          <Button
            onClick={() => {
              setAvailOpen(false);
              toast(`${hours} hours a week, ${hours * 2} bookable slots.`);
            }}
          >
            Save hours
          </Button>
        }
      >
        <AvailabilityEditor
          windows={mentorAvailability}
          zoneId={mentorZone}
          onChange={setMentorAvailability}
          onZoneChange={setMentorZone}
        />
        <div className="border-t border-surface-highest pt-4">
          <Toggle
            id="pause-mentoring"
            checked={mentorPaused}
            onChange={v => {
              setMentorPaused(v);
              toast(v ? 'Mentoring paused. No new bookings.' : 'Mentoring resumed.');
            }}
            label="Pause mentoring without losing my credentials"
          />
        </div>
      </Dialog>

      <Dialog
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title="Share your mentor profile"
        description="Your verified credentials and session history, in one public link."
        footer={
          <>
            <Button kind="outlined" onClick={() => setShareOpen(false)}>
              Done
            </Button>
            <Button onClick={copyProfile} icon={copied ? 'check' : 'content_copy'}>
              {copied ? 'Copied' : 'Copy link'}
            </Button>
          </>
        }
      >
        <Panel className="break-all body-small text-on-surface-variant">{profileLink}</Panel>
        <div className="flex flex-wrap gap-2">
          {MENTOR_BADGES.filter(b => b.earned).map(b => (
            <Chip key={b.name} tone="warn" icon="workspace_premium">
              {b.name}
            </Chip>
          ))}
        </div>
        <Button
          as="a"
          href="https://www.linkedin.com/in/me/edit/forms/certification/new/"
          target="_blank"
          rel="noopener noreferrer"
          kind="outlined"
          icon="open_in_new"
        >
          Add to LinkedIn
        </Button>
        <p className="body-small text-on-surface-variant">
          Only earned credentials appear on a shared profile. In-progress ones stay private.
        </p>
      </Dialog>

      <Dialog
        open={reviewsOpen}
        onClose={() => setReviewsOpen(false)}
        width="max-w-2xl"
        title="Reviews learners left you"
        description={`${mentor.rating} average across ${mentor.reviewCount} reviews.`}
        footer={<Button onClick={() => setReviewsOpen(false)}>Close</Button>}
      >
        <ul className="flex flex-col gap-3">
          {mentor.reviews.map(r => (
            <li key={r.name} className="rounded-2xl border border-outline-variant p-4">
              <div className="flex items-center gap-2.5">
                <Avatar initials={r.initials} size={36} index={r.index} />
                <div className="min-w-0 flex-1">
                  <p className="title-small">{r.name}</p>
                  <p className="body-small text-on-surface-variant">{r.who}</p>
                </div>
                <div className="flex flex-col items-end">
                  <Stars value={r.stars} showValue={false} size={14} />
                  <span className="body-small text-on-surface-variant">{r.date}</span>
                </div>
              </div>
              <p className="mt-2 body-medium text-[#3c4043]">{r.text}</p>
            </li>
          ))}
        </ul>
      </Dialog>
    </div>
  );
}
