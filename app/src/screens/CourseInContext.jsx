// The in-course prompt: the highest-leverage screen in the set.
// A learner stalls on a module and is offered mentors who finished this exact
// path, with their roadmap context already attached. This is the moment no
// forum or external chat can serve.

import { Link } from 'react-router-dom';
import {
  Avatar, Breadcrumbs, Button, Card, Chip, FocusAreas, Icon, Panel, ProgressBar, Stars, VerifiedBadge,
} from '../components/ui.jsx';
import { COURSE_MODULES, MENTORS } from '../data/mentors.js';
import { progressOf, useStore } from '../state/store.js';

function ModuleRow({ m }) {
  const mark =
    m.state === 'done' ? (
      <span className="grid h-6.5 w-6.5 flex-none place-items-center rounded-full bg-green">
        <Icon name="check" size={15} className="text-white" />
      </span>
    ) : m.state === 'current' ? (
      <span className="grid h-6.5 w-6.5 flex-none place-items-center rounded-full bg-primary">
        <Icon name="play_arrow" size={14} filled className="text-white" />
      </span>
    ) : (
      <span className="h-6.5 w-6.5 flex-none rounded-full border-2 border-outline-variant" />
    );

  return (
    <li
      className={`flex items-center gap-3 rounded-xl px-3.5 py-3 ${
        m.state === 'current' ? 'bg-[var(--color-primary-container)]/50' : ''
      }`}
    >
      {mark}
      <span
        className={`flex-1 ${m.state === 'current' ? 'title-small' : 'body-medium'} ${
          m.state === 'todo' ? 'text-on-surface-variant' : 'text-on-surface'
        }`}
      >
        {m.name}
      </span>
      <span className="body-small text-on-surface-variant">{m.dur}</span>
    </li>
  );
}

// Also used on the course page that comes from the roadmap flow.
export function Nudge({ roadmap, myPod, module = roadmap.currentModule }) {
  const pct = progressOf(roadmap);
  const suggested = (roadmap.fromFlow ? MENTORS.filter(m => m.goals.includes(roadmap.goalId)) : MENTORS).slice(0, 3);
  return (
    <>
          {/* the nudge */}
          <Card className="flex flex-col gap-4 border-2 border-[var(--color-primary-container)] p-6 lp-enter">
            <div className="flex items-start gap-3">
              <Icon name="rocket_launch" size={24} className="mt-0.5 text-primary" />
              <div className="min-w-0 flex-1">
                <h2 className="title-large">Stuck here? You are not the first.</h2>
                <p className="body-medium mt-0.5 text-on-surface-variant">
                  14 learners paused on this module. Mentors who can help have time
                  this week.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {suggested.map(m => (
                <Panel key={m.id} className="flex flex-col gap-2.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar initials={m.initials} size={40} index={m.avatarIndex} />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1 title-small">
                        {m.name} <VerifiedBadge size={14} />
                      </p>
                      <p className="body-small text-on-surface-variant">{m.role}</p>
                    </div>
                  </div>
                  <Stars value={m.rating} count={m.reviewCount} size={13} />
                  <span className="flex items-center gap-1.5 body-small text-on-surface-variant">
                    <Icon name="schedule" size={14} />
                    {m.nextSlot}
                  </span>
                  <Button as={Link} to={`/mentors/${m.id}`} kind="outlined" size="small" className="w-full">
                    Book 30 min
                  </Button>
                </Panel>
              ))}
            </div>

            <Panel tone="info" className="flex flex-wrap items-center gap-2">
              <Icon name="rocket_launch" size={16} className="text-primary" />
              <span className="body-small text-[#3c4043]">
                Your request will include:{' '}
                <strong className="font-medium">{module}</strong>, {roadmap.title}{' '}
                roadmap {pct}%, {(roadmap.badges || []).length} badges earned
              </span>
              <Link to="/mentors" className="ml-auto label-medium text-primary no-underline hover:underline">
                Edit
              </Link>
            </Panel>

            <div className="flex flex-wrap items-center gap-3">
              <Link to="/mentors" className="label-large text-primary no-underline hover:underline">
                See all mentors
              </Link>
              <span className="text-outline-variant">&middot;</span>
              <Link to="/pods" className="label-large text-primary no-underline hover:underline">
                Ask your pod instead
              </Link>
            </div>
          </Card>

          <Panel tone="pod" className="flex flex-wrap items-center gap-3">
            <Icon name="group" size={20} className="text-purple" />
            <span className="body-medium text-[#3c4043]">
              {myPod ? (
                <><strong className="font-medium">2 people in your pod</strong> are on this module this week</>
              ) : (
                <>Learn this with others. Join a pod on a similar path.</>
              )}
            </span>
            <Button as={Link} to="/pods" kind="outlined" size="small" className="ml-auto">
              {myPod ? 'Open pod' : 'Find a pod'}
            </Button>
          </Panel>
    </>
  );
}

