// Between the last question and the roadmap: checks off what you shared.
import { useEffect, useRef, useState } from 'react';
import { Ms, asset } from './skills.jsx';

const BEAT = 700; // ms for each item

export default function Analyzing({ items, onDone }) {
  const [done, setDone] = useState(0);
  const finish = useRef(onDone), head = useRef(null);
  finish.current = onDone;
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); head.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(() => (done < items.length && !still ? setDone(done + 1) : finish.current()), still ? 0 : BEAT);
    return () => clearTimeout(t);
  }, [done, items.length]);
  const percent = Math.round(done / items.length * 100);
  return (
    <div className="rb-analyzing">
      <img src={asset('shared/roadmap-hero.svg')} width="96" height="96" alt="" />
      <h1 ref={head} tabIndex={-1}>Reviewing what you shared</h1>
      <ul role="list">{items.map((x, i) => (
        <li key={x.title} className={i < done ? 'on' : ''}><Ms>{i < done ? 'check_circle' : x.icon}</Ms><span>{x.title}</span></li>
      ))}</ul>
      <div className="rb-review" role="progressbar" aria-label="Review progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><i style={{ width: `${percent}%` }} /></div>
      <button type="button" className="btn btn-text" onClick={onDone}>Skip to my roadmap</button>
    </div>
  );
}
