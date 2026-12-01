import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Avatar, Breadcrumbs, Button, Card, Chip, FocusAreas, Icon, Panel, Pill, ProgressBar, Stars,
  VerifiedBadge, EmptyState,
} from '../components/ui.jsx';
import HelpRequest from '../components/HelpRequest.jsx';
import PathDialog from '../components/PathDialog.jsx';
import MyAvailabilityDialog from '../components/MyAvailabilityDialog.jsx';
import { describeWindows, sharedMinutes } from '../lib/availability.js';
import { MENTORS, SESSION_TYPES, SORTS, sortMentors } from '../data/mentors.js';
import { useStore, progressOf } from '../state/store.js';

function RoadmapBanner({ roadmap, onChangeGoal }) {
  const pct = progressOf(roadmap);
  return (
    <Panel tone="info" className="flex flex-wrap items-center gap-4">
      <Icon name="rocket_launch" size={22} className="text-primary" />
      <div className="min-w-0 flex-1">
        <p className="body-medium text-on-surface">
          Matched to your goal: <strong className="font-medium">{roadmap.title}</strong>
        </p>
        <p className="body-small text-on-surface-variant">
          {roadmap.isDemo ? 'Sample roadmap. ' : ''}
          {pct}% complete &middot; currently on {roadmap.currentModule}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <div className="w-32 flex-none">
          <ProgressBar value={pct} label="Roadmap progress" />
        </div>
        <span className="label-large text-primary">{pct}%</span>
      </div>
      <Button kind="outlined" size="small" icon="edit" onClick={onChangeGoal}>
        Change goal
      </Button>
      <FocusAreas skills={roadmap.focusSkills} className="w-full border-t border-[#c5dafb] pt-3" />
    </Panel>
  );
}

function MentorCard({ mentor, goalId, learnerZone }) {
  const offGoal = !mentor.goals.includes(goalId);
  const overlap = mentor.overlap;
  return (
    <Card className="flex h-full flex-col gap-3 p-5">
      <div className="flex items-start gap-3.5">
        <Avatar initials={mentor.initials} size={52} index={mentor.avatarIndex} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 title-medium text-on-surface">
            {mentor.name} <VerifiedBadge />
          </p>
          <p className="body-small text-on-surface-variant">{mentor.role}</p>
          <p className="body-small text-on-surface-variant">
            {mentor.company} &middot; {mentor.years} yrs
          </p>
        </div>
      </div>

      <Stars value={mentor.rating} count={mentor.reviewCount} />

      <div className="flex flex-wrap gap-1.5">
        {mentor.topics.map(t => (
          <Chip key={t}>{t}</Chip>
        ))}
      </div>

      {offGoal ? (
        <Panel className="flex items-center gap-2 !px-3 !py-2">
          <Icon name="info" size={16} className="text-on-surface-variant" />
          <span className="label-medium text-on-surface-variant">Works outside your goal</span>
        </Panel>
      ) : (
        <Panel tone="positive" className="flex items-center gap-2 !px-3 !py-2">
          <Icon name="trending_up" size={16} className="text-green-dark" />
          <span className="label-medium text-green-dark">{mentor.roadmapSignal}</span>
        </Panel>
      )}

      <div className="flex items-center gap-1.5 body-small">
        <Icon
          name={overlap ? 'event_available' : 'event_busy'}
          size={16}
          className={overlap ? 'text-green-dark' : 'text-on-surface-variant'}
        />
        <span className={overlap ? 'text-green-dark' : 'text-on-surface-variant'}>
          {overlap
            ? `${Math.round(overlap / 60)}h a week you can both meet`
            : 'No overlap with your hours'}
        </span>
      </div>

      <div className="mt-auto flex items-center gap-3 pt-1">
        <span className="flex items-center gap-1.5 body-small text-on-surface-variant">
          <Icon name="public" size={16} />
          {mentor.tz}
        </span>
        <Button as={Link} to={`/mentors/${mentor.id}`} size="small" className="ml-auto">
          Book
        </Button>
      </div>
    </Card>
  );
}

