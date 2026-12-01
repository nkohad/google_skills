// What the Interview Lens passed on when the learner said they need help.
import { Link } from 'react-router-dom';
import { Button, Card, Chip, Icon } from './ui.jsx';
import { clearHelpRequest } from '../state/store.js';

export default function HelpRequest({ request: r, onMentors }) {
  if (!r) return null;
  return (
    <Card className="flex flex-wrap items-center gap-4 border-2 border-[var(--color-primary-container)] p-5">
      <Icon name="support_agent" size={24} className="text-primary" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="title-large">You asked for help with {r.skill}</h2>
          <Chip tone="info">From Interview Lens</Chip>
        </div>
        <p className="body-medium text-on-surface-variant">
          {[r.lab, [r.company, r.role].filter(Boolean).join(' '), `${r.reviewed} of ${r.total} questions reviewed`].join(' \u00b7 ')}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {!onMentors && <Button as={Link} to="/mentors">Find a mentor</Button>}
        {!onMentors && <Button as={Link} to="/pods" kind="outlined">Practice with a pod</Button>}
        <Button kind="text" onClick={clearHelpRequest}>Dismiss</Button>
      </div>
    </Card>
  );
}
