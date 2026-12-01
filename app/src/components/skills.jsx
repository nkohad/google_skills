// Pieces shared by the Skills pages (everything outside Launchpad).
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

export const asset = path => `./assets/${path}`;

export function Ms({ children, className = '' }) {
  return <span className={`ms ${className}`} aria-hidden="true">{children}</span>;
}

// A link. With no `to` it is a placeholder: it looks like a link and goes nowhere.
// (A real href="#" would send the hash router back to the homepage.)
export function A({ to, children, ...rest }) {
  if (to) return <Link to={to} {...rest}>{children}</Link>;
  return <a href="#" onClick={e => e.preventDefault()} {...rest}>{children}</a>;
}

const TYPES = {
  course: { label: 'Course', img: 'chip-course' },
  lab: { label: 'Lab', img: 'chip-lab', w: 17, h: 12 },
  learning_path: { label: 'Path', img: 'chip-path', w: 12, h: 12 },
};

// Cards go nowhere: the prototype shows pages, not the courses behind them.
export function ActivityCard({ card: c, dark = false, className = '' }) {
  const t = TYPES[c.type] || TYPES.course;
  const img = dark && c.type !== 'lab' ? `${t.img}-dark` : t.img;
  return (
    <A className={`activity-card${dark ? ' dark' : ''} ${className}`}>
      <div className="card-text">
        <div className="card-labels">
          <span className="chip-type"><img src={asset(`shared/${img}.svg`)} width={t.w || 13} height={t.h || 13} alt="" />{t.label}</span>
          {c.skillBadge && <span className="chip-badge"><Ms>award_star</Ms>Skill badge</span>}
        </div>
        <h3>{c.title}</h3>
        {c.description && <p className="card-desc">{c.description}</p>}
      </div>
      <div className="card-foot">
        <div className="foot-left">
          {c.duration && <span className="duration"><Ms>pace</Ms>{c.duration}</span>}
          {c.meta && <span className="card-meta">{c.meta}</span>}
        </div>
        <span className="card-go" aria-hidden="true"><Ms>arrow_right_alt</Ms></span>
      </div>
    </A>
  );
}

// items: [{ title, body, linkLabel, to, img }]
export function Accordion({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="accordion">
      <div className="accordion-art">
        {items.map((it, i) => <img key={it.img} className={i === open ? 'active' : ''} src={asset(it.img)} alt="" />)}
      </div>
      <div className="accordion-sections">
        {items.map((it, i) => (
          <div key={it.title} className={`acc-section${i === open ? ' expanded' : ''}`}>
            <button className="acc-head" aria-expanded={i === open} onClick={() => setOpen(i)}><h3>{it.title}</h3></button>
            <div className="acc-body"><div className="acc-body-inner" inert={i !== open}>
              <p>{it.body}</p>
              <A to={it.to}>{it.linkLabel}</A>
            </div></div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Floating section nav with scroll-spy. items: [[id, label]]
export function SectionNav({ items }) {
  const [active, setActive] = useState(0);
  const ref = useRef(items);
  useEffect(() => {
    const spy = () => {
      const y = window.scrollY + 180;
      let idx = 0;
      ref.current.forEach(([id], i) => { const s = document.getElementById(id); if (s && s.offsetTop <= y) idx = i; });
      setActive(idx);
    };
    window.addEventListener('scroll', spy, { passive: true });
    spy();
    return () => window.removeEventListener('scroll', spy);
  }, []);
  return (
    <nav className="section-nav" aria-label="Page sections">
      {items.map(([id, label], i) => (
        <a key={id} href="#" className={i === active ? 'active' : ''}
          onClick={e => { e.preventDefault(); document.getElementById(id)?.scrollIntoView(); }}>{label}</a>
      ))}
    </nav>
  );
}