export default function MentorDirectory() {
  const { roadmap, learnerAvailability, learnerZone, helpRequest } = useStore();
  const goalId = roadmap.goalId || 'pm';
  const [type, setType] = useState('Mock interview');
  const [sort, setSort] = useState('relevance');
  const [goalOnly, setGoalOnly] = useState(true);
  const [goalOpen, setGoalOpen] = useState(false);
  const [availOpen, setAvailOpen] = useState(false);
  const [matchOnly, setMatchOnly] = useState(false);

  const withOverlap = useMemo(
    () =>
      MENTORS.map(m => ({
        ...m,
        overlap: sharedMinutes(m.availability, m.tz, learnerAvailability, learnerZone),
      })),
    [learnerAvailability, learnerZone]
  );

  const list = useMemo(() => {
    let out = withOverlap.filter(m => m.sessionTypes.includes(type));
    if (goalOnly) out = out.filter(m => m.goals.includes(goalId));
    if (matchOnly) out = out.filter(m => (m.overlap ?? 0) > 0);
    return sortMentors(out, sort, goalId);
  }, [withOverlap, type, sort, goalOnly, matchOnly, goalId]);

  const sortLabel = SORTS.find(s => s.id === sort)?.label;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5">
      <Breadcrumbs items={['Launchpad', 'Mentors']} />

      <div>
        <h1 className="display-small text-on-surface">Find a mentor</h1>
        <p className="body-large mt-1 text-on-surface-variant">
          Verified industry professionals who can see where you are on your roadmap.
        </p>
      </div>

      <HelpRequest request={helpRequest} onMentors />

      <RoadmapBanner roadmap={roadmap} onChangeGoal={() => setGoalOpen(true)} />

      <div>
        <p className="mb-2 label-large text-on-surface-variant">Session type</p>
        <div className="flex flex-wrap gap-2">
          {SESSION_TYPES.map(t => (
            <Pill key={t} selected={type === t} onClick={() => setType(t)}>
              {t}
            </Pill>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <p className="mr-1 label-large text-on-surface-variant">Sort by</p>
        {SORTS.map(s => (
          <Pill key={s.id} selected={sort === s.id} onClick={() => setSort(s.id)}>
            {s.label}
          </Pill>
        ))}
        <span className="flex-1" />
        <Pill selected={goalOnly} onClick={() => setGoalOnly(v => !v)}>
          {roadmap.title} only
        </Pill>
        <Pill selected={matchOnly} onClick={() => setMatchOnly(v => !v)}>
          Fits my availability
        </Pill>
        <Button kind="text" size="small" icon="edit_calendar" onClick={() => setAvailOpen(true)}>
          My hours
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <p className="body-small text-on-surface-variant">
          <strong className="font-medium text-on-surface">{list.length} mentors</strong> for{' '}
          {type.toLowerCase()}
          {goalOnly ? ` matching ${roadmap.title}` : ' across all goals'}
        </p>
        <span className="flex-1" />
        <p className="body-small text-on-surface-variant">Sorted by {sortLabel?.toLowerCase()}</p>
      </div>

      {list.length ? (
        <div
          key={`${type}-${sort}-${goalOnly}-${goalId}`}
          className="lp-stagger grid gap-5 md:grid-cols-2 xl:grid-cols-3"
        >
          {list.map((m, i) => (
            <div key={m.id} style={{ '--i': Math.min(i, 8) }}>
              <MentorCard mentor={m} goalId={goalId} learnerZone={learnerZone} />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon="person_search" title="No mentors match those filters">
          {goalOnly
            ? `No ${roadmap.title} mentors offer ${type.toLowerCase()} right now. Turn off the goal filter to see mentors from other tracks.`
            : `Nobody is offering ${type.toLowerCase()} this week. Try another session type.`}
        </EmptyState>
      )}

      <PathDialog open={goalOpen} onClose={() => setGoalOpen(false)} />
      <MyAvailabilityDialog open={availOpen} onClose={() => setAvailOpen(false)} />
    </div>
  );
}
