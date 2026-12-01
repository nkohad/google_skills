import { useEffect, useState } from 'react';
import { Ms } from '../../components/skills.jsx';
import { toast } from '../../state/store.js';

export async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch { // pages opened straight from disk may not have the clipboard API
    const field = document.createElement('textarea');
    field.value = value;
    field.style.cssText = 'position:fixed;left:-10000px';
    document.body.append(field);
    field.select();
    const ok = document.execCommand('copy');
    field.remove();
    return ok;
  }
}

export default function Copy({ value, label, withText }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 2000);
    return () => clearTimeout(t);
  }, [done]);
  const copy = async () => {
    const ok = await copyText(value);
    setDone(ok);
    toast(ok ? 'Copied' : 'Select the text to copy it manually.');
  };
  return (
    <button type="button" className="copy-button" aria-label={done ? 'Copied' : `Copy ${label}`} onClick={copy}>
      <Ms>{done ? 'check' : 'content_copy'}</Ms>{done ? <span>Copied</span> : withText && <span>Copy</span>}
    </button>
  );
}
