// The Roadmap logo, unrolled: each bar is a skill, climbing from you to the job.
// Geometry is the logo's own (4-unit bars, 2-unit steps, .5 fillets), scaled.
import { Ms } from './skills.jsx';

const W = 320, H = 36, U = H / 4, STEP = 2 * U, MAX = 7;
const ICON = { have: 'check_circle', stop: 'radio_button_unchecked', later: 'schedule', gap: 'search' };
const NOTE = { have: 'you have this', stop: 'on your roadmap', later: 'if you have more time', gap: 'no match yet' };

function silhouette(n) {
  const bar = W - STEP * (n - 1), R = 2 * U, f = U / 2;
  const left = i => STEP * (n - 1 - i) + R, right = i => STEP * (n - 1 - i) + bar - R; // cap centers of bar i, from the top
  let d = `M${left(0)} 0H${right(0)}`;
  for (let i = 0; i < n; i++) {
    const y = H * (i + 1);
    d += `A${R} ${R} 0 0 1 ${right(i)} ${y}`;
    if (i < n - 1) d += `A${f} ${f} 0 0 0 ${right(i + 1) + 1.6 * U} ${y + .8 * U}`;
  }
  // the bottom edge, then back up the left side
  d += `H${left(n - 1)}`;
  for (let i = n - 1; i >= 0; i--) {
    const y = H * i;
    d += `A${R} ${R} 0 0 1 ${left(i)} ${y}`;
    if (i > 0) d += `A${f} ${f} 0 0 0 ${left(i - 1) - 1.6 * U} ${y - .8 * U}`;
  }
  return { d: `${d}Z`, bar };
}

export default function RoadMap({ goal, skills }) {
  const shown = skills.length > MAX ? skills.slice(0, MAX - 1) : skills;
  const more = skills.length - shown.length;
  // bottom to top: you, the skills in order, the job
  const rows = [
    { key: 'you', label: 'You, today', icon: 'person', state: 'you' },
    ...shown.map(s => ({ key: s.id, label: s.label, icon: ICON[s.state], state: s.state, note: NOTE[s.state] })),
    ...(more > 0 ? [{ key: 'more', label: `${more} more skills`, icon: 'more_horiz', state: 'more' }] : []),
    ...(shown.length ? [] : [1, 2, 3].map(i => ({ key: i, label: '', state: 'empty' }))),
    { key: 'goal', label: goal || 'The job you want', icon: 'flag', state: goal ? 'goal' : 'goal-empty' },
  ];
  const n = rows.length, { d, bar } = silhouette(n);
  return (
    <div className="map-road" style={{ width: W, height: H * n }}>
      <svg width={W} height={H * n} aria-hidden="true"><path d={d} /></svg>
      <ol role="list">
        {rows.map((r, i) => (
          <li key={r.key} className={r.state} aria-hidden={r.state === 'empty' || undefined}
            style={{ width: bar, height: H, transform: `translate(${STEP * i}px, ${H * (n - 1 - i)}px)` }}>
            {r.icon && <Ms>{r.icon}</Ms>}<span className="map-label" title={r.label || undefined}>{r.label}</span>{r.note && <span className="sr-only">, {r.note}</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

const KEY = [['have', 'You have it'], ['stop', 'A stop to take'], ['later', 'If you have more time'], ['gap', 'No match yet']];
export function MapKey({ road }) {
  const used = KEY.filter(([state]) => road.some(s => s.state === state));
  return used.length > 0 && <ul className="rb-key" role="list">{used.map(([state, label]) => <li key={state}><Ms>{ICON[state]}</Ms>{label}</li>)}</ul>;
}
