// The panel beside a lab. During the lab, a question arrives as you reach each task.
// After it, the same questions come back with a resume bullet and an interview opener.
// Questions come in pages that fit the panel, and the wheel over it never moves the lab.
// Its Launchpad links lead to people: a pod to practice with, or a mentor to ask.
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROADMAPS } from '../data/roadmaps.js';
import { stuckLink } from '../data/booking.js';
import { Copy } from './Copy.jsx';
import { A, Ms } from './skills.jsx';

// How many questions have arrived: one for each task heading that has come into view.
// They stay once they've arrived.
export function useArrived(count) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const look = () => {
      let seen = 0;
      for (let i = 1; i <= count; i++) {
        const el = document.getElementById(`task-${i}`);
        if (el && el.getBoundingClientRect().top < window.innerHeight * .7) seen = i;
      }
      setN(now => Math.max(now, seen));
    };
    look();
    window.addEventListener('scroll', look, { passive: true });
    window.addEventListener('resize', look);
    return () => { window.removeEventListener('scroll', look); window.removeEventListener('resize', look); };
  }, [count]);
  return n;
}

// The task you're reading: the last one whose heading is near the top of the window, or
// above it. 0 is before the first.
export function useReading(count) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const look = () => {
      let at = 0;
      for (let i = 1; i <= count; i++) if (document.getElementById(`task-${i}`)?.getBoundingClientRect().top < window.innerHeight * .4) at = i;
      setN(at);
    };
    look();
    window.addEventListener('scroll', look, { passive: true });
    window.addEventListener('resize', look);
    return () => { window.removeEventListener('scroll', look); window.removeEventListener('resize', look); };
  }, [count]);
  return n;
}

// newTab: for links you can use mid-lab. Leaving the lab would end its timer.
const Launchpad = ({ icon, to, newTab, children }) => (
  <A className="btn il-launchpad" to={to} {...(newTab && { target: '_blank', rel: 'noopener' })}>
    <Ms>{icon}</Ms>{children}{newTab && <span className="sr-only"> (opens in a new tab)</span>}
  </A>
);

// Who asks it. Your target company comes first, in its own color. It's dummy data, so
// a target we don't list is added to every other question.
function Companies({ q, i }) {
  const target = ROADMAPS.mine?.company?.trim();
  const same = c => target && c.toLowerCase() === target.toLowerCase();
  const asks = target && (q.companies.some(same) || i % 2 === 0);
  const others = q.companies.filter(c => !same(c)).slice(0, asks ? 1 : 2);
  const more = q.more + q.companies.filter(c => !same(c)).length - others.length;
  return (
    <ul className="il-pills" role="list" aria-label="Companies that ask this">
      {asks && <li className="target" title="Your target company"><Ms>my_location</Ms>{target}<span className="sr-only">, your target company</span></li>}
      {others.map(c => <li key={c}>{c}</li>)}
      {more > 0 && <li className="more">and {more} more</li>}
    </ul>
  );
}

