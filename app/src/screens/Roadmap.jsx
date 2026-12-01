// One roadmap: how close you are to a role, the skills behind that, and what to take.
// Five versions to compare (?version=a to e). Delete four once one is picked.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { ActivityCard, CardGrid } from '../components/ActivityCard.jsx';
import { A, Ms, asset } from '../components/skills.jsx';
import { HIGH_DEMAND, READY, ROADMAPS, offerings, report, tagOf } from '../data/roadmaps.js';
import { statOf } from '../data/skillStats.js';

const jump = id => requestAnimationFrame(() => {
  const el = document.getElementById(id);
  el?.scrollIntoView({ block: 'start' });
  el?.focus({ preventScroll: true });
});

// The live path page's header: details, then the button and one bar in a row.
function Hero({ r, rep, onNext }) {
  const next = rep.build[0], activities = offerings(r).length;
  return (
    <header className="rm-hero">
      <div className="rm-top">
        <div className="rm-title">
          <span className="chip-type"><img src={asset('shared/chip-roadmap-dark.svg')} width="12" height="12" alt="" />Roadmap</span>
          <h1>{r.title}</h1>
          <ul className="rm-details" role="list">
            <li>{r.managed}</li><li>{activities} {activities === 1 ? 'activity' : 'activities'}</li><li>{r.updated}</li>
            {r.hours > 0 && <li>{r.hours} {r.hours === 1 ? 'hour' : 'hours'} a week</li>}
            {r.company && <li>Target: {r.company}</li>}
          </ul>
        </div>
        <img className="rm-shape" src={asset('shared/roadmap-hero.svg')} width="120" height="120" alt="" />
      </div>
      <div className="rm-actions">
        {next && <button className="btn rm-start" onClick={() => onNext(next.id)}><Ms>arrow_forward</Ms>{rep.percent > 0 ? 'Continue' : 'Start'}</button>}
        <div className="rm-bar" role="progressbar" aria-label="Roadmap progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={rep.percent}>
          {rep.percent > 0 && <i style={{ width: `${rep.percent}%` }} />}
        </div>
        <span className="rm-percent" aria-hidden="true">{rep.percent}%</span>
      </div>
    </header>
  );
}

/* ---------- pieces ---------- */

export const TAGS = { high: ['trending_up', 'High demand'], standout: ['star', 'Helps you stand out'] };

const Tag = ({ tag, mini }) => (
  <span className={`rm-tag ${tag}${mini ? ' mini' : ''}`} title={mini ? TAGS[tag][1] : undefined}>
    <Ms className="filled">{TAGS[tag][0]}</Ms><span className={mini ? 'sr-only' : undefined}>{TAGS[tag][1]}</span>
  </span>
);

// The number is the skill's place in the order to build them. A skill you have gets a check.
function SkillRow({ s, r, rep, on, onPick, disabled }) {
  const have = s.level >= READY;
  const n = rep.build.indexOf(s) + 1;
  const tag = tagOf(r, s);
  const Row = onPick ? 'button' : 'div';
  return (
    <Row className="rm-row" aria-current={on ? 'true' : undefined} onClick={onPick} disabled={disabled}>
      {have ? <Ms className="filled rm-check">check_circle</Ms> : <span className="rm-num"><span className="sr-only">Priority </span>{n}</span>}
      <span className="rm-name">{s.name}{have && <span className="sr-only">, you have this</span>}{tag && <>{' '}<Tag tag={tag} mini /></>}</span>
      <span className="rm-level card-progress">
        <span className="bar" aria-hidden="true">{s.level > 0 && <span className="bar-fill" style={{ display: 'block', width: `${s.level}%` }} />}</span>
        <span className="percent"><span className="sr-only">Your level: </span>{s.level}%</span>
      </span>
    </Row>
  );
}

// only: the cards to show, when filters leave out some
function Skill({ s, r, rep, only }) {
  const cards = only ?? [...(s.learn || []), ...(s.prove || [])];
  const have = s.level >= READY;
  const stat = statOf(r, s);
  const tag = tagOf(r, s);
  return (
    <section className="rm-skill" id={`skill-${s.id}`} tabIndex={-1} aria-labelledby={`skill-${s.id}-h`}>
      <div className="rm-skill-head">
        <h3 id={`skill-${s.id}-h`}>{s.name}</h3>
        {!have && <span className="rm-points">+{rep.gain(s)} points</span>}
        {tag && <Tag tag={tag} />}
      </div>
      {stat
        ? <><p className="rm-metric"><b>{stat.value}</b> {stat.label}</p><p className="rm-fact">{stat.sentence}</p></>
        : s.why && <p>{s.why}</p>}
      {have && <p className="rm-note"><Ms className="filled">check_circle</Ms>You already have this skill.</p>}
      {!have && !cards.length && <p className="rm-note"><Ms>info</Ms>We haven’t matched this skill to a Google Skills course yet.</p>}
      {!have && cards.length > 0 && <CardGrid rowHeight={321} gap={16}>{cards.map(c => <ActivityCard key={c.title} {...c} />)}</CardGrid>}
    </section>
  );
}

