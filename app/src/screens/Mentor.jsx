// One mentor: who they are, what they help with, their reviews, and the way in to booking.
import { useLayoutEffect } from 'react';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { A, Ms } from '../components/skills.jsx';
import { StuckNote, useRoadmapLink, workplace } from '../components/launchpad.jsx';
import { SKILLS } from '../data/builder.js';
import { SESSIONS, aboutOf, carry, clock, reviewsOf, typeName, typesOf } from '../data/booking.js';
import { MENTORS, match } from '../data/launchpad.js';
import { dayText, initialsOf, loadSessions, slots, toneOfMentor } from '../data/mentors.js';

const Stars = ({ n }) => <span className="mp-stars" role="img" aria-label={`${n} out of 5 stars`}>{[1, 2, 3, 4, 5].map(i => <Ms key={i} className={i <= n ? 'filled' : ''}>star</Ms>)}</span>;

export default function Mentor() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const { g } = useRoadmapLink();
  useLayoutEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [id]);
  const m = MENTORS.find(x => x.id === id);
  if (!m) return <Navigate to="/launchpad/mentors" replace />;
  const fit = g && match(m, g), next = slots(m, loadSessions())[0], first = m.name.split(' ')[0];
  const book = type => carry(`/launchpad/mentors/${m.id}/book`, params, type ? { type } : {});
  return (
    <main id="main" tabIndex={-1} className="pg-pods pg-mentors">
      <div className="pd-wrap mp-wrap">
        <header className="mp-hero">
          <span className="lp-avatar" data-tone={toneOfMentor(m)} aria-hidden="true">{initialsOf(m)}</span>
          <div>
            <h1>{m.name} <span className="ms filled" role="img" aria-label="Verified">verified</span></h1>
            <p>{m.jobs[0][0]}{m.peer && ' intern'} · {workplace(m, fit?.ex)}</p>
            <ul className="mp-facts" role="list">
              <li><Ms className="filled mp-star">star</Ms>{m.rating} ({m.ratings} reviews)</li>
              {fit?.percent >= 50 && <li><Ms>conversion_path</Ms>{fit.percent}% match with your roadmap</li>}
              {fit?.label && <li><Ms>work</Ms>{fit.label}</li>}
            </ul>
          </div>
        </header>
        <div className="bk-cols">
          <div className="mp-main">
            <section aria-labelledby="mp-about"><h2 id="mp-about">About {first}</h2><p className="mp-about">{aboutOf(m)}</p>
              <ul className="mp-skills" role="list" aria-label="Knows">{m.skills.map(s => <li key={s} className="chip-badge">{SKILLS.find(x => x.id === s)?.label ?? s}</li>)}</ul>
              <ul className="mp-jobs" role="list">{m.jobs.map(([role, co, y]) => <li key={co}><Ms>work</Ms><div><strong>{role}{m.peer && ' intern'}</strong><span>{co}{!m.peer && `, ${y} ${y === 1 ? 'year' : 'years'}`}</span></div></li>)}</ul>
            </section>
            <section aria-labelledby="mp-help"><h2 id="mp-help">What {first} can help with</h2>
              <ul className="mp-types" role="list">{typesOf(m).map(t => (
                <li key={t}><A to={book(t)}><Ms>{SESSIONS[t][2]}</Ms><span><strong>{SESSIONS[t][0]}</strong><small>{SESSIONS[t][1]}</small></span><Ms>chevron_right</Ms></A></li>
              ))}</ul>
            </section>
            <section aria-labelledby="mp-reviews"><h2 id="mp-reviews">Reviews</h2>
              <p className="pd-sub"><strong>{m.rating} out of 5</strong>, from {m.ratings} students. The most recent:</p>
              <ul className="mp-reviews" role="list">{reviewsOf(m).map(r => (
                <li key={r.name}><div className="mp-review-top"><strong>{r.name}</strong><Stars n={r.stars} /></div><p>{r.text}</p><small>{typeName(r.help)} · {r.when}</small></li>
              ))}</ul>
            </section>
          </div>
          <aside className="bk-side" aria-label="Book a session">
            <StuckNote params={params} setParams={setParams} />
            <div className="bk-card">
              <h2>Book a session</h2>
              <ul className="bk-facts" role="list">
                <li><Ms>schedule</Ms>30 minutes, one-on-one</li><li><Ms>videocam</Ms>Google Meet</li>
                <li><Ms>event_available</Ms>{next ? `Next open ${dayText(next)}, ${clock(next)}` : 'No open times right now'}</li>
              </ul>
              {next && <A className="btn btn-medium btn-filled" to={book()}>Book a session</A>}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
