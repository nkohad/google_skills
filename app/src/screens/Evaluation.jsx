// After the builder's questions, before the roadmap: where you stand and how you get there.
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { TYPES } from '../components/ActivityCard.jsx';
import { A, Ms, asset } from '../components/skills.jsx';
import { hoursText } from '../data/buildRoadmap.js';
import { ACTIVITIES } from '../data/builder.js';
import { ROADMAPS, report, tagOf } from '../data/roadmaps.js';
import { TAGS } from './Roadmap.jsx';

const count = list => list.reduce((n, s) => n + s.demand, 0); // a row can hold two skills
const many = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// What the page says, worked out from a roadmap you built.
function evaluate(r) {
  const rep = report(r);
  const total = count(r.skills), have = count(rep.have);
  const inTime = rep.build.filter(s => s.learn.length && !r.plan.later.includes(s.activity));
  const later = rep.build.filter(s => r.plan.later.includes(s.activity));
  const gaps = rep.build.filter(s => !s.learn.length);
  const first = inTime[0];
  const asked = r.plan.source === 'job' ? 'this job asks for' : 'we suggest for this role';
  const standing = have === total ? `You already have ${total > 1 ? 'every skill' : 'the skill'} ${asked}.` : have ? `You already have ${have} of the ${total} skills ${asked}.` : `You have a clear place to start: ${many(total, 'skill')} ${asked}.`;
  let next = 'Here’s what to focus on next.';
  if (have === total) next = 'Your roadmap can help you show it.';
  else if (have * 2 >= total) next = have * 2 === total ? 'You’re halfway there. Here’s what to focus on next.' : 'You’re more than halfway there. Here’s what to focus on next.';
  else if (!have && first) next = `Your first step takes ${hoursText(ACTIVITIES[first.activity].minutes)}.`;
  else if (have && inTime.length) {
    const then = have + count(inTime);
    next = `That’s a head start. ${r.plan.by}, you could have ${then === total ? `all ${total}` : then}.`;
  }

  const points = [{ when: 'Today', n: have, text: have ? 'You bring these skills with you.' : 'Everyone starts somewhere. This is your baseline.' }];
  if (inTime.length > 1) points.push({ when: 'Your first step', n: have + first.demand, text: `Finish “${first.learn[0].title}”, ${hoursText(ACTIVITIES[first.activity].minutes)}.` });
  if (inTime.length) {
    const minutes = inTime.reduce((n, s) => n + ACTIVITIES[s.activity].minutes, 0);
    points.push({ when: r.plan.by, n: have + count(inTime), text: inTime.length === 1 ? `Finish “${first.learn[0].title}”, ${hoursText(minutes)}.` : `Finish the ${inTime.length} activities that fit your time, ${hoursText(minutes)} in total.` });
  }
  const notes = [];
  if (!inTime.length && later.length) notes.push('The courses for these skills need more time than you set aside. A later date or a few more hours a week makes room for them.');
  else if (later.length) notes.push(`${many(count(later), 'skill')} won’t fit by then. We keep ${count(later) === 1 ? 'it' : 'them'} on your roadmap for later.`);
  if (gaps.length) notes.push(`We don’t have a course for ${new Intl.ListFormat('en').format(gaps.map(s => s.name))} yet, so plan to learn ${count(gaps) === 1 ? 'it' : 'them'} elsewhere.`);
  return { rep, total, have, standing, next, points, notes };
}

// The activity card's bar. The count beside it says the same in words.
const Bar = ({ n, total }) => (
  <span className="card-progress" aria-hidden="true"><span className="bar">{n > 0 && <span className="bar-fill" style={{ display: 'block', width: `${n / total * 100}%` }} />}</span></span>
);

// The header every course, path and roadmap has: details, then the button and one bar in a row.
function Hero({ r, have, total, standing, next, head }) {
  return (
    <header className="ev-hero">
      <div className="ev-top">
        <div className="ev-title">
          <span className="chip-type"><img src={asset('shared/chip-roadmap-dark.svg')} width="12" height="12" alt="" />Roadmap</span>
          <h1 ref={head} tabIndex={-1}>Target role: {r.role}</h1>
          <p className="ev-standing">{standing} {next}</p>
          <ul className="ev-details" role="list">
            {r.company && <li>{r.company}</li>}<li>{r.updated}</li><li>{many(r.hours, 'hour')} a week</li>
          </ul>
        </div>
        <img className="ev-shape" src={asset('shared/roadmap-hero.svg')} width="120" height="120" alt="" />
      </div>
      <div className="ev-actions">
        <Link className="btn ev-start" to={`/roadmaps/${r.id}`}><Ms>arrow_forward</Ms>See my roadmap</Link>
        <div className="ev-bar" role="progressbar" aria-label="Skills you have" aria-valuemin={0} aria-valuemax={total} aria-valuenow={have} aria-valuetext={`${have} of ${total} skills`}>
          {have > 0 && <i style={{ width: `${have / total * 100}%` }} />}
        </div>
        <span className="ev-count" aria-hidden="true">{have} of {total} skills</span>
      </div>
    </header>
  );
}

