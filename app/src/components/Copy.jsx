// A copy button, for lab code and Interview Lens.
import { useEffect, useState } from 'react';
import { Ms } from './skills.jsx';

export function Copy({ text, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => { if (!copied) return; const t = setTimeout(() => setCopied(false), 1500); return () => clearTimeout(t); }, [copied]);
  return <button type="button" className="icon-btn" aria-label={copied ? 'Copied' : label} onClick={() => navigator.clipboard?.writeText(text).then(() => setCopied(true), () => {})}><Ms>{copied ? 'check' : 'content_copy'}</Ms></button>;
}