// How many questions fit on a page. From the window, not the panel, so that the pages
// stay the same while the panel grows into place.
const fits = () => Math.max(1, Math.floor((window.innerHeight - 64 - 73 - 48 - 61 - 48 - 57 - 56) / 144));
function usePerPage() {
  const [n, setN] = useState(fits);
  useEffect(() => {
    const on = () => setN(fits());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return n;
}

// One answer is open at a time, to keep the list short.
function Questions({ list, page, per, opened, setOpened }) {
  const from = page * per;
  return (
    <ol className="il-list" role="list" start={from + 1}>
      {list.slice(from, from + per).map((q, k) => {
        const i = from + k, open = opened === i;
        return (
          <li key={q.question} className="il-q">
            <Companies q={q} i={i} />
            <h3>{q.question}</h3>
            {open && <p className="il-answer">{q.answer}</p>}
            <button type="button" className="il-show" aria-expanded={open} onClick={() => setOpened(open ? null : i)}>{open ? 'Hide the answer' : 'Show the answer'}<Ms>{open ? 'expand_less' : 'expand_more'}</Ms></button>
          </li>
        );
      })}
    </ol>
  );
}

function Pager({ list, page, setPage, per, waiting, setOpened, fresh }) {
  const pages = Math.max(1, Math.ceil(list.length / per));
  const go = p => { setOpened(null); setPage(p); };
  return (
    <nav className="il-pager" aria-label="Question pages">
      <button type="button" className="icon-btn" aria-label="Previous questions" disabled={page === 0} onClick={() => go(page - 1)}><Ms>chevron_left</Ms></button>
      <span>{page + 1} of {pages}</span>
      <button type="button" className="icon-btn" aria-label="Next questions" disabled={page >= pages - 1} onClick={() => go(page + 1)}><Ms>chevron_right</Ms></button>
      {fresh && page < pages - 1
        ? <button type="button" className="il-new" onClick={() => go(pages - 1)}>New questions</button>
        : waiting > 0 && <span className="il-more">{waiting} more as you keep going</span>}
    </nav>
  );
}

function Say({ title, text }) {
  return (
    <section className="il-say">
      <div><h3>{title}</h3><Copy text={text} label={`Copy: ${title}`} /></div>
      <p>{text}</p>
    </section>
  );
}

// Above a lab's overview: what the lab is for, and where it sits on your roadmap.
export function WhyItMatters({ why, fit: { r, to, s, have, gain } }) {
  const goal = `your ${r.role} roadmap`;
  return (
    <section className="lb-why" aria-labelledby="why">
      <p className="lb-why-from"><Ms>work</Ms>Interview Lens</p>
      <h2 id="why">Why this matters</h2>
      <p>{why}</p>
      <p>
        {!s ? `It isn’t a step on ${goal}, but it’s hands-on work you can talk about in an interview${r.company ? ` at ${r.company}` : ''}.`
          : <>It builds <b>{s.name}</b> on {goal}. {s.why ?? `${s.demand} in every 100 job postings for a ${r.role} ask for it.`}{have ? ' You already have this skill, so this is practice.' : gain > 0 && ` The skill is worth ${gain} more ${gain === 1 ? 'point' : 'points'} of your progress.`}</>}
      </p>
      <A to={to}>View your roadmap</A>
    </section>
  );
}

function Confident({ lab }) {
  const go = useNavigate();
  const [yes, setYes] = useState(false);
  const back = useRef(null);
  useEffect(() => { if (yes) back.current?.focus({ preventScroll: true }); }, [yes]);
  return (
    <section className="il-ask" aria-labelledby="il-ask-h">
      <h3 id="il-ask-h">Can you answer these questions confidently?</h3>
      {yes ? (
        <>
          <p>Great. What would you like to do next?</p>
          <button type="button" ref={back} className="btn btn-filled" onClick={() => go(ROADMAPS.mine ? '/roadmaps/mine' : '/roadmaps/data-analyst')}><Ms>arrow_back</Ms>Back to my plan</button>
          <Launchpad icon="group" to="/launchpad/pods">Test with a peer</Launchpad>
          <button type="button" className="btn btn-text" onClick={() => setYes(false)}>Change my answer</button>
        </>
      ) : (
        <>
          <button type="button" className="btn btn-filled" onClick={() => setYes(true)}>Yes</button>
          <Launchpad icon="rocket_launch" to={stuckLink(`Answering interview questions about the lab “${lab.title}”`, 'interviews')}>No, I need help</Launchpad>
        </>
      )}
    </section>
  );
}

// open, setOpen: below 1280px the panel is a sheet, opened with the button at the bottom
export default function InterviewLens({ lab, task, lens, arrived, complete, open, setOpen }) {
  const toggle = useRef(null), close = useRef(null), body = useRef(null);
  const panel = useRef(null);
  const per = usePerPage();
  const [page, setPage] = useState(0);
  const [opened, setOpened] = useState(null); // the question whose answer is showing
  const [tab, setTab] = useState('practice'); // Say it comes in after the lab
  const seen = useRef(0);
  const shown = complete ? lens.questions : lens.questions.slice(0, arrived);
  const waiting = lens.questions.length - shown.length;
  const tabs = complete ? [['practice', 'Practice'], ['say', 'Say it']] : [['practice', 'Practice']];
  const at = Math.min(page, Math.max(0, Math.ceil(shown.length / per) - 1));
  useEffect(() => { setTab(complete ? 'say' : 'practice'); setPage(0); setOpened(null); }, [complete]);
  useEffect(() => { body.current?.scrollTo({ top: 0 }); }, [complete, tab, at]);
  // New questions turn the page, unless you're reading an answer or an earlier page.
  useEffect(() => {
    const last = n => Math.max(0, Math.ceil(n / per) - 1);
    if (!complete && arrived > seen.current && page >= last(seen.current) && opened === null) setPage(last(arrived));
    seen.current = arrived;
  }, [arrived]); // eslint-disable-line
  // As tall as the window allows: from wherever its top is, down to the Previous and Next bar.
  useEffect(() => {
    const el = panel.current;
    const size = () => {
      const nav = parseFloat(getComputedStyle(el).getPropertyValue('--nav-h')) || 0;
      el.style.setProperty('--il-h', `${Math.max(240, Math.round(window.innerHeight - nav - 24 - Math.max(88, el.parentElement.getBoundingClientRect().top + 24)))}px`);
    };
    size();
    window.addEventListener('scroll', size, { passive: true });
    window.addEventListener('resize', size);
    return () => { window.removeEventListener('scroll', size); window.removeEventListener('resize', size); };
  }, []);
  // The wheel over the panel scrolls the panel or nothing. It never moves the lab.
  useEffect(() => {
    const el = panel.current;
    const wheel = e => {
      if (e.ctrlKey) return; // pinch to zoom
      const b = body.current, max = b.scrollHeight - b.clientHeight;
      const room = b.contains(e.target) && (e.deltaY > 0 ? b.scrollTop < max - 1 : b.scrollTop > 0);
      if (!room) e.preventDefault();
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, []);
  const tabKey = e => {
    if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || tabs.length < 2) return;
    const other = tab === 'say' ? 'practice' : 'say';
    setTab(other); document.getElementById(`il-tab-${other}`)?.focus();
  };
  const pager = { list: shown, page: at, setPage, per, opened, setOpened };
  useEffect(() => {
    if (!open) return;
    close.current?.focus({ preventScroll: true });
    const key = e => e.key === 'Escape' && shut();
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [open]); // eslint-disable-line
  const shut = () => { setOpen(false); requestAnimationFrame(() => toggle.current?.focus()); };
  return (
    <>
      <button type="button" ref={toggle} className="btn il-toggle" aria-expanded={open} aria-controls="interview-lens" onClick={() => setOpen(true)}>
        <Ms>work</Ms>Interview Lens{shown.length > 0 && <span className="il-count">{shown.length}<span className="sr-only"> questions</span></span>}
      </button>
      {open && <div className="il-scrim" onClick={shut} />}
      <aside id="interview-lens" ref={panel} className={`il${open ? ' open' : ''}`} aria-labelledby="il-h">
        <header>
          <Ms>work</Ms>
          <h2 id="il-h" tabIndex={-1}>Interview Lens</h2>
          <span className="il-beta">Beta</span>
          <button type="button" ref={close} className="icon-btn il-close" aria-label="Close Interview Lens" onClick={shut}><Ms>close</Ms></button>
        </header>
        <p className="sr-only" role="status">{complete ? 'Lab complete. Your resume bullet and interview opener are ready in Interview Lens.' : arrived > 0 ? `${arrived} interview questions so far` : ''}</p>
        <div className="il-tabs" role="tablist" aria-label="Interview Lens" onKeyDown={tabKey}>
          {tabs.map(([k, label]) => <button key={k} type="button" role="tab" id={`il-tab-${k}`} aria-controls="il-body" aria-selected={tab === k} tabIndex={tab === k ? 0 : -1} onClick={() => setTab(k)}>{label}</button>)}
        </div>
        <div className="il-body" id="il-body" ref={body} role="tabpanel" aria-labelledby={`il-tab-${tab}`}>
          {tab === 'say'
            ? <><Say title="Frame it as a resume bullet" text={lens.resume} /><Say title="Frame it as an interview opener" text={lens.interview} /></>
            : shown.length > 0 ? <Questions {...pager} /> : <p className="il-wait">Interview questions appear here as you work through the tasks.</p>}
        </div>
        {tab === 'practice' && shown.length > 0 && <Pager {...pager} waiting={waiting} fresh={!complete} />}
        {tab === 'say' && <Confident lab={lab} />}
        {!complete && <footer><span>Stuck on this lab?</span><Launchpad icon="rocket_launch" to={stuckLink(`${task > 0 ? `Task ${task}, “${lab.tasks[task - 1][0]}”, in` : 'Getting started with'} the lab “${lab.title}”`)} newTab>Ask a mentor</Launchpad></footer>}
      </aside>
    </>
  );
}
