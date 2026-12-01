import { Link } from 'react-router-dom';
import { useStore } from '../../state/store.js';
import { Ms } from '../../components/skills.jsx';

const STEPS = [['Goals and timeline', '/goals'], ['Your documents', '/documents'], ['Strengths and gaps', '/strengths'], ['Roadmap', '/roadmap']];

export function Stepper({ step }) {
  const { docs } = useStore().flow;
  return (
    <div><ol className="flow-steps" aria-label="Progress">
      {STEPS.map(([label, to], i) => {
        const n = i + 1;
        return (
          <li key={to} className={n < step ? 'done' : n === step ? 'current' : ''} aria-current={n === step ? 'step' : undefined}>
            {n > 2 && n > step && !docs.Resume
              ? <a aria-disabled="true"><span className="dot">{n}</span>{label}</a>
              : <Link to={to}><span className="dot">{n < step ? <Ms>check</Ms> : n}</span>{label}</Link>}
          </li>
        );
      })}
    </ol></div>
  );
}

export default function FlowPage({ step, page, wide, children }) {
  return (
    <div className={`pg-flow pg-${page}`}>
      <main id="main" tabIndex={-1} className="flow-main">
        <div className={`flow-wrap${wide ? ' wide' : ''}`}><Stepper step={step} />{children}</div>
      </main>
    </div>
  );
}
