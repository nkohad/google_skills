import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Stepper } from './FlowPage.jsx';
import { Ms } from '../../components/skills.jsx';
import { LENS_ROLES, labFor, lensRoleFor, slugOf } from '../../data/labs.js';
import { profileOf } from '../../data/roles.js';
import { getFlow, getLabState, getSavedRoadmaps, startModule, upsertRoadmap, useStore, withLabStatus } from '../../state/store.js';

const ICONS = {
  'Cloud Engineer': 'cloud', 'Data Analyst': 'query_stats', 'Machine Learning Engineer': 'psychology',
  'Software Engineer': 'code', 'AI Agent Developer': 'smart_toy', 'Security Analyst': 'security',
  'Product Manager': 'inventory_2', 'Associate Product Manager': 'inventory_2',
};
const PATHS = {
  'Cloud Engineer': 'cloud', 'Data Analyst': 'data', 'Machine Learning Engineer': 'ml',
  'Software Engineer': 'swe', 'AI Agent Developer': 'ml', 'Security Analyst': 'sec',
  'Product Manager': 'pm', 'Associate Product Manager': 'pm',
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

const idFor = role => 'flow-' + role.toLowerCase().replace(/[^a-z0-9]+/g, '-');

// One saved roadmap per role. Progress already made on it is kept, in the current module order.
function saveRoadmap() {
  const flow = getFlow();
  const { role, key, have, learn } = profileOf(flow);
  const id = idFor(role);
  const saved = getSavedRoadmaps().find(r => r.id === id);
  const now = new Date().toISOString();
  const skills = [...learn, ...have];
  const extra = (saved?.gaps || []).filter(g => !skills.some(s => s.name === g.skill)); // flagged by a mentor
  const gaps = skills.map(s => {
    const gap = saved?.gaps.find(g => g.skill === s.name) || { skill: s.name, demand: s.pct, status: s.has ? 'Done' : 'To learn', source: 'Resume', hours: hoursFor(s) };
    const lab = labFor(key, s.name);
    return lab ? withLabStatus(gap, getLabState(lab.id).status) : gap;
  });
  upsertRoadmap({
    stage: 'Exploring', links: [], badges: [], ...saved,
    id, title: role, targetType: 'job', roles: [role], roleKey: key, pathId: PATHS[key] || 'ba',
    timeline: flow.timeline,
    uploads: Object.entries(flow.docs).map(([kind, name]) => ({ name, kind })),
    gaps: [...gaps, ...extra],
    currentModule: learn[0]?.name, flowAt: now, updatedAt: now,
  });
}

const Star = ({ asked, tip }) => asked && <i className="jd-star" role="img" aria-label={tip} title={tip}>★</i>;

export default function Roadmap() {
  const { flow, labs: labState } = useStore();
  const navigate = useNavigate();
  const { role, key, jd, have, learn, total } = profileOf(flow);
  const [open, setOpen] = useState({ 0: true });
  useEffect(() => { saveRoadmap(); }, [role, jd?.text]);

  const labs = learn.map(s => labFor(key, s.name));
  const stateOf = lab => ({ ...getLabState(lab.id), ...labState[lab.id] });
  const completed = labs.filter(lab => lab && stateOf(lab).completed);
  const gaps = getSavedRoadmaps().find(r => r.id === idFor(role))?.gaps || [];
  const statusOf = skill => { const lab = labFor(key, skill.name); return lab ? stateOf(lab).status : 'to-learn'; };
  const ready = learn.filter(s => gaps.find(g => g.skill === s.name)?.status === 'Done');
  const build = learn.filter(s => !ready.includes(s));
  const strong = have.length + ready.length;
  const coverage = total ? Math.round((strong / total) * 100) : 0;

  const next = learn.findIndex((s, i) => !ready.includes(s) && !(labs[i] && stateOf(labs[i]).completed)); // first module not finished
  const nextLab = labs[next];
  const start = () => {
    startModule(idFor(role), learn[next].name);
    navigate(`/course/${slugOf(learn[next].name)}`);
  };
  const tip = `Listed in your ${jd?.company ? `${jd.company} ` : ''}job description`;

  const meta = [
    ['calendar_today', flow.timeline || 'Flexible timeline'],
    ...(flow.hours ? [['schedule', `${flow.hours} per week`]] : []),
    ['bar_chart', `${build.length} priority skills`],
    ['schedule', `~${build.reduce((n, s) => n + hoursFor(s), 0)} estimated hours total`],
    ['settings', `Focus: ${build.map(s => s.name).join(', ')}`],
  ];

  return (
    <div className="pg-flow pg-roadmap">
      <main id="main" className="roadmap-main flow-main" tabIndex={-1}>
        <div className="roadmap-wrap">
          <Stepper step={4} />
          <section className="roadmap-hero" aria-labelledby="roadmap-title">
            <div className="roadmap-icon" aria-hidden="true"><Ms>{ICONS[key] || 'school'}</Ms></div>
            <div className="roadmap-heading">
              <h1 id="roadmap-title">{jd ? `${jd.title} Roadmap` : `Your ${role} Roadmap`}</h1>
              <p>A personalized learning path based on the skills you have and the skills employers value for {role} roles.</p>
              {jd && <p className="jd-key"><i className="jd-star" aria-hidden="true">★</i> Asked for in {jd.company ? `${jd.company}'s` : 'your'} job description</p>}
              <div className="roadmap-meta">{meta.map(([icon, label]) => <span key={label}><Ms>{icon}</Ms>{label}</span>)}
                {jd && <Link className="jd-chip" to="/goals">Tailored to your {jd.company ? `${jd.company} ` : ''}job description · Edit</Link>}
              </div>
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
                      <button className="module-header" type="button" aria-expanded={!!open[i]} onClick={() => setOpen({ ...open, [i]: !open[i] })}>
                        <span className="module-number">{i + 1}</span>
                        <span className={`module-symbol${i === 0 ? ' system' : ''}`}><Ms>{iconFor(skill.name)}</Ms></span>
                        <span className="module-heading">
                          <strong>{skill.name}<Star asked={skill.asked} tip={tip} /></strong>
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
                            <Link className="jd-chip" to={`/course/${slugOf(skill.name)}`}>{labs[i] ? 'Open course and Interview Lens' : 'Open course'}</Link>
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
                <div className="progress-head"><h2>Profile Coverage</h2><span>{strong} of {total} skills ({coverage}%)</span></div>
                <div className="progress-track" role="progressbar" aria-label={`Profile skills coverage: ${strong} of ${total} skills`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={coverage}>
                  <div id="progress-fill" style={{ width: `${coverage}%` }} />
                </div>
              </section>
              <section className="skills-card">
                <h2>Skills Summary</h2>
                <div className="skills-section">
                  <h3><Ms>check_circle</Ms>Skills you have</h3>
                  <div className="skill-chips">{have.map(s => <span key={s.name}>{s.name}<Star asked={s.asked} tip={tip} /></span>)}
                    {ready.map(s => <span key={s.name}>{s.name}<small className="lens-status ready">{statusOf(s) === 'interview-ready' ? 'Interview-ready' : 'Completed'}</small></span>)}</div>
                </div>
                <div className="skills-section skills-build">
                  <h3><Ms>gps_fixed</Ms>Skills to build</h3>
                  <div className="skill-chips">{build.map(s => <span key={s.name}>{s.name}<Star asked={s.asked} tip={tip} />{statusOf(s) === 'needs-help' && <small className="lens-status help">Needs help</small>}</span>)}</div>
                </div>
              </section>
              {next > 0 && <h2 className="lens-next">Next up</h2>}
              {nextLab?.lens && (
                <span className="lens-badge" tabIndex={0}><Ms>visibility</Ms>Interview Lens included for {LENS_ROLES[lensRoleFor(key)]}
                  <span role="tooltip">Interview questions and resume help for this lab, based on your target role.</span></span>
              )}
              {next >= 0 && (
                <button className="start-button" type="button" onClick={start}>
                  <span>Start Module {next + 1}: {learn[next].name}</span><Ms>arrow_forward</Ms>
                </button>
              )}
              {completed.length > 0 && (
                <section className="skills-card lens-completed"><h2>Completed</h2>
                  {completed.map(lab => <Link key={lab.id} to={`/lab/${lab.id}`}><Ms>check_circle</Ms>{lab.title}</Link>)}
                </section>
              )}
              <Link className="btn btn-outlined btn-medium mentor-link" to="/mentors">Find a mentor</Link>
              <Link className="btn btn-text btn-medium mentor-link" to="/pods">Join a pod</Link>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
