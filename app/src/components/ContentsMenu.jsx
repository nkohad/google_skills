// The live course page's Contents menu: overview, the labs, and what comes after.
import { useEffect, useRef, useState } from 'react';
import { score } from '../data/courses.js';
import { A, Ms } from './skills.jsx';

export default function ContentsMenu({ course, current }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null), button = useRef(null);
  useEffect(() => {
    if (!open) return;
    const away = e => !box.current?.contains(e.target) && setOpen(false);
    const key = e => { if (e.key === 'Escape') { setOpen(false); button.current?.focus(); } };
    document.addEventListener('click', away);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('click', away); document.removeEventListener('keydown', key); };
  }, [open]);
  const here = course.labs.find(l => l.n === current);
  return (
    <div className="cm" ref={box}>
      <button ref={button} type="button" className="cm-field" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="cm-label">Contents</span><span className="cm-value">{here?.title ?? 'Overview'}</span><Ms>{open ? 'arrow_drop_up' : 'arrow_drop_down'}</Ms>
      </button>
      {open && (
        <nav className="cm-menu" aria-label="Course contents">
          <A to={`/courses/${course.id}`} aria-current={here ? undefined : 'page'} onClick={() => setOpen(false)}>Overview</A>
          <p><Ms>label</Ms>{course.title}</p>
          {course.labs.map(l => (
            <A key={l.n} to={l.to} aria-current={l === here ? 'page' : undefined} onClick={() => setOpen(false)}>
              {score(l.key) === 100 ? <Ms className="filled done">check_circle</Ms> : <Ms>circle</Ms>}<span>{l.title}</span>
            </A>
          ))}
          {course.skillBadge && <><p><Ms>label</Ms>Your Next Steps</p><div className="cm-locked"><Ms>award_star</Ms><span>Skill badge</span><Ms>lock</Ms></div></>}
        </nav>
      )}
    </div>
  );
}
