import { useEffect, useState } from 'react';
import { onToast } from '../state/store.js';

// Announced politely so screen readers hear the confirmation too.
export default function Toaster() {
  const [items, setItems] = useState([]);

  useEffect(
    () =>
      onToast(item => {
        setItems(list => [...list, item]);
        setTimeout(() => setItems(list => list.filter(i => i.id !== item.id)), 3600);
      }),
    []
  );

  return (
    <div
      role="status"
      aria-live="polite"
      className="lp pointer-events-none fixed inset-x-0 bottom-5 z-[500] flex flex-col items-center gap-2 px-4"
    >
      {items.map(i => (
        <div
          key={i.id}
          className="lp-enter max-w-md rounded-xl bg-[#1f1f1f] px-4 py-3 body-medium text-white elev-2"
        >
          {i.message}
        </div>
      ))}
    </div>
  );
}
