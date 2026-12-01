// Session + feedback. The left side is what the mentor knows before speaking;
// the right side is structured feedback that writes back into the learner's
// roadmap. That write-back is the loop the whole feature argues for.

import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Avatar, Breadcrumbs, Button, Card, Chip, Icon, Panel, ProgressBar, Stars,
} from '../components/ui.jsx';
import { MENTEES } from '../data/mentors.js';
import { progressOf, saveDraft, sendFeedback, toast, useStore } from '../state/store.js';

const SKILL_OPTIONS = [
  'Communicating impact',
  'Metric tradeoffs',
  'System design depth',
  'Behavioral structure',
  'Exec summary',
];

export default function MentorSession() {
  const { menteeId = 'alex' } = useParams();
  const { roadmap, drafts, helpRequest, shareContext } = useStore();
  const mentee = MENTEES.find(m => m.id === menteeId) || MENTEES[0];

  const draft = drafts[menteeId] || {};
  const [rating, setRating] = useState(draft.rating || 0);
  const [well, setWell] = useState(draft.well || '');
  const [improve, setImprove] = useState(draft.improve || '');
  const [skills, setSkills] = useState(draft.skills || ['Communicating impact', 'Metric tradeoffs']);
  const [recommend, setRecommend] = useState(draft.recommend ?? true);
  const [sent, setSent] = useState(false);

  const pct = mentee.id === 'alex' ? progressOf(roadmap) : mentee.progress;
  const help = mentee.id === 'alex' && shareContext ? helpRequest : null;
  const toggleSkill = s => setSkills(v => (v.includes(s) ? v.filter(x => x !== s) : [...v, s]));

  function submit() {
    sendFeedback({
      menteeId: mentee.id,
      rating,
      well,
      improve,
      skills,
      recommend: recommend ? 'Data Storytelling for Product' : null,
    });
    toast(`Feedback sent. ${skills.length} skill${skills.length === 1 ? '' : 's'} added to ${mentee.name.split(' ')[0]}'s roadmap.`);
    setSent(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4">
      <Breadcrumbs items={['Launchpad', 'Mentor dashboard', 'Session']} />

      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/mentor"
          className="flex items-center gap-1.5 label-large text-primary no-underline hover:underline"
        >
          <Icon name="arrow_back" size={18} />
          Back to dashboard
        </Link>
        <span className="flex-1" />
        <Chip tone="positive">Live now</Chip>
        <Button
          as="a"
          href="https://meet.google.com/"
          target="_blank"
          rel="noopener noreferrer"
          icon="videocam"
        >
          Join Meet
        </Button>
      </div>

      <div>
        <h1 className="display-small">
          {mentee.goal === 'Product Manager' ? 'Mock interview' : 'Session'} with {mentee.name}
        </h1>
        <p className="body-large mt-1 text-on-surface-variant">Thursday, Nov 26 &middot; 6:00 PM ET</p>
      </div>

      {sent && (
        <Panel tone="positive" className="flex items-start gap-3 lp-enter">
          <Icon name="check_circle" size={22} className="mt-0.5 text-green-dark" filled />
          <div>
            <p className="title-small text-green-dark">Feedback sent to {mentee.name}</p>
            <p className="body-small mt-0.5 text-[#3c4043]">
              {skills.length} skill{skills.length === 1 ? '' : 's'} flagged on their roadmap as focus
              areas, and this counts toward your Interview Coach credential.{' '}
              <Link to="/mentor" className="text-primary underline">
                Back to dashboard
              </Link>
            </p>
          </div>
        </Panel>
      )}

      <div className="flex flex-wrap items-start gap-5">
        {/* -------- what the mentor knows -------- */}
        <div className="min-w-0 max-w-[460px] flex-[1_1_380px]">
          <Card className="flex flex-col gap-4 p-6">
            <div className="flex flex-wrap items-center gap-3.5">
              <Avatar initials={mentee.initials} size={56} index={mentee.index} />
              <div className="min-w-0 flex-1">
                <p className="title-large">{mentee.name}</p>
                <p className="body-small text-on-surface-variant">
                  3rd year &middot; Goal: {mentee.goal}
                </p>
              </div>
              <Chip tone="positive">Consented to share</Chip>
            </div>

            <div className="border-t border-surface-highest pt-4">
              <p className="title-small mb-2">Roadmap</p>
              <div className="flex items-center gap-3">
                <ProgressBar value={pct} height={10} label="Mentee roadmap" />
                <span className="label-large text-primary">{pct}%</span>
              </div>
              <p className="mt-1.5 body-small text-on-surface-variant">
                {mentee.goal} path &middot; focus on {mentee.focus}
              </p>
            </div>

            <div>
              <p className="title-small mb-2">Badges earned</p>
              <div className="flex flex-wrap gap-2">
                {(roadmap.badges || []).map(b => (
                  <Chip key={b} tone="warn" icon="workspace_premium">
                    {b}
                  </Chip>
                ))}
              </div>
            </div>

            <div>
              <p className="title-small mb-2">Recent activity</p>
              <ul className="flex flex-col gap-2">
                <li className="flex items-start gap-2 body-small text-[#3c4043]">
                  <Icon name="check_circle" size={15} className="mt-0.5 text-green-dark" />
                  Completed <strong className="font-medium">Evaluating model performance</strong>{' '}
                  &middot; 3 days ago
                </li>
                <li className="flex items-start gap-2 body-small text-[#3c4043]">
                  <Icon name="play_circle" size={15} className="mt-0.5 text-primary" />
                  Started <strong className="font-medium">{mentee.focus}</strong> &middot; 2 days
                  ago, paused twice
                </li>
                <li className="flex items-start gap-2 body-small text-[#3c4043]">
                  <Icon name="forum" size={15} className="mt-0.5 text-on-surface-variant" />
                  Asked the pod about metric tradeoffs &middot; yesterday
                </li>
              </ul>
            </div>

            <Panel tone="info">
              <p className="label-medium text-primary">What they asked for</p>
              {help && (
                <p className="body-medium mt-1 text-[#3c4043]">
                  Help with {help.skill}{help.company ? ` for ${help.company}` : ''}. Finished {help.lab} and reviewed{' '}
                  {help.reviewed} of {help.total} interview questions.
                </p>
              )}
              <p className="body-medium mt-1 italic text-[#3c4043]">
                &ldquo;I can build the model but I freeze when someone asks me which metric matters
                and why. I need to be able to say it out loud in an interview.&rdquo;
              </p>
            </Panel>
          </Card>
        </div>

        {/* -------- feedback form -------- */}
        <div className="min-w-0 flex-[999_1_480px]">
          <Card className="flex flex-col gap-4 p-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="title-large">Session feedback</h2>
              {!sent && drafts[mentee.id] && <Chip icon="check">Draft saved</Chip>}
              <span className="flex-1" />
              <span className="body-small text-on-surface-variant">30:00 elapsed</span>
            </div>

            <fieldset className="flex flex-col gap-2">
              <legend className="title-small mb-1">How did it go?</legend>
              <div className="flex items-center gap-3">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      aria-label={`${n} star${n > 1 ? 's' : ''}`}
                      aria-pressed={rating === n}
                      className="cursor-pointer"
                    >
                      <Icon
                        name="star"
                        size={26}
                        filled={n <= rating}
                        className={n <= rating ? 'text-[#f9ab00]' : 'text-[#bdc1c6]'}
                      />
                    </button>
                  ))}
                </div>
                <span className="body-small text-on-surface-variant">
                  {rating ? `${rating} of 5` : 'Rate the session'}
                </span>
              </div>
            </fieldset>

            <div className="flex flex-col gap-2">
              <label htmlFor="well" className="title-small">
                What they did well
              </label>
              <textarea
                id="well"
                rows={3}
                value={well}
                onChange={e => setWell(e.target.value)}
                placeholder="Be specific. They see this verbatim."
                className="resize-none rounded-xl border border-outline-variant px-3.5 py-3 body-medium outline-none placeholder:text-on-surface-variant focus-visible:border-primary"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="improve" className="title-small">
                What to work on before the next one
              </label>
              <textarea
                id="improve"
                rows={3}
                value={improve}
                onChange={e => setImprove(e.target.value)}
                placeholder="One or two things, not five."
                className="resize-none rounded-xl border border-outline-variant px-3.5 py-3 body-medium outline-none placeholder:text-on-surface-variant focus-visible:border-primary"
              />
            </div>

            <fieldset className="flex flex-col gap-2">
              <legend className="title-small">Flag skills to work on</legend>
              <p className="body-small text-on-surface-variant">
                These appear on their roadmap as focus areas.
              </p>
              <div className="mt-1 flex flex-wrap gap-2">
                {SKILL_OPTIONS.map(s => {
                  const on = skills.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleSkill(s)}
                      aria-pressed={on}
                      className={`state-layer inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 label-medium transition-colors ${
                        on
                          ? 'bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]'
                          : 'bg-surface-high text-[#3c4043]'
                      }`}
                    >
                      {on && <Icon name="check" size={14} />}
                      {s}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="flex flex-col gap-2">
              <p className="title-small">Recommend a next step on Skills</p>
              <button
                type="button"
                onClick={() => setRecommend(v => !v)}
                aria-pressed={recommend}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors ${
                  recommend ? 'border-[#c5dafb] bg-[var(--color-primary-container)]/45' : 'border-outline-variant'
                }`}
              >
                <Icon name="description" size={22} className="text-primary" />
                <span className="min-w-0 flex-1">
                  <span className="block title-small">Data Storytelling for Product</span>
                  <span className="block body-small text-on-surface-variant">
                    Course &middot; 3 hours &middot; fits their roadmap
                  </span>
                </span>
                {recommend && <Chip tone="info" icon="check">Selected</Chip>}
              </button>
              <p className="body-small text-on-surface-variant">
                Recommendations appear in their roadmap, not as a message.
              </p>
            </div>

            <Panel tone="info" className="flex items-start gap-2.5">
              <Icon name="rocket_launch" size={18} className="mt-0.5 text-primary" />
              <p className="body-small text-[#3c4043]">
                Sending this updates <strong className="font-medium">{mentee.name}&rsquo;s roadmap</strong>{' '}
                and counts toward your{' '}
                <strong className="font-medium">Interview Coach</strong> credential.
              </p>
            </Panel>

            <div className="flex flex-wrap gap-3">
              <Button
                kind="outlined"
                onClick={() => {
                  saveDraft(mentee.id, { rating, well, improve, skills, recommend });
                  toast('Draft saved. It will be here when you come back.');
                }}
              >
                Save draft
              </Button>
              <Button onClick={submit} disabled={sent} trailingIcon="arrow_forward" className="flex-1">
                {sent ? 'Feedback sent' : `Send feedback to ${mentee.name.split(' ')[0]}`}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