export default function CourseInContext() {
  const { roadmap, myPods } = useStore();
  // From the goals flow, the modules are the learner's own skill gaps, so "Module 1"
  // here is the same Module 1 they started on the roadmap page.
  const modules = roadmap.fromFlow
    ? roadmap.gaps.filter(g => g.hours && (g.status !== 'Done' || g.touched)).map(g => ({
        name: g.skill,
        state: g.status === 'Done' ? 'done' : g.skill === roadmap.currentModule ? 'current' : 'todo',
        dur: `~${g.hours} hours`,
      }))
    : COURSE_MODULES;
  const doneCount = modules.filter(m => m.state === 'done').length;
  const myPod = myPods[0];
  const pct = progressOf(roadmap);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5">
      <Breadcrumbs items={roadmap.fromFlow ? [roadmap.roadmapName, roadmap.currentModule] : ['Catalog', 'Integrate Generative AI Into Your Data Workflow']} />

      <div className="flex flex-wrap items-start gap-5">
        <div className="flex min-w-0 flex-[999_1_540px] flex-col gap-5">
          {/* course header */}
          <Card className="flex flex-col gap-3 p-6">
            <div className="flex flex-wrap gap-2">
              <Chip>Course</Chip>
              <Chip>Skill badge</Chip>
              <Chip tone="pod">Featured</Chip>
            </div>
            <h1 className="headline-medium text-on-surface">{roadmap.currentCourse}</h1>
            <div className="flex flex-wrap items-center gap-2.5 body-small text-on-surface-variant">
              <span className="flex items-center gap-1.5">
                <Icon name="schedule" size={16} />{roadmap.fromFlow ? modules.find(m => m.state === 'current')?.dur : '3 hours'}
              </span>
              <span className="text-outline-variant">&middot;</span>
              <span>Intermediate</span>
              <span className="text-outline-variant">&middot;</span>
              <span>Part of {roadmap.title} roadmap</span>
            </div>
            <div className="flex items-center gap-3.5 pt-1">
              <ProgressBar value={modules.length ? (doneCount / modules.length) * 100 : 0} label="Course progress" />
              <span className="label-large whitespace-nowrap">{doneCount} of {modules.length} modules</span>
            </div>
          </Card>

          <Nudge roadmap={roadmap} myPod={myPod} />

          <Card className="flex flex-col gap-2 p-5">
            <h2 className="title-large mb-1">Modules</h2>
            <ul className="flex flex-col gap-1">
              {modules.map(m => (
                <ModuleRow key={m.name} m={m} />
              ))}
            </ul>
          </Card>
        </div>

        {/* side */}
        <div className="flex flex-[1_1_300px] flex-col gap-5">
          <Card className="flex flex-col gap-3 p-5">
            <h2 className="title-medium">Your progress</h2>
            <div className="flex items-end gap-3">
              <span className="display-small leading-none text-primary">{pct}%</span>
              <span className="pb-1 body-small text-on-surface-variant">{roadmap.title}</span>
            </div>
            <ProgressBar value={pct} label="Roadmap progress" />
            <p className="flex items-center gap-2 body-small text-[#3c4043]">
              <Icon name="workspace_premium" size={16} className="text-[#e37400]" />
              {(roadmap.badges || []).length} skill badges earned
            </p>
            <FocusAreas
              skills={roadmap.focusSkills}
              className="border-t border-surface-highest pt-3"
            />
            <Link to="/launchpad" className="label-medium text-primary no-underline hover:underline">
              Open Launchpad home
            </Link>
          </Card>

          {myPod && <Card className="flex flex-col gap-3 p-5">
            <h2 className="title-medium">Next up</h2>
            <div className="flex items-center gap-2.5">
              <Icon name="calendar_month" size={18} className="text-on-surface-variant" />
              <div className="min-w-0 flex-1">
                <p className="title-small">Pod practice session</p>
                <p className="body-small text-on-surface-variant">Thu 6:00 PM &middot; Meet</p>
              </div>
            </div>
          </Card>}
        </div>
      </div>
    </div>
  );
}
