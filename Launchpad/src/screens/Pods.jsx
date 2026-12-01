// Pods: the ones you are in, and the ones you could join.
// Joining, leaving and creating all work and persist.

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Avatar, Breadcrumbs, Button, Card, Chip, EmptyState, Icon, Panel, Pill, ProgressBar,
} from '../components/ui.jsx';
import Dialog from '../components/Dialog.jsx';
import { PATH_LIBRARY } from '../data/catalog.js';
import { DAY_NAMES, hourLabel, ZONES } from '../lib/availability.js';
import { createPod, joinPod, leavePod, toast, useStore } from '../state/store.js';

function Members({ members, max = 5 }) {
  return (
    <div className="flex -space-x-2">
      {members.slice(0, max).map(m => (
        <span key={m.name} className="ring-2 ring-white rounded-full">
          <Avatar initials={m.initials} size={32} index={m.index} />
        </span>
      ))}
      {members.length > max && (
        <span className="grid h-8 w-8 place-items-center rounded-full bg-surface-high label-small ring-2 ring-white">
          +{members.length - max}
        </span>
      )}
    </div>
  );
}

function PodCard({ pod, mine, pathTitle, onJoin, onLeave }) {
  const avg = Math.round(pod.members.reduce((n, m) => n + m.progress, 0) / (pod.members.length || 1));
  const full = pod.members.length >= 5;
  return (
    <Card className="flex h-full flex-col gap-3 p-5">
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 flex-none place-items-center rounded-2xl bg-purple-container">
          <Icon name="group" size={22} className="text-purple" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="title-medium">{pod.name}</p>
          <p className="body-small text-on-surface-variant">{pathTitle}</p>
        </div>
        {mine && <Chip tone="pod">Joined</Chip>}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Chip icon="schedule">
          {pod.weeklySlot} {pod.zone}
        </Chip>
        <Chip icon="local_fire_department">{pod.streakWeeks} wk streak</Chip>
      </div>

      <div className="flex items-center gap-3">
        <Members members={pod.members} />
        <span className="body-small text-on-surface-variant">
          {pod.members.length} of 5
        </span>
      </div>

      <div className="flex items-center gap-2">
        <ProgressBar value={avg} tone="green" label={`${pod.name} average progress`} />
        <span className="label-medium whitespace-nowrap">{avg}% avg</span>
      </div>

      <div className="mt-auto flex gap-2 pt-1">
        {mine ? (
          <>
            <Button as={Link} to={`/pods/${pod.id}`} size="small" className="flex-1">
              Open
            </Button>
            <Button kind="outlined" size="small" onClick={() => onLeave(pod)}>
              Leave
            </Button>
          </>
        ) : (
          <Button
            size="small"
            className="flex-1"
            disabled={full}
            onClick={() => onJoin(pod)}
          >
            {full ? 'Pod is full' : 'Join pod'}
          </Button>
        )}
      </div>
    </Card>
  );
}

