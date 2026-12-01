import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Stepper } from './FlowPage.jsx';
import { Ms } from '../../components/skills.jsx';
import { ROLE_NAMES, analyse } from '../../data/roles.js';
import { getFlow, getSavedRoadmaps, upsertRoadmap, useStore } from '../../state/store.js';

const ICONS = {
  'Cloud Engineer': 'cloud', 'Data Analyst': 'query_stats', 'Machine Learning Engineer': 'psychology',
  'Software Engineer': 'code', 'AI Agent Developer': 'smart_toy', 'Security Analyst': 'security',
};
const PATHS = {
  'Cloud Engineer': 'cloud', 'Data Analyst': 'data', 'Machine Learning Engineer': 'ml',
  'Software Engineer': 'swe', 'AI Agent Developer': 'ml', 'Security Analyst': 'sec',
};
const SKILL_ICONS = [
  [/cloud|vertex|kubernetes|container|deploy/, 'cloud'],
  [/sql|dashboard|statistic|data/, 'query_stats'],
  [/machine|learning|model|mlops|prompt|agent/, 'psychology'],
  [/security|incident|siem|risk|iam/, 'security'],
  [/network|linux/, 'lan'],
  [/testing|ci\/cd|git/, 'experiment'],
  [/system design/, 'layers'],
];
const iconFor = name => SKILL_ICONS.find(([re]) => re.test(name.toLowerCase()))?.[1] || 'code';
const HOURS = {
  'Cloud infrastructure (GCP)': 5, 'Kubernetes and containers': 4, 'Infrastructure as code (Terraform)': 4,
  SQL: 3, 'Dashboards (Looker, Tableau)': 4, Statistics: 3,
  'MLOps and model deployment': 5, 'Deep learning frameworks': 6, 'Vertex AI': 3,
  'System design': 6, 'Cloud deployment': 4, 'Testing and CI/CD': 4,
  'Agent frameworks (ADK)': 4, 'Prompt and context design': 3, 'Evaluation of LLM outputs': 3,
  'Cloud security (IAM)': 4, 'Incident response': 4, 'SIEM tooling': 3,
};
const hoursFor = skill => HOURS[skill.name] || 3;
const demandLabel = s => (s.tag === 'high' ? 'High demand' : s.tag === 'standout' ? 'Stands out' : `${s.pct}% demand`);

// One saved roadmap per role. Progress already made on it is kept.
function saveRoadmap(role) {
  const flow = getFlow();
  const { have, learn } = analyse(role);
  const id = 'flow-' + role.toLowerCase().replace(/ /g, '-');
  const saved = getSavedRoadmaps().find(r => r.id === id);
  const now = new Date().toISOString();
  upsertRoadmap({
    stage: 'Exploring', links: [], badges: [], ...saved,
    id, title: role, targetType: 'job', roles: [role], pathId: PATHS[role],
    timeline: flow.timeline,
    uploads: Object.entries(flow.docs).map(([kind, name]) => ({ name, kind })),
    gaps: saved ? saved.gaps : [...learn, ...have].map(s => ({
      skill: s.name, demand: s.pct, status: s.lvl >= 0.5 ? 'Done' : 'To learn', source: 'Resume', hours: hoursFor(s),
    })),
    currentModule: learn[0]?.name, flowAt: now, updatedAt: now,
  });
}

