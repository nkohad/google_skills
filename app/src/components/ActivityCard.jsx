// The card for a course, lab or path, and the grid it sits in.
// Markup and rules follow the live site's ql-activity-card (grid view).
import { courseProgress, linkTo, remember, slug } from '../data/courses.js';
import { A, Ms, asset } from './skills.jsx';

export const TYPES = {
  course: { label: 'Course', icon: 'chip-course', darkIcon: 'chip-course-dark', w: 13, h: 13 },
  lab: { label: 'Lab', icon: 'chip-lab', w: 17, h: 12 },
  learning_path: { label: 'Path', icon: 'chip-path', darkIcon: 'chip-path-dark', w: 12, h: 12 },
  roadmap: { label: 'Roadmap', icon: 'chip-roadmap', darkIcon: 'chip-roadmap-dark', w: 12, h: 12 },
};

function Progress({ value }) {
  const percent = Math.floor(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div className="card-progress">
      <div className="bar" role="progressbar" aria-label="Activity progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        {percent > 0 && <div className="bar-fill" style={{ width: `${percent}%` }} />}
      </div>
      <span className="percent" aria-hidden="true">{percent}%</span>
    </div>
  );
}

// type: 'course' | 'lab' | 'learning_path' | 'roadmap'
// progress: 0 to 1. When set, a bar replaces both the duration and the arrow.
// meta: the small footer line, e.g. "Managed by Google Cloud"
// dark: for cards on a black section
// to: a route. Without it, a course or lab opens its own page and a path goes nowhere.
export function ActivityCard({ type = 'course', title, description, duration, skillBadge = false, meta, progress, dark = false, to, className = '', style }) {
  const t = TYPES[type] || TYPES.course;
  if (!to) {
    remember({ type, title, description, duration, skillBadge, progress });
    to = linkTo({ type, title });
    if (type === 'course') progress = courseProgress(slug(title)) || progress; // labs done so far
  }
  const started = progress != null;
  const invert = dark && !t.darkIcon; // no white version of this icon
  return (
    <A to={to} className={`activity-card${dark ? ' dark' : ''} ${className}`} style={style}>
      <div className="card-text">
        <div className="card-labels">
          <span className="chip-type">
            <img className={invert ? 'invert' : undefined} src={asset(`shared/${(dark && t.darkIcon) || t.icon}.svg`)} width={t.w} height={t.h} alt="" />{t.label}
          </span>
          {skillBadge && <span className="chip-badge"><Ms>award_star</Ms>Skill badge</span>}
        </div>
        <h3 title={title}>{title}</h3>
        {description && <p className="card-desc">{description}</p>}
      </div>
      <div className="card-foot">
        <div className="foot-left">
          {started && <Progress value={progress} />}
          {!started && duration && <span className="duration"><Ms>pace</Ms>{duration}</span>}
          {meta && <span className="card-meta">{meta}</span>}
        </div>
        {!started && <span className="card-go" aria-hidden="true"><Ms>arrow_right_alt</Ms></span>}
      </div>
    </A>
  );
}

// Three columns, then two, then one. rowHeight and gap are in px.
export function CardGrid({ rowHeight = 300, gap = 24, className = '', children }) {
  return <div className={`card-grid ${className}`} style={{ '--row': `${rowHeight}px`, '--gap': `${gap}px` }}>{children}</div>;
}