const SHOW = [['all', 'All'], ['build', 'To build'], ['have', 'You have']];

const Source = ({ r }) => r.mine ? <p className="rm-source">Based on your answers. We match words; we don’t test you. <A to={`/roadmaps/new?edit=${r.id}`}>Edit answers</A>. Skill statistics, high demand and stand out tags are example data.</p> : <p className="rm-source">Job postings: <a href={r.source.href} target="_blank" rel="noreferrer">{r.source.label}</a>. High demand: at least {HIGH_DEMAND}% of postings ask for it. Growth figures, the sentence beside each number, stand out tags, your levels and progress are example data.</p>;

function Whole({ r, only = r.whole, as: H = 'h2' }) {
  if (!only.length) return null;
  return (
    <section className="rm-whole" id="skill-whole" tabIndex={-1}>
      <H>Or take the whole role at once</H>
      <p>Paths and certificates cover many of these skills together. They fit best when most of the role is new to you.</p>
      <CardGrid rowHeight={321} gap={16}>{only.map(c => <ActivityCard key={c.title} {...c} />)}</CardGrid>
    </section>
  );
}

// The report: both groups of skills, side by side. A row opens that skill's courses.
function Coverage({ r, rep, onPick }) {
  return (
    <div className="rm-cols">
      {[['Skills to build', rep.build], ['Skills you have', rep.have]].map(([title, list]) => (
        <div key={title}>
          <h3>{title}</h3>
          <ul className="rm-list" role="list">{list.map(s => <li key={s.id}><SkillRow s={s} r={r} rep={rep} onPick={s.level < READY ? () => onPick(s.id) : undefined} /></li>)}</ul>
        </div>
      ))}
    </div>
  );
}

function TabBar({ tabs, tab, setTab }) {
  const refs = useRef({});
  const onKey = e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const next = tabs.find(([k]) => k !== tab)[0];
    setTab(next); refs.current[next]?.focus();
  };
  return (
    <div className="rm-tabs" role="tablist" aria-label="Roadmap sections" onKeyDown={onKey}>
      {tabs.map(([k, label]) => (
        <button key={k} ref={el => { refs.current[k] = el; }} role="tab" id={`tab-${k}`} aria-controls={`panel-${k}`} aria-selected={tab === k} tabIndex={tab === k ? 0 : -1} onClick={() => setTab(k)}>{label}</button>
      ))}
    </div>
  );
}

// Both panels stay mounted, so a tab keeps its filters when you come back.
const Panel = ({ id, label, on, children }) => <div role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} hidden={!on}><h2 className="sr-only">{label}</h2>{children}</div>;

function Skills({ r, rep, id, setId, show, setShow }) {
  const lists = { build: rep.build, have: rep.have, all: [...rep.build, ...rep.have] };
  const list = lists[show];
  const skill = list.find(s => s.id === id) ?? list[0];
  const pick = next => { setId(next); if (window.matchMedia('(max-width: 965px)').matches) jump(`skill-${next}`); };
  return (
    <>
      <div className="rm-chips" role="group" aria-label="Show skills">
        {SHOW.map(([k, label]) => (
          <button key={k} className={`filter-chip plain${show === k ? ' selected' : ''}`} aria-pressed={show === k} onClick={() => setShow(k)}>
            {show === k && <Ms className="check">check</Ms>}{label} ({lists[k].length})
          </button>
        ))}
      </div>
      <div className="rm-split">
        <ul className="rm-list" role="list">{list.map(s => <li key={s.id}><SkillRow s={s} r={r} rep={rep} on={s === skill} onPick={() => pick(s.id)} /></li>)}</ul>
        {skill && <Skill key={skill.id} s={skill} r={r} rep={rep} />}
      </div>
      <Source r={r} />
    </>
  );
}

/* ---------- everything to take, like the catalog ---------- */

const PER_PAGE = 9;