export default function Pods() {
  const { myPodIds, allPods, myPods, roadmap, paths, learnerZone } = useStore();
  const [onlyMyPath, setOnlyMyPath] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(null);

  const [name, setName] = useState('');
  const [pathId, setPathId] = useState(roadmap.pathId || 'pm');
  const [day, setDay] = useState('Thu');
  const [hour, setHour] = useState(18);
  const [zone, setZone] = useState(learnerZone);

  const titleOf = id =>
    PATH_LIBRARY.find(p => p.id === id)?.title || paths.find(p => p.id === id)?.title || 'Custom path';

  const mine = myPods;
  const others = useMemo(() => {
    let list = allPods.filter(p => !myPodIds.includes(p.id));
    if (onlyMyPath) list = list.filter(p => p.pathId === roadmap.goalId || p.pathId === roadmap.pathId);
    return list;
  }, [allPods, myPodIds, onlyMyPath, roadmap.goalId, roadmap.pathId]);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5">
      <Breadcrumbs items={['Pods']} />

      <div className="flex flex-wrap items-end gap-4">
        <div>
          <h1 className="display-small text-on-surface">Pods</h1>
          <p className="body-large mt-1 text-on-surface-variant">
            Small groups on the same path, matched by where you are in it.
          </p>
        </div>
        <Button className="ml-auto" icon="add" onClick={() => setCreateOpen(true)}>
          Create a pod
        </Button>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="title-large">Your pods</h2>
        {mine.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {mine.map(p => (
              <PodCard
                key={p.id}
                pod={p}
                mine
                pathTitle={titleOf(p.pathId)}
                onLeave={setConfirmLeave}
              />
            ))}
          </div>
        ) : (
          <EmptyState icon="group_off" title="You are not in a pod yet">
            A pod is four or five people on your path who meet weekly. Join one below, or create
            your own and invite people.
          </EmptyState>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="title-large">Open pods</h2>
          <Pill selected={onlyMyPath} onClick={() => setOnlyMyPath(v => !v)} className="ml-auto">
            {roadmap.title} only
          </Pill>
        </div>
        {others.length ? (
          <div className="lp-stagger grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {others.map((p, i) => (
              <div key={p.id} style={{ '--i': Math.min(i, 8) }}>
                <PodCard
                  pod={p}
                  pathTitle={titleOf(p.pathId)}
                  onJoin={pod => {
                    joinPod(pod.id);
                    toast(`Joined ${pod.name}.`);
                  }}
                />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon="search_off" title="No open pods on this path">
            Turn off the path filter to see every open pod, or create one of your own.
          </EmptyState>
        )}
      </section>

      {/* ---------------- create ---------------- */}
      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create a pod"
        description="Pods work best at four or five people on the same path. You can invite people once it exists."
        footer={
          <>
            <Button kind="outlined" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!name.trim()}
              onClick={() => {
                const pod = createPod({
                  name: name.trim(),
                  pathId,
                  weeklySlot: `${day} ${hourLabel(hour)}`,
                  zone,
                });
                setCreateOpen(false);
                setName('');
                toast(`Created ${pod.name}.`);
              }}
            >
              Create pod
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-2">
          <label htmlFor="pod-name" className="title-small">
            Pod name
          </label>
          <input
            id="pod-name"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. PM Interview Crew"
            className="rounded-xl border border-outline-variant bg-surface px-3.5 py-3 body-medium outline-none focus-visible:border-primary"
          />
        </div>

        <div className="flex flex-col gap-2">
          <p className="title-small">Path</p>
          <div className="flex flex-wrap gap-2">
            {paths.map(p => (
              <Pill key={p.id} selected={pathId === p.id} onClick={() => setPathId(p.id)}>
                {p.title}
              </Pill>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <p className="title-small">Weekly session</p>
          <div className="flex flex-wrap gap-2">
            {DAY_NAMES.map(d => (
              <Pill key={d} selected={day === d} onClick={() => setDay(d)}>
                {d}
              </Pill>
            ))}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {[10, 12, 17, 18, 19, 20].map(h => (
              <Pill key={h} selected={hour === h} onClick={() => setHour(h)}>
                {hourLabel(h)}
              </Pill>
            ))}
            <select
              value={zone}
              onChange={e => setZone(e.target.value)}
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

        <Panel tone="pod" className="body-small text-[#3c4043]">
          Members on your path will see this pod in Open pods and can request to join.
        </Panel>
      </Dialog>

      {/* ---------------- leave ---------------- */}
      <Dialog
        open={!!confirmLeave}
        onClose={() => setConfirmLeave(null)}
        title={`Leave ${confirmLeave?.name || 'this pod'}?`}
        description="You will stop getting its weekly sessions and lose access to its messages."
        footer={
          <>
            <Button kind="outlined" onClick={() => setConfirmLeave(null)}>
              Stay
            </Button>
            <Button
              kind="danger"
              onClick={() => {
                leavePod(confirmLeave.id);
                toast(`Left ${confirmLeave.name}.`);
                setConfirmLeave(null);
              }}
            >
              Leave pod
            </Button>
          </>
        }
      />
    </div>
  );
}
