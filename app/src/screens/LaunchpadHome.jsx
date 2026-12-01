// Launchpad home. The hub the rest of the product hangs off, and the right
// place to open a demo: it states the learner's goal, what is booked, and the
// three ways in (mentor, pod, the course they are stuck in).

import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Avatar, Breadcrumbs, Button, Card, Chip, FocusAreas, Icon, Panel, ProgressBar,
} from '../components/ui.jsx';
import HelpRequest from '../components/HelpRequest.jsx';
import PathDialog from '../components/PathDialog.jsx';
import { MENTORS } from '../data/mentors.js';
import { progressOf, useStore } from '../state/store.js';

function Tile({ to, icon, title, body, cta, tone = 'neutral', badge }) {
  return (
    <Card className="flex h-full flex-col gap-3 p-6">
      <div className="flex items-start gap-3">
        <span
          className={`grid h-12 w-12 flex-none place-items-center rounded-2xl ${
            tone === 'pod' ? 'bg-purple-container' : 'bg-[var(--color-primary-container)]'
          }`}
        >
          <Icon
            name={icon}
            size={24}
            className={tone === 'pod' ? 'text-purple' : 'text-[var(--color-on-primary-container)]'}
          />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="title-large">{title}</h3>
          {badge && <Chip tone={tone === 'pod' ? 'pod' : 'info'} className="mt-1">{badge}</Chip>}
        </div>
      </div>
      <p className="body-medium text-on-surface-variant">{body}</p>
      <div className="mt-auto pt-1">
        <Button as={Link} to={to} kind="tonal" trailingIcon="arrow_forward">
          {cta}
        </Button>
      </div>
    </Card>
  );
}

export default function LaunchpadHome() {
  const { roadmap, bookings, myPods, helpRequest } = useStore();
  const [goalOpen, setGoalOpen] = useState(false);
  const pct = progressOf(roadmap);
  const next = bookings[0];
  const myPod = myPods[0];
  const podOnSameModule = myPod ? myPod.members.filter(m => m.module === 'Module 4').length : 0;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5">
      <Breadcrumbs items={['Launchpad']} />

      <div className="flex flex-wrap items-end gap-4">
        <div>
          <h1 className="display-small text-on-surface">Launchpad</h1>
          <p className="body-large mt-1 text-on-surface-variant">
            Practice with peers, learn from verified mentors, and keep it tied to your roadmap.
          </p>
        </div>
      </div>

      <HelpRequest request={helpRequest} />

      {/* goal + progress */}
      <Card className="flex flex-col gap-4 p-6">
        <div className="flex flex-wrap items-start gap-4">
          <span className="grid h-14 w-14 flex-none place-items-center rounded-2xl bg-[var(--color-primary-container)]">
            <Icon name="flag" size={26} className="text-[var(--color-on-primary-container)]" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="body-small text-on-surface-variant">Your goal</p>
            <p className="headline-small">{roadmap.title}</p>
            <p className="body-small mt-0.5 text-on-surface-variant">
              {roadmap.isDemo ? 'Sample roadmap. ' : ''}
              {roadmap.roadmapName || 'Roadmap'} &middot; currently on {roadmap.currentModule}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-3">
              {/* fixed-width wrapper: the bar is w-full, and this column is
                  items-end, which would otherwise shrink it to zero */}
              <div className="w-36 flex-none">
                <ProgressBar value={pct} label="Roadmap progress" />
              </div>
              <span className="title-medium text-primary">{pct}%</span>
            </div>
            <Button kind="outlined" size="small" icon="edit" onClick={() => setGoalOpen(true)}>
              Change path
            </Button>
          </div>
        </div>
        <FocusAreas skills={roadmap.focusSkills} className="border-t border-surface-highest pt-4" />
      </Card>

      {/* next session */}
      {next ? (
        <Card className="flex flex-wrap items-center gap-5 p-5">
          <Avatar initials={next.mentorInitials} size={56} index={next.avatarIndex} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="title-large">
                {next.type} with {next.mentorName}
              </p>
              <Chip tone="positive">Booked</Chip>
            </div>
            <p className="body-medium text-on-surface-variant">
              {next.day} &middot; {next.time} &middot; Google Meet
            </p>
          </div>
          <Button as={Link} to={`/booked/${next.id}`} kind="outlined">
            View booking
          </Button>
        </Card>
      ) : (
        <Panel tone="info" className="flex flex-wrap items-center gap-3">
          <Icon name="event_upcoming" size={20} className="text-primary" />
          <span className="body-medium text-[#3c4043]">
            Nothing booked yet. A 30-minute session is the fastest way to find out what your
            roadmap is missing.
          </span>
          <Button as={Link} to="/mentors" size="small" className="ml-auto">
            Find a mentor
          </Button>
        </Panel>
      )}

      {/* the three ways in */}
      <div className="grid gap-5 md:grid-cols-3">
        <Tile
          to="/mentors"
          icon="person_search"
          title="Find a mentor"
          badge={`${MENTORS.filter(m => m.goals.includes(roadmap.goalId || 'pm')).length} match your goal`}
          body="Verified industry professionals who can see where you are on your roadmap. Book a mock interview, resume review, career advice or a portfolio review."
          cta="Browse mentors"
        />
        <Tile
          to="/pods"
          icon="group"
          title="Pods"
          tone="pod"
          badge={myPod ? `${podOnSameModule} on your module` : 'Not in a pod yet'}
          body="Five students on the same roadmap, matched by where you are in it. Weekly practice session, rotating interview pairing, shared resources."
          cta={myPod ? "Open pod" : "Find a pod"}
        />
        <Tile
          to="/course"
          icon="play_circle"
          title="Continue your course"
          badge={roadmap.currentModule}
          body="Pick up where you stopped. If you stall, mentors who finished this exact path are one click away with your context attached."
          cta="Resume course"
        />
      </div>

      <Panel className="flex flex-wrap items-center gap-3 border-dashed">
        <Icon name="support_agent" size={20} className="text-on-surface-variant" />
        <span className="body-small text-on-surface-variant">
          Mentoring on Skills yourself? Switch to the mentor view from the top bar to see your
          mentees and credentials.
        </span>
        <Button as={Link} to="/mentor" kind="text" size="small" className="ml-auto">
          Open mentor view
        </Button>
      </Panel>

      <PathDialog open={goalOpen} onClose={() => setGoalOpen(false)} />
    </div>
  );
}
