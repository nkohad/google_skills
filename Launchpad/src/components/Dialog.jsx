import { useEffect, useRef } from 'react';
import { Icon } from './ui.jsx';

// Modal dialog. The artifact sandbox blocks window.alert and window.confirm,
// so every confirmation in this prototype is built rather than borrowed.
// Closes on Escape and on backdrop click, and returns focus where it started.
export default function Dialog({ open, onClose, title, description, children, footer, width = 'max-w-lg' }) {
  const panel = useRef(null);
  const restoreTo = useRef(null);
  // Callers usually pass an inline arrow, so onClose has a new identity on every
  // render. Keeping it in a ref stops the effect below from tearing down and
  // re-running on each keystroke, which used to pull focus out of any input.
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    restoreTo.current = document.activeElement;
    const onKey = e => {
      if (e.key === 'Escape') closeRef.current();
      if (e.key === 'Tab' && panel.current) {
        const items = panel.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    const t = setTimeout(() => panel.current?.querySelector('button, input, textarea')?.focus(), 30);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimeout(t);
      restoreTo.current?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[300] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/40"
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`lp-enter relative w-full ${width} max-h-[88vh] overflow-y-auto rounded-t-3xl bg-surface p-6 elev-2 sm:rounded-3xl`}
      >
        <div className="mb-4 flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="headline-small text-on-surface">{title}</h2>
            {description && <p className="body-medium mt-1 text-on-surface-variant">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="state-layer -mr-1 grid h-10 w-10 flex-none cursor-pointer place-items-center rounded-full text-on-surface-variant"
          >
            <Icon name="close" size={22} />
          </button>
        </div>

        <div className="flex flex-col gap-4">{children}</div>

        {footer && <div className="mt-6 flex flex-wrap justify-end gap-3">{footer}</div>}
      </div>
    </div>
  );
}
