import { Link, useParams } from 'react-router-dom';
import { navLabel } from '../components/nav.js';

// Stand-in for pages that have not been moved into this app yet.
export default function Soon() {
  const { page } = useParams();
  return (
    <main id="main" tabIndex={-1} style={{ minHeight: '60vh', padding: '96px 24px', textAlign: 'center' }}>
      <h1 className="headline-large">{navLabel(page) || 'This page'}</h1>
      <p className="body-large" style={{ margin: '16px 0 32px' }}>This page hasn't been added to the prototype yet.</p>
      <Link className="btn btn-filled" to="/">Back to home</Link>
    </main>
  );
}
