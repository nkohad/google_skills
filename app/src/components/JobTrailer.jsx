// Homepage section: a four-beat storyboard that follows one line of a job
// description to a line on the student's resume. Static for now.
import { A, Ms } from './skills.jsx';

// Example content. The posting is invented.
const BEATS = [
  { title: 'Add the job description', icon: 'description', label: 'Data analyst posting',
    before: <><i className="w80" /><i className="w60" /><i className="w90" /></>,
    thread: 'Use SQL to find trends in sales data',
    after: <><i className="w90" /><i className="w70" /><i className="w80" /></>, look: 'posting' },
  { title: 'Set your timeframe', icon: 'event', label: 'Your timeframe',
    before: <p>Ready in</p>,
    thread: <><strong>3 weeks</strong>6 hours a week</>,
    after: <p>Your path is sized to fit the time you have.</p>, look: 'time' },
  { title: 'Get your path', icon: 'route', label: 'Your roadmap',
    before: <p className="have"><Ms>check_circle</Ms>Spreadsheets, already yours</p>,
    thread: <><strong>SQL</strong>In the job description</>,
    after: <><p className="stop">Data visualization</p><p className="stop">Statistics</p></>, look: 'path' },
  { title: 'Prep with Interview Lens', icon: 'visibility', label: 'After your SQL lab',
    before: <p className="ask">“How would you find which products are losing sales?”</p>,
    thread: 'Used SQL in BigQuery to find products losing sales',
    after: <p>A line for your resume, and an answer for your interview.</p>, look: 'lens' },
];

export default function JobTrailer() {
  return (
    <section className="block job-trailer" id="get-job-ready" aria-labelledby="job-trailer-h">
      <div className="top-matter">
        <h2 id="job-trailer-h" className="display-medium">Start with the job you want</h2>
        <p className="subheader">Add the job description and when you need to be ready. Get a path to the skills it asks for, then use Interview Lens to turn what you practice into answers and resume lines.</p>
      </div>

      <div className="jt-wrap">
        <ol className="jt-beats" role="list">
          {BEATS.map(b => (
            <li key={b.look} className={`jt-beat ${b.look}`}>
              <div className="jt-chip"><span className="chip-type"><Ms>{b.icon}</Ms>{b.label}</span></div>
              <h3>{b.title}</h3>
              <div className="jt-before">{b.before}</div>
              <div className="jt-thread"><span>{b.thread}</span></div>
              <div className="jt-after">{b.after}</div>
            </li>
          ))}
        </ol>
        <p className="jt-note">Example job and results</p>
      </div>

      {/* No `to` until Goals is redesigned. */}
      <A className="btn btn-tonal">Build my roadmap</A>
    </section>
  );
}
