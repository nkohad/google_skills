// Choosing, adding and building a path.
//
// Three modes in one dialog: switch between paths you already follow, add a
// preset tech career, or build your own by naming it and picking skills.
// Custom paths are the personalisation hook: the roadmap, the mentors treated
// as relevant and the focus areas all follow whatever path is active.

import { useMemo, useState } from 'react';
import Dialog from './Dialog.jsx';
import { Button, Chip, Icon, Panel } from './ui.jsx';
import { PATH_LIBRARY, SKILL_LIBRARY } from '../data/catalog.js';
import { MENTORS } from '../data/mentors.js';
import { addPath, createCustomPath, removePath, setActivePath, toast, useStore } from '../state/store.js';

const mentorsFor = id => MENTORS.filter(m => m.goals.includes(id)).length;

export default function PathDialog({ open, onClose, startTab = 'mine' }) {
  const { paths, activePathId, myPaths } = useStore();
  const [tab, setTab] = useState(startTab);
  const [title, setTitle] = useState('');
  const [picked, setPicked] = useState([]);
  const [filter, setFilter] = useState('');

  const available = useMemo(() => PATH_LIBRARY.filter(p => !myPaths.includes(p.id)), [myPaths]);
  const skills = useMemo(
    () => SKILL_LIBRARY.filter(s => s.toLowerCase().includes(filter.toLowerCase())),
    [filter]
  );

  const close = () => {
    setTab(startTab);
    setTitle('');
    setPicked([]);
    setFilter('');
    onClose();
  };

  const toggleSkill = s =>
    setPicked(v => (v.includes(s) ? v.filter(x => x !== s) : v.length < 10 ? [...v, s] : v));

  const TABS = [
    ['mine', 'My paths'],
    ['add', 'Add a path'],
    ['custom', 'Build your own'],
  ];

  return (
    <Dialog
      open={open}
      onClose={close}
      width="max-w-2xl"
      title="Your learning path"
      description="Launchpad follows your path: your roadmap, which mentors are relevant, and what your pod is matched on."
      footer={
        tab === 'custom' ? (
          <>
            <Button kind="outlined" onClick={close}>
              Cancel
            </Button>
            <Button
              disabled={!title.trim() || picked.length < 2}
              onClick={() => {
                const p = createCustomPath({ title: title.trim(), skills: picked });
                toast(`Created "${p.title}" with ${picked.length} skills.`);
                close();
              }}
            >
              {picked.length < 2 ? 'Pick at least 2 skills' : `Create path (${picked.length} skills)`}
            </Button>
          </>
        ) : (
          <Button onClick={close}>Done</Button>
        )
      }
    >
      <div className="flex gap-2" role="tablist">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            type="button"
            onClick={() => setTab(id)}
            className={`cursor-pointer rounded-full px-4 py-2 label-large transition-colors ${
              tab === id ? 'bg-primary text-on-primary' : 'bg-surface-c text-on-surface-variant'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ---------------- my paths ---------------- */}
      {tab === 'mine' && (
        <ul className="flex flex-col gap-2">
          {paths.map(p => {
            const active = p.id === activePathId;
            return (
              <li
                key={p.id}
                className={`flex items-center gap-3 rounded-2xl border px-4 py-3 ${
                  active ? 'border-primary bg-[var(--color-primary-container)]/45' : 'border-outline-variant'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActivePath(p.id);
                    toast(`Switched to ${p.title}.`);
                  }}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                >
                  <span
                    className={`grid h-10 w-10 flex-none place-items-center rounded-full ${
                      active ? 'bg-primary text-on-primary' : 'bg-surface-c text-on-surface-variant'
                    }`}
                  >
                    <Icon name={active ? 'check' : 'route'} size={20} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block title-medium">{p.title}</span>
                    <span className="block body-small text-on-surface-variant">
                      {p.skills.length} skills
                      {p.custom ? ' · your own path' : ` · ${mentorsFor(p.id)} mentors`}
                    </span>
                  </span>
                </button>
                {p.custom && <Chip tone="pod">Custom</Chip>}
                {paths.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Remove ${p.title}`}
                    onClick={() => {
                      removePath(p.id);
                      toast(`Removed ${p.title}.`);
                    }}
                    className="state-layer grid h-9 w-9 cursor-pointer place-items-center rounded-full text-on-surface-variant"
                  >
                    <Icon name="close" size={18} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {/* ---------------- add preset ---------------- */}
      {tab === 'add' && (
        <>
          {available.length ? (
            <ul className="grid gap-2 sm:grid-cols-2">
              {available.map(p => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => {
                      addPath(p.id);
                      toast(`Added ${p.title} and switched to it.`);
                      setTab('mine');
                    }}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-outline-variant px-4 py-3 text-left hover:bg-surface-low"
                  >
                    <span className="grid h-10 w-10 flex-none place-items-center rounded-full bg-surface-c">
                      <Icon name="add" size={20} className="text-on-surface-variant" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block title-small">{p.title}</span>
                      <span className="block body-small text-on-surface-variant">
                        {p.skills.length} skills · {mentorsFor(p.id)} mentors
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <Panel className="body-medium text-on-surface-variant">
              You have added every preset path. Build your own instead.
            </Panel>
          )}
        </>
      )}

      {/* ---------------- custom ---------------- */}
      {tab === 'custom' && (
        <>
          <div className="flex flex-col gap-2">
            <label htmlFor="path-name" className="title-small">
              Name your path
            </label>
            <input
              id="path-name"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. AI Product Manager"
              className="rounded-xl border border-outline-variant bg-surface px-3.5 py-3 body-medium outline-none focus-visible:border-primary"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <label htmlFor="skill-filter" className="title-small">
                Skills you want to improve
              </label>
              <Chip tone={picked.length ? 'info' : 'neutral'} className="ml-auto">
                {picked.length} of 10
              </Chip>
            </div>
            <input
              id="skill-filter"
              value={filter}
              onChange={e => setFilter(e.target.value)}
              placeholder="Search skills"
              className="rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 body-medium outline-none focus-visible:border-primary"
            />
            <div className="flex max-h-56 flex-wrap gap-2 overflow-y-auto rounded-xl border border-outline-variant p-3">
              {skills.map(s => {
                const sel = picked.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSkill(s)}
                    aria-pressed={sel}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 label-medium transition-colors ${
                      sel
                        ? 'bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]'
                        : 'bg-surface-high text-[#3c4043]'
                    }`}
                  >
                    {sel && <Icon name="check" size={14} />}
                    {s}
                  </button>
                );
              })}
              {!skills.length && (
                <p className="body-small text-on-surface-variant">No skills match that search.</p>
              )}
            </div>
          </div>

          <Panel tone="info" className="body-small text-[#3c4043]">
            Your path drives the rest of Launchpad: the roadmap you see, which mentors are marked
            relevant, and what pods you are matched into.
          </Panel>
        </>
      )}
    </Dialog>
  );
}