export default function Roadmap() {
  const { flow } = useStore();
  const navigate = useNavigate();
  const role = ROLE_NAMES.includes(flow.role) ? flow.role : 'Cloud Engineer';
  const { have, learn, total } = analyse(role);
  const [open, setOpen] = useState({ 0: true });
  const coverage = total ? Math.round((have.length / total) * 100) : 0;

  useEffect(() => { saveRoadmap(role); }, [role]);

  const meta = [
    ['calendar_today', flow.timeline || 'Flexible timeline'],
    ...(flow.hours ? [['schedule', `${flow.hours} per week`]] : []),
    ['bar_chart', `${learn.length} priority skills`],
    ['schedule', `~${learn.reduce((n, s) => n + hoursFor(s), 0)} estimated hours total`],
    ['settings', `Focus: ${learn.map(s => s.name).join(', ')}`],
  ];

  return (
    <div className="pg-flow pg-roadmap">
      <main id="main" className="roadmap-main flow-main" tabIndex={-1}>
        <div className="roadmap-wrap">
          <Stepper step={4} />
          <section className="roadmap-hero" aria-labelledby="roadmap-title">
            <div className="roadmap-icon" aria-hidden="true"><Ms>{ICONS[role] || 'school'}</Ms></div>
            <div className="roadmap-heading">
              <h1 id="roadmap-title">Your {role} Roadmap</h1>
              <p>A personalized learning path based on the skills you have and the skills employers value for {role} roles.</p>
              <div className="roadmap-meta">{meta.map(([icon, label]) => <span key={label}><Ms>{icon}</Ms>{label}</span>)}</div>
            </div>
          </section>

          <div className="roadmap-layout">
            <section className="roadmap-panel" aria-label="Learning modules">
              <div className="roadmap-line" aria-hidden="true" />
              <div>
                {learn.map((skill, i) => {
                  const level = Math.round(skill.lvl * 100);
                  return (
                    <article key={skill.name} className={`module-card${open[i] ? ' open' : ''}`}>
                      <div className="module-number">{i + 1}</div>
                      <button className="module-header" type="button" aria-expanded={!!open[i]} onClick={() => setOpen({ ...open, [i]: !open[i] })}>
                        <span className={`module-symbol${i === 0 ? ' system' : ''}`}><Ms>{iconFor(skill.name)}</Ms></span>
                        <span className="module-heading">
                          <strong>{skill.name}</strong>
                          <span>Build practical experience for {role} roles · Estimated time: ~{hoursFor(skill)} hours</span>
                        </span>
                        <span className={`module-demand${skill.tag === 'standout' ? ' stands-out' : ''}`}><Ms>star</Ms>{demandLabel(skill)}</span>
                        <span className="module-chevron"><Ms>{open[i] ? 'keyboard_arrow_up' : 'keyboard_arrow_down'}</Ms></span>
                      </button>
                      <div className="module-lessons">
                        <div className="module-detail">
                          <span className="lesson-icon"><Ms>school</Ms></span>
                          <div className="lesson-copy">
                            <strong>Current skill level: {level}%</strong>
                            <span>{skill.pct}% of employers ask for this skill</span>
                            <div className="skill-level-track" role="progressbar" aria-label={`Current level in ${skill.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={level}>
                              <i style={{ width: `${level}%` }} />
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            <aside className="roadmap-sidebar" aria-label="Profile coverage and skills summary">
              <section className="progress-card">
                <div className="progress-head"><h2>Profile Coverage</h2><span>{have.length} of {total} skills ({coverage}%)</span></div>
                <div className="progress-track" role="progressbar" aria-label={`Profile skills coverage: ${have.length} of ${total} skills`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={coverage}>
                  <div id="progress-fill" style={{ width: `${coverage}%` }} />
                </div>
              </section>
              <section className="skills-card">
                <h2>Skills Summary</h2>
                <div className="skills-section">
                  <h3><Ms>check_circle</Ms>Skills you have</h3>
                  <div className="skill-chips">{have.map(s => <span key={s.name}>{s.name}</span>)}</div>
                </div>
                <div className="skills-section skills-build">
                  <h3><Ms>gps_fixed</Ms>Skills to build</h3>
                  <div className="skill-chips">{learn.map(s => <span key={s.name}>{s.name}</span>)}</div>
                </div>
              </section>
              <button className="start-button" type="button" onClick={() => navigate('/course')}>
                <span>Start Module 1: {learn[0]?.name || role}</span><Ms>arrow_forward</Ms>
              </button>
              <Link className="btn btn-outlined btn-medium mentor-link" to="/mentors">Find a mentor</Link>
              <Link className="btn btn-text btn-medium mentor-link" to="/pods">Join a pod</Link>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
