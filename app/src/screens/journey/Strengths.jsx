import { useState } from 'react';
import { Link } from 'react-router-dom';
import FlowPage from './FlowPage.jsx';
import { Ms } from '../../components/skills.jsx';
import { profileOf } from '../../data/roles.js';
import { useStore } from '../../state/store.js';

const TAGS = { high: ['local_fire_department', 'High demand'], standout: ['star', 'Stands out'] };

export default function Strengths() {
  const { flow } = useStore();
  const { role, jd, have, learn, total } = profileOf(flow);
  const [open, setOpen] = useState(0);
  const docs = Object.keys(flow.docs);
  return (
    <FlowPage step={3} page="strengths" wide>
      <section className="flow-card summary">
        <h1>Target role: <span className="role">{jd?.title || role}</span></h1>
        <p className="headline-small">You already show {have.length} of the {total} skills employers most often ask for.<br />Here's what to focus on next.</p>
        <p className="body-medium src">
          {docs.length ? `Based on uploaded ${docs.map(d => d.toLowerCase()).join(', ')}.` : 'Based on a sample profile.'} Missing something?{' '}
          <Link to="/documents">Add more documents</Link> or <Link to="/goals?edit=1">adjust your target role.</Link>
        </p>
      </section>
      <div className="sg-grid">
        <section className="flow-card" aria-labelledby="learn-h"><h2 id="learn-h">Skills to learn:</h2>
          <div className="learn-list">
            {learn.map((k, i) => {
              const level = Math.round(k.lvl * 100);
              return (
                <div key={k.name} className={`learn-item${i === open ? ' open' : ''}`}>
                  <button className="learn-head" aria-expanded={i === open} onClick={() => setOpen(i === open ? -1 : i)}>
                    <span className="rank">#{i + 1}</span><span className="name">{k.name}{k.asked && <i className="jd-star" role="img" aria-label="Listed in your job description" title="Listed in your job description">★</i>}</span>
                    {TAGS[k.tag] && <span className="tag"><Ms>{TAGS[k.tag][0]}</Ms>{TAGS[k.tag][1]}</span>}
                    <Ms className="chev">expand_more</Ms>
                  </button>
                  <div className="learn-body"><div className="inner" inert={i !== open}>
                    <p className="body-small">{k.pct}% of employers hiring for {role} roles ask for this skill</p>
                    <div className="level"><span className="body-small">Your level:</span>
                      <div className="bar" role="progressbar" aria-label={`Your level in ${k.name}`} aria-valuenow={level} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${level}%` }} /></div></div>
                    <Link className="btn btn-tonal btn-small" to="/soon/catalog">Find {k.name.split(' (')[0]} courses</Link>
                  </div></div>
                </div>
              );
            })}
          </div>
        </section>
        <section className="flow-card" aria-labelledby="have-h"><h2 id="have-h">Skills you have:</h2>
          <div className="have-list">
            {have.map(k => <Link key={k.name} className="have-item" to="/soon/catalog" title={`Explore ${k.name} in the catalog`}><span>{k.name}</span><Ms>open_in_new</Ms></Link>)}
          </div>
        </section>
      </div>
      <div className="flow-actions"><Link className="btn btn-filled btn-medium" to="/roadmap">See my roadmap</Link></div>
    </FlowPage>
  );
}