// What the catalog filters by, plus skill and progress.
const filtersFor = r => [
  { id: 'skill', label: 'Skill', of: c => c.skill, options: r.skills.filter(s => s.level < READY && s.learn?.length).map(s => ({ id: s.id, label: s.name })) },
  { id: 'progress', label: 'Progress', of: c => (c.progress != null ? 'started' : 'new'), options: [{ id: 'started', label: 'In progress' }, { id: 'new', label: 'Not started' }] },
  { id: 'credential', label: 'Credential', of: c => c.credential, options: [{ id: 'badge', label: 'Skill badge' }, { id: 'certificate', label: 'Certificate' }] },
  { id: 'format', label: 'Format', of: c => c.type, options: [{ id: 'course', label: 'Course' }, { id: 'learning_path', label: 'Learning path' }] },
  { id: 'level', label: 'Level', of: c => c.difficulty, options: [{ id: 'introductory', label: 'Introductory' }, { id: 'intermediate', label: 'Intermediate' }] },
];

function Filter({ f, chosen, open, setOpen, toggle }) {
  const names = f.options.filter(o => chosen.includes(o.id)).map(o => o.label);
  const label = names.length === 1 ? names[0] : names.length ? `${f.label} (${names.length})` : f.label;
  const on = open === f.id;
  return (
    <div className="menu-anchor">
      <button id={`filter-${f.id}`} className={`filter-chip${names.length ? ' selected' : ''}`} aria-expanded={on} onClick={e => { e.stopPropagation(); setOpen(on ? null : f.id); }}>
        {names.length > 0 && <Ms className="check">check</Ms>}{label}<Ms>arrow_drop_down</Ms>
      </button>
      <div className={`menu filter-menu${on ? ' open' : ''}`} role="group" aria-label={f.label} inert={!on} onClick={e => e.stopPropagation()}>
        {f.options.map(o => <label key={o.id}><input type="checkbox" checked={chosen.includes(o.id)} onChange={() => toggle(f.id, o.id)} />{o.label}</label>)}
      </div>
    </div>
  );
}

function useOpenMenu() {
  const [open, setOpen] = useState(null);
  useEffect(() => {
    const close = () => setOpen(null);
    const onKey = e => {
      if (e.key !== 'Escape' || !open) return;
      document.getElementById(`filter-${open}`)?.focus();
      close();
    };
    document.addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('click', close); document.removeEventListener('keydown', onKey); };
  }, [open]);
  return [open, setOpen];
}

function Catalog({ r }) {
  const [picked, setPicked] = useState({});
  const [open, setOpen] = useOpenMenu();
  const [page, setPage] = useState(0);
  const all = offerings(r);
  const filters = filtersFor(r);
  const toggle = (f, o) => {
    setPage(0);
    setPicked(p => { const now = p[f] ?? []; return { ...p, [f]: now.includes(o) ? now.filter(x => x !== o) : [...now, o] }; });
  };
  const found = all.filter(c => filters.every(f => !picked[f.id]?.length || picked[f.id].includes(f.of(c))));
  const from = page * PER_PAGE, shown = found.slice(from, from + PER_PAGE);
  const go = n => { setPage(n); jump('rm-results'); };
  return (
    <>
      <div className="rm-chips">
        {filters.map(f => <Filter key={f.id} f={f} chosen={picked[f.id] ?? []} open={open} setOpen={setOpen} toggle={toggle} />)}
        {Object.values(picked).some(p => p.length) && <button className="clear-filters" onClick={() => { setPicked({}); setPage(0); }}>Clear all</button>}
      </div>
      <p className="rm-count" id="rm-results" tabIndex={-1} aria-live="polite">{found.length} {found.length === 1 ? 'result' : 'results'}</p>
      {found.length
        ? <CardGrid rowHeight={321} gap={16}>{shown.map(c => <ActivityCard key={c.title} {...c} />)}</CardGrid>
        : <p className="rm-empty"><Ms>search_off</Ms>No results found. Try removing a filter.</p>}
      {found.length > 0 && (
        <nav className="rm-pages" aria-label="Pagination">
          <span>{from + 1} - {from + shown.length} of {found.length}</span>
          <button className="icon-btn" aria-label="Previous page" disabled={page === 0} onClick={() => go(page - 1)}><Ms>chevron_left</Ms></button>
          <button className="icon-btn" aria-label="Next page" disabled={from + PER_PAGE >= found.length} onClick={() => go(page + 1)}><Ms>chevron_right</Ms></button>
        </nav>
      )}
    </>
  );
}

