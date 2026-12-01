// A simulated upload: nothing leaves the browser and files are not read.
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import FlowPage from './FlowPage.jsx';
import { Ms } from '../../components/skills.jsx';
import { getFlow, setFlow, toast, useStore } from '../../state/store.js';

const DOCS = [
  { id: 'Resume', desc: 'Resume: work experience and listed skills', req: true },
  { id: 'Transcript', desc: "Transcript: courses you've taken" },
  { id: 'Syllabi', desc: 'Syllabi: topics and tools covered in your classes' },
  { id: 'Other', desc: 'Other: portfolios, certificates, etc' },
];
export default function Documents() {
  const { docs } = useStore().flow;
  const input = useRef(null);
  const pending = useRef(null);
  const urls = useRef({}); // files picked in this page view only
  const ready = !!docs.Resume;

  const save = (id, name) => setFlow({ docs: { ...getFlow().docs, [id]: name } });
  const upload = id => { pending.current = id; input.current.multiple = id === 'Other'; input.current.value = ''; input.current.click(); };
  const remove = id => {
    const next = { ...docs };
    delete next[id];
    delete urls.current[id];
    setFlow({ docs: next });
    toast('File removed');
  };
  const view = id => (urls.current[id] ? window.open(urls.current[id], '_blank') : toast('Preview is not available for this sample file in the prototype'));
  const picked = e => {
    const files = [...e.target.files];
    add(pending.current, pending.current === 'Other' ? files : files.slice(0, 1));
  };
  // "Other" holds several files. The rest hold one.
  function add(id, files) {
    if (!files.length) return;
    urls.current[id] = URL.createObjectURL(files[files.length - 1]);
    const names = files.map(f => f.name).join(', ');
    const had = getFlow().docs.Other;
    save(id, id === 'Other' && had ? `${had}, ${names}` : names);
  }
  // Dropped files: the first is the resume if it is missing, the rest go by name.
  const drop = e => {
    e.preventDefault();
    for (const f of e.dataTransfer.files) {
      const id = !getFlow().docs.Resume || /resume|\bcv\b/i.test(f.name) ? 'Resume'
        : /transcript/i.test(f.name) ? 'Transcript' : /syllab/i.test(f.name) ? 'Syllabi' : 'Other';
      add(id, [f]);
    }
  };

  const row = d => {
    const f = docs[d.id];
    return (
      <div key={d.id} className={`doc-row${f ? ' done' : ''}`}>
        <Ms className="check">{f ? 'check_circle' : 'radio_button_unchecked'}</Ms>
        <span className="doc-desc body-medium">{d.desc}</span>
        {f ? (
          <>
            <span className="doc-name">{f}</span>
            {d.id === 'Other' && <button className="btn btn-outlined btn-small" onClick={() => upload(d.id)}>Add more</button>}
            <button className="btn btn-outlined btn-small" onClick={() => view(d.id)}>View</button>
            <button className="icon-btn" aria-label={`Delete ${f}`} onClick={() => remove(d.id)}><Ms>delete</Ms></button>
          </>
        ) : <button className="btn btn-outlined btn-small" aria-label={`Upload ${d.id}`} onClick={() => upload(d.id)}>Upload</button>}
      </div>
    );
  };

  return (
    <FlowPage step={2} page="documents">
      <h1>Where are you in your journey right now?</h1>
      <p className="body-large lede">Based on your uploaded documents, your current skill level is analyzed to determine what skills to prioritize in your roadmap.</p>
      <p className="body-large lede secure"><Ms>lock</Ms>Your uploaded files are encrypted and stored securely. They are only used to build your roadmap.</p>
      <section className="flow-card upload-card" aria-labelledby="req-h" onDragOver={e => e.preventDefault()} onDrop={drop}>
        <h2 id="req-h">Upload your resume to see what to learn next.<span className="req" aria-label="required">*</span></h2>
        <div className="doc-list">{DOCS.filter(d => d.req).map(row)}</div>
        <h2 className="more-h">Add more documents to further customize your learning journey.</h2>
        <div className="doc-list">{DOCS.filter(d => !d.req).map(row)}</div>
        <input ref={input} type="file" hidden accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.txt" onChange={picked} />
      </section>
      {!ready && <p className="gate body-medium">Upload your resume to continue.</p>}
      <div className="flow-actions">
        {!ready && <button className="btn btn-text btn-medium" type="button" onClick={() => save('Resume', 'Resume.pdf')}>Use a sample resume</button>}
        <Link className={`btn btn-filled btn-medium${ready ? '' : ' is-disabled'}`} to="/strengths" aria-disabled={!ready}
          onClick={e => { if (!ready) { e.preventDefault(); toast('Upload your resume to continue'); } }}>See my strengths and gaps</Link>
      </div>
    </FlowPage>
  );
}