// The activity card's labels, for a course named in a list.
function Labels({ card }) {
  const t = TYPES[card.type] ?? TYPES.course;
  return (
    <div className="ev-labels">
      <span className="chip-type"><img src={asset(`shared/${t.icon}.svg`)} width={t.w} height={t.h} alt="" />{t.label}</span>
      {card.skillBadge && <span className="chip-badge"><Ms>award_star</Ms>Skill badge</span>}
    </div>
  );
}

function ToLearn({ r, list }) {
  const [open, setOpen] = useState(list[0]?.id);
  return (
    <ul className="ev-list" role="list">{list.map((s, i) => {
      const on = open === s.id, tag = tagOf(r, s), card = s.learn[0];
      const later = r.plan.later.includes(s.activity);
      return (
        <li key={s.id} className={`ev-skill${on ? ' on' : ''}`}>
          <h3><button aria-expanded={on} aria-controls={`ev-${s.id}`} onClick={() => setOpen(on ? null : s.id)}>
            <span className="ev-num"><span className="sr-only">Priority </span>{i + 1}</span>
            <span className="ev-name">{s.name}</span>
            {tag && <span className={`ev-tag ${tag}`}><Ms className="filled">{TAGS[tag][0]}</Ms>{TAGS[tag][1]}</span>}
            <Ms>{on ? 'keyboard_arrow_up' : 'keyboard_arrow_down'}</Ms>
          </button></h3>
          <div id={`ev-${s.id}`} className="ev-more" hidden={!on}>
            <p>{s.why}</p>
            {card
              ? <div className="ev-course"><Labels card={card} /><strong>{card.title}</strong><span className="ev-time"><Ms>pace</Ms>{card.duration}{later && ', saved for later'}</span></div>
              : <p>We haven’t matched this skill to a Google Skills course yet.</p>}
          </div>
        </li>
      );
    })}</ul>
  );
}

export default function Evaluation() {
  const { id } = useParams();
  const r = Object.hasOwn(ROADMAPS, id) ? ROADMAPS[id] : null;
  // roadmaps Skills offers, and ones saved before this page, have nothing to evaluate
  if (!r?.plan) return <Navigate to={r ? `/roadmaps/${id}` : '/'} replace />;
  return <Page key={id} r={r} />;
}

function Page({ r }) {
  const head = useRef(null);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); head.current.focus({ preventScroll: true }); }, []);
  const { rep, total, have, standing, next, points, notes } = evaluate(r);
  return (
    <main id="main" tabIndex={-1} className="pg-evaluation">
      <div className="ev-wrap">
        <Hero r={r} have={have} total={total} standing={standing} next={next} head={head} />
        <p className="ev-source">Based on your answers. We match words; we don’t test you. Missing something? <A to={`/roadmaps/new?edit=${r.id}`}>Edit answers</A></p>

        <div className={`ev-cols${rep.build.length && rep.have.length ? '' : ' one'}`}>
          {rep.build.length > 0 && <section>
            <h2>Skills to learn</h2>
            <ToLearn r={r} list={rep.build} />
            {rep.build.some(s => tagOf(r, s)) && <p className="ev-hint">High demand and stand out tags are example data.</p>}
          </section>}
          {rep.have.length > 0 && <section>
            <h2>Skills you have</h2>
            <ul className="ev-list" role="list">{rep.have.map(s => (
              <li key={s.id} className="ev-have"><Ms className="filled">check_circle</Ms><div><h3>{s.name}</h3><p>{s.why}</p></div></li>
            ))}</ul>
          </section>}
        </div>

        {rep.build.length > 0 && <section>
          <h2>How you’ll get there</h2>
          <div className="ev-card">
          {points.length > 1 && <ol className="ev-points" role="list">{points.map(x => (
            <li key={x.when}>
              <h3>{x.when}</h3>
              <p className="ev-stat">{x.n} of {total} skills</p>
              <Bar n={x.n} total={total} />
              <p>{x.text}</p>
            </li>
          ))}</ol>}
          {points.length > 1 && <p className="ev-pace">That’s at your pace of {many(r.hours, 'hour')} a week.</p>}
          {notes.map(n => <p key={n} className="ev-note"><Ms>info</Ms>{n}</p>)}
          </div>
        </section>}
      </div>
    </main>
  );
}