/* ---------- the versions ---------- */

// A. Skills on the left, the one you picked on the right.
function Split({ r, rep }) {
  const [id, setId] = useState(rep.build[0]?.id);
  const list = [...rep.build, ...rep.have];
  const skill = list.find(s => s.id === id) ?? list[0];
  const pick = next => { setId(next); if (window.matchMedia('(max-width: 965px)').matches) jump(`skill-${next}`); };
  return (
    <>
      <Hero r={r} rep={rep} onNext={next => { setId(next); jump(`skill-${next}`); }} />
      <h2 className="rm-h2">Your skills</h2>
      <div className="rm-split">
        <ul className="rm-list" role="list">{list.map(s => <li key={s.id}><SkillRow s={s} r={r} rep={rep} on={s === skill} onPick={() => pick(s.id)} /></li>)}</ul>
        <Skill key={skill.id} s={skill} r={r} rep={rep} />
      </div>
      <Source r={r} />
      <Whole r={r} />
    </>
  );
}

// B. The report and the courses are separate tabs.
function Tabs({ r, rep }) {
  const [tab, setTab] = useState('progress');
  const open = id => { setTab('plan'); jump(`skill-${id}`); };
  return (
    <>
      <Hero r={r} rep={rep} onNext={open} />
      <TabBar tabs={[['progress', 'Progress'], ['plan', 'Learning plan']]} tab={tab} setTab={setTab} />
      <Panel id="progress" label="Progress" on={tab === 'progress'}><Coverage r={r} rep={rep} onPick={open} /></Panel>
      <Panel id="plan" label="Learning plan" on={tab === 'plan'}>{rep.build.map(s => <Skill key={s.id} s={s} r={r} rep={rep} />)}<Whole r={r} /></Panel>
      <Source r={r} />
    </>
  );
}

// C. The report, then every skill's courses, on one page.
function OnePage({ r, rep }) {
  const open = id => jump(`skill-${id}`);
  return (
    <>
      <Hero r={r} rep={rep} onNext={open} />
      <h2 className="rm-h2">Your progress</h2>
      <Coverage r={r} rep={rep} onPick={open} />
      <h2 className="rm-h2 rm-gap">Your learning plan</h2>
      {rep.build.map(s => <Skill key={s.id} s={s} r={r} rep={rep} />)}
      <Whole r={r} />
      <Source r={r} />
    </>
  );
}

// D. Tabs: your skills one at a time, and everything to take, laid out like the catalog.
function TabsAndFilters({ r, rep }) {
  const [tab, setTab] = useState('skills');
  const [id, setId] = useState(rep.build[0]?.id);
  const [show, setShow] = useState('all');
  return (
    <>
      <Hero r={r} rep={rep} onNext={next => { setTab('skills'); setShow('all'); setId(next); jump(`skill-${next}`); }} />
      <TabBar tabs={[['skills', 'Your skills'], ['catalog', 'Courses and paths']]} tab={tab} setTab={setTab} />
      <Panel id="skills" label="Your skills" on={tab === 'skills'}><Skills r={r} rep={rep} id={id} setId={setId} show={show} setShow={setShow} /></Panel>
      <Panel id="catalog" label="Courses and paths" on={tab === 'catalog'}><Catalog r={r} /></Panel>
    </>
  );
}

