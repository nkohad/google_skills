// What every pod shows, wherever it is listed: when it meets, its streak, who is in it
// and how far along they are. Inherits its colors, so it also works on black cards.
import { POD_SIZE, meets, toneOf } from '../data/pods.js';
import { Ms } from './skills.jsx';

export const PodFacts = ({ p }) => (
  <ul className="pod-facts" role="list">
    <li><Ms>schedule</Ms>{meets(p)}</li>
    <li><Ms>mode_heat</Ms>{p.streak ? `${p.streak}-week streak` : 'Starts this week'}</li>
  </ul>
);

// Initials, then an outline for each free spot. stats comes from podStats.
export function PodGroup({ stats: { people, average } }) {
  const others = people.filter(x => x !== 'You');
  const n = people.length, left = POD_SIZE - n;
  return (
    <div className="pod-group">
      <div className="pod-people">
        <div aria-hidden="true">{Array.from({ length: POD_SIZE }, (_, i) => <i key={i} data-tone={others.includes(people[i]) ? toneOf(others, others.indexOf(people[i])) : undefined} className={people[i] === 'You' ? 'you' : people[i] ? 'taken' : ''}>{people[i]}</i>)}</div>
        <span>{n} of {POD_SIZE} members, {left} {left === 1 ? 'spot' : 'spots'} left</span>
      </div>
      {average != null && (
        <div className="pod-progress">
          <div className="card-progress">
            <div className="bar" role="progressbar" aria-label="Average roadmap progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={average}>
              {average > 0 && <div className="bar-fill" style={{ width: `${average}%` }} />}
            </div>
            <span className="percent" aria-hidden="true">{average}%</span>
          </div>
          <span aria-hidden="true">Average roadmap progress</span>
        </div>
      )}
    </div>
  );
}
