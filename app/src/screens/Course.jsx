// A course, made from the card that was clicked. Follows the live course page.
import { useLayoutEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ActivityCard } from '../components/ActivityCard.jsx';
import ContentsMenu from '../components/ContentsMenu.jsx';
import { A, Ms, asset } from '../components/skills.jsx';
import { courseProgress, getCourse, score } from '../data/courses.js';

export default function Course() {
  const { id } = useParams();
  const go = useNavigate();
  const [view, setView] = useState('grid');
  const help = useRef(null);
  useLayoutEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [id]);
  const c = getCourse(id);
  const percent = Math.floor(courseProgress(id) * 100);
  const next = c.labs.find(l => score(l.key) < 100) ?? c.labs[0];
  const badgeEarned = score(c.labs[2].key) === 100;
  return (
    <main id="main" tabIndex={-1} className="pg-course">
      <div className="co-wrap">
        <header className="co-hero">
          <div className="co-top">
            <div>
              <span className="chip-type"><img src={asset('shared/chip-course-dark.svg')} width="13" height="13" alt="" />Course</span>
              <h1>{c.title}</h1>
              <ul className="co-details" role="list">
                {c.duration && <li>{c.duration}</li>}{c.level && <li className="cap">{c.level}</li>}<li>3 labs</li>
              </ul>
            </div>
            <img className="co-shape" src={asset('shared/course-hero.svg')} width="120" height="120" alt="" />
          </div>
          <div className="co-actions">
            <button type="button" className="btn co-start" onClick={() => go(next.to)}><Ms>arrow_forward</Ms>{percent > 0 ? 'Continue' : 'Start'}</button>
            <div className="co-bar" role="progressbar" aria-label="Course progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>{percent > 0 && <i style={{ width: `${percent}%` }} />}</div>
            <span className="co-points"><Ms className="filled">star</Ms>27<span className="sr-only"> points</span></span>
          </div>
        </header>

        <ContentsMenu course={c} />
        <div className="co-text">
          {c.description && <p>{c.description}</p>}
          {c.skillBadge && <p>Skill badges validate your practical knowledge on specific products through hands-on labs and challenge assessments. Earn a badge by completing a course or jump straight into the challenge lab to get your badge today. Badges prove your proficiency, enhance your professional profile, and ultimately lead to increased career opportunities. Visit your <A>profile</A> to track badges you’ve earned.</p>}
        </div>

        {c.skillBadge && (
          <section className="co-challenge" aria-labelledby="co-challenge-h">
            <div>
              <span className="chip-badge"><Ms>award_star</Ms>Skill badge</span>
              <h2 id="co-challenge-h"><span>Ready for a challenge?</span><span>Fast-track your way to a new badge</span></h2>
            </div>
            <div className="co-challenge-actions">
              <button type="button" className="btn" onClick={() => help.current.showModal()}>Learn more</button>
              <A to={c.labs[2].to} className="btn co-raised">Start challenge</A>
            </div>
          </section>
        )}

        <div className="co-tools">
          <A className="btn co-outlined"><Ms>rate_review</Ms>Send feedback</A>
          <div className="co-views" role="group" aria-label="View">
            {[['grid', 'Grid', 'grid_view'], ['list', 'List', 'list']].map(([k, label, icon]) => (
              <button type="button" key={k} className="btn" aria-pressed={view === k} onClick={() => setView(k)}><Ms className={view === k ? 'filled' : ''}>{icon}</Ms>{label}</button>
            ))}
          </div>
        </div>

        <section className={`co-activities ${view}`} aria-labelledby="co-activities-h">
          <h2 id="co-activities-h" className="sr-only">Activities</h2>
          {c.labs.map(l => <ActivityCard key={l.n} type="lab" title={l.title} description={l.description} duration={`${l.minutes} minutes`} to={l.to} progress={score(l.key) ? score(l.key) / 100 : undefined} />)}
          {c.skillBadge && (
            <div className="co-badge">
              <div><span className="chip-badge"><Ms>award_star</Ms>Credential</span><h3>Skill badge</h3><p>{badgeEarned ? 'You completed the challenge lab. Your badge is ready.' : 'Awarded once all required activities are complete'}</p></div>
              <Ms className={badgeEarned ? 'filled earned' : ''}>{badgeEarned ? 'check_circle' : 'lock'}</Ms>
            </div>
          )}
        </section>
        <A className="btn co-leave">Leave Course</A>
      </div>

      <dialog ref={help} className="co-dialog" aria-labelledby="co-dialog-h">
        <h2 id="co-dialog-h">The Power of Challenge Labs</h2>
        <p>Now you can fast track your way to a skill badge without having to take the entire course. If you’re confident with your skills, jump straight to the challenge lab.</p>
        <p>Your progress will carry over, but the completion percentage might change.</p>
        <form method="dialog"><button className="btn btn-text">Got it</button></form>
      </dialog>
    </main>
  );
}