// E. Every skill's courses in one list. The skills on the left stay put and work as its map.
function MapAndList({ r, rep }) {
  const [picked, setPicked] = useState({});
  const [open, setOpen] = useOpenMenu();
  const filters = filtersFor(r).filter(f => f.id !== 'skill'); // the map does this job
  const filtering = Object.values(picked).some(p => p.length);
  const passes = c => filters.every(f => !picked[f.id]?.length || picked[f.id].includes(f.of(c)));
  const toggle = (f, o) => setPicked(p => { const now = p[f] ?? []; return { ...p, [f]: now.includes(o) ? now.filter(x => x !== o) : [...now, o] }; });

  const skills = [...rep.build, ...rep.have].map(s => ({ s, cards: s.level < READY ? [...(s.learn || []), ...(s.prove || [])].filter(passes) : [] }));
  const whole = r.whole.filter(passes);
  const stops = [...skills.map(x => ({ id: x.s.id, on: !filtering || x.cards.length > 0 })), { id: 'whole', on: whole.length > 0 }];
  const count = skills.reduce((n, x) => n + x.cards.length, 0) + whole.length;
  const shownKey = stops.filter(x => x.on).map(x => x.id).join();

  // The map marks the section you are reading. After a click it stays on the one you
  // picked (short sections near the end can't reach the top) until you scroll yourself.
  const [active, setActive] = useState(rep.build[0]?.id);
  const held = useRef(false);
  const map = useRef(null);
  useEffect(() => {
    const ids = shownKey.split(',').filter(Boolean);
    const spy = () => {
      if (held.current || !ids.length) return;
      let now = ids[0];
      ids.forEach(id => { const el = document.getElementById(`skill-${id}`); if (el && el.getBoundingClientRect().top <= 240) now = id; });
      setActive(now);
    };
    const release = () => { held.current = false; };
    window.addEventListener('scroll', spy, { passive: true });
    ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(e => window.addEventListener(e, release, { passive: true }));
    spy();
    return () => {
      window.removeEventListener('scroll', spy);
      ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(e => window.removeEventListener(e, release));
    };
  }, [shownKey]);
  // keep the marked row in view when the map itself scrolls (short windows, phones)
  useEffect(() => {
    const m = map.current, row = m?.querySelector('[aria-current]');
    if (!row) return;
    const a = m.getBoundingClientRect(), b = row.getBoundingClientRect();
    if (b.left < a.left || b.right > a.right) m.scrollLeft += b.left - a.left - 16;
    if (b.top < a.top || b.bottom > a.bottom) m.scrollTop += b.top - a.top - 16;
  }, [active]);
  const go = id => { held.current = true; setActive(id); jump(`skill-${id}`); };
  const onNext = id => { setPicked({}); go(id); };

  return (
    <>
      <Hero r={r} rep={rep} onNext={onNext} />
      <div className="rm-split rm-mapped">
        <nav className="rm-map" ref={map} aria-label="Skills on this roadmap">
          <ul className="rm-list" role="list">
            {skills.map(({ s }, i) => <li key={s.id}><SkillRow s={s} r={r} rep={rep} on={active === s.id} onPick={() => go(s.id)} disabled={!stops[i].on} /></li>)}
            <li><button className="rm-row" aria-current={active === 'whole' ? 'true' : undefined} disabled={!whole.length} onClick={() => go('whole')}><span className="rm-name">Whole role</span></button></li>
          </ul>
        </nav>
        <div className="rm-sections">
          <h2 className="sr-only">Courses and paths</h2>
          <div className="rm-chips">
            {filters.map(f => <Filter key={f.id} f={f} chosen={picked[f.id] ?? []} open={open} setOpen={setOpen} toggle={toggle} />)}
            {filtering && <button className="clear-filters" onClick={() => setPicked({})}>Clear all</button>}
          </div>
          <p className="rm-count" aria-live="polite">{count} {count === 1 ? 'result' : 'results'}</p>
          {skills.map(({ s, cards }, i) => stops[i].on && <Skill key={s.id} s={s} r={r} rep={rep} only={cards} />)}
          {whole.length > 0 && <Whole r={r} only={whole} as="h3" />}
          {!count && <p className="rm-empty"><Ms>search_off</Ms>No results found. Try removing a filter.</p>}
          <Source r={r} />
        </div>
      </div>
    </>
  );
}

const VERSIONS = { a: ['Split', Split], b: ['Tabs', Tabs], c: ['One page', OnePage], d: ['Tabs + filters', TabsAndFilters], e: ['Map + list', MapAndList] };

function Page({ r }) {
  const [params, setParams] = useSearchParams();
  const key = Object.hasOwn(VERSIONS, params.get('version') ?? '') ? params.get('version') : 'e';
  const Version = VERSIONS[key][1];
  const choose = version => { setParams({ version }, { replace: true }); window.scrollTo({ top: 0, behavior: 'instant' }); };
  return (
    <main id="main" tabIndex={-1} className="pg-roadmap">
      <div className="rm-wrap"><Version key={key} r={r} rep={report(r)} /></div>
      {/* For comparing versions only, not part of the design */}
      <div className="rm-switch" role="group" aria-label="Compare versions">
        {Object.entries(VERSIONS).map(([k, [label]]) => <button key={k} aria-pressed={k === key} onClick={() => choose(k)}>{k.toUpperCase()}<span>. {label}</span></button>)}
      </div>
    </main>
  );
}

export default function Roadmap() {
  const { id } = useParams();
  const known = Object.hasOwn(ROADMAPS, id);
  useLayoutEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [id]);
  return known ? <Page key={id} r={ROADMAPS[id]} /> : <Navigate to={id === 'mine' ? '/roadmaps/new' : '/'} replace />;
}
