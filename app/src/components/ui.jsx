import { Link as RouterLink } from 'react-router-dom';
// Shared UI primitives, shaped to match Playgrounds/shared/shell.css so the
// React screens and the plain-HTML playgrounds read as one product.

export function Icon({ name, size = 20, className = '', filled = false, ...rest }) {
  return (
    <span
      className={`ms ${filled ? 'ms-filled' : ''} ${className}`}
      style={{ fontSize: size }}
      aria-hidden="true"
      {...rest}
    >
      {name}
    </span>
  );
}

const BTN_BASE =
  'state-layer inline-flex items-center justify-center gap-2 rounded-full ' +
  'label-large whitespace-nowrap transition-shadow cursor-pointer ' +
  'disabled:opacity-40 disabled:cursor-not-allowed no-underline';

const BTN_KIND = {
  filled: 'bg-primary text-on-primary hover:elev-1',
  tonal: 'bg-secondary-container text-on-secondary-container',
  outlined: 'bg-transparent text-on-surface-variant shadow-[inset_0_0_0_1px_var(--color-outline-variant)]',
  text: 'bg-transparent text-primary',
  danger: 'bg-transparent text-[var(--color-error)] shadow-[inset_0_0_0_1px_var(--color-outline-variant)]',
};

const BTN_SIZE = {
  small: 'h-9 px-4 text-[13px]',
  medium: 'h-10 px-6',
  large: 'h-14 px-6 text-base',
};

export function Button({
  children,
  kind = 'filled',
  size = 'medium',
  icon,
  trailingIcon,
  as: As = 'button',
  className = '',
  ...rest
}) {
  return (
    <As
      className={`${BTN_BASE} ${BTN_KIND[kind]} ${BTN_SIZE[size]} ${className}`}
      {...(As === 'button' ? { type: rest.type || 'button' } : null)}
      {...rest}
    >
      {icon && <Icon name={icon} size={18} />}
      {children}
      {trailingIcon && <Icon name={trailingIcon} size={18} />}
    </As>
  );
}

export function IconButton({ name, label, size = 20, className = '', ...rest }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`state-layer grid h-10 w-10 place-items-center rounded-full text-on-surface-variant cursor-pointer ${className}`}
      {...rest}
    >
      <Icon name={name} size={size} />
    </button>
  );
}

export function Card({ children, className = '', as: As = 'div', ...rest }) {
  return (
    <As className={`rounded-2xl bg-surface elev-1 ${className}`} {...rest}>
      {children}
    </As>
  );
}

// A bordered, shadowless panel; used for secondary info nested inside a Card.
export function Panel({ children, tone = 'neutral', className = '', ...rest }) {
  const tones = {
    neutral: 'bg-surface border-outline-variant',
    info: 'bg-[var(--color-primary-container)]/45 border-[#c5dafb]',
    positive: 'bg-green-container border-[#ceead6]',
    warn: 'bg-amber-container border-[#fde293]',
    pod: 'bg-purple-container border-[#e9d5f5]',
  };
  return (
    <div className={`rounded-xl border px-4 py-3 ${tones[tone]} ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function Chip({ children, tone = 'neutral', icon, className = '' }) {
  const tones = {
    neutral: 'bg-surface-high text-[#3c4043]',
    info: 'bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]',
    positive: 'bg-green-container text-green-dark',
    warn: 'bg-amber-container text-[#b06000]',
    pod: 'bg-purple-container text-purple',
    outline: 'bg-transparent text-on-surface-variant ring-1 ring-outline-variant',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 label-medium ${tones[tone]} ${className}`}
    >
      {icon && <Icon name={icon} size={14} />}
      {children}
    </span>
  );
}

// Filter pill with a selected state.
export function Pill({ children, selected = false, className = '', ...rest }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`state-layer inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 label-large transition-colors ${
        selected
          ? 'border-primary bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]'
          : 'border-outline-variant bg-surface text-[#3c4043]'
      } ${className}`}
      {...rest}
    >
      {selected && <Icon name="check" size={16} />}
      {children}
    </button>
  );
}

const AV_COLORS = ['#0b57d0', '#188038', '#c5221f', '#7b1fa2', '#e37400', '#00796b', '#3949ab'];

export function Avatar({ initials, size = 48, index = 0, ring = false, className = '' }) {
  return (
    <span
      className={`inline-grid place-items-center rounded-full font-medium text-white ${className}`}
      style={{
        width: size,
        height: size,
        flex: 'none',
        background: AV_COLORS[index % AV_COLORS.length],
        fontSize: Math.max(11, Math.round(size * 0.38)),
        boxShadow: ring ? '0 0 0 2px #fff, 0 0 0 4px var(--color-primary)' : undefined,
      }}
    >
      {initials}
    </span>
  );
}

export function VerifiedBadge({ size = 16 }) {
  return (
    <span className="inline-flex text-primary" title="Verified mentor">
      <Icon name="verified" size={size} filled />
      <span className="sr-only">Verified mentor</span>
    </span>
  );
}

export function Stars({ value, count, size = 16, showValue = true }) {
  const full = Math.round(value);
  return (
    <span className="inline-flex items-center gap-1.5">
      {showValue && <span className="label-medium text-on-surface">{Number(value).toFixed(1)}</span>}
      <span className="inline-flex" role="img" aria-label={`${value} out of 5`}>
        {[0, 1, 2, 3, 4].map(i => (
          <Icon
            key={i}
            name="star"
            size={size}
            filled={i < full}
            className={i < full ? 'text-[#f9ab00]' : 'text-[#bdc1c6]'}
          />
        ))}
      </span>
      {count != null && <span className="body-small text-on-surface-variant">({count})</span>}
    </span>
  );
}

export function ProgressBar({ value, tone = 'primary', height = 8, className = '', label }) {
  const tones = { primary: 'bg-primary', green: 'bg-green', amber: 'bg-[#e37400]' };
  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-surface-highest ${className}`}
      style={{ height }}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label || 'Progress'}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-500 ${tones[tone]}`}
        style={{ width: `${value}%`, transitionTimingFunction: 'var(--ease-md)' }}
      />
    </div>
  );
}

export function Toggle({ checked, onChange, label, id }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center gap-3">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 flex-none cursor-pointer rounded-full transition-colors ${
          checked ? 'bg-primary' : 'bg-surface-highest ring-1 ring-outline'
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-[left] duration-200 ${
            checked ? 'left-6' : 'left-1 bg-outline'
          }`}
          style={{ transitionTimingFunction: 'var(--ease-md)' }}
        />
      </button>
      <span className="body-medium text-on-surface">{label}</span>
    </label>
  );
}

export function SectionTitle({ children, trailing, className = '' }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <h2 className="title-large text-on-surface">{children}</h2>
      {trailing && <div className="ml-auto flex items-center gap-2">{trailing}</div>}
    </div>
  );
}

// Each crumb may be a string (plain text) or { label, to } to make it a link.
// The home icon always goes to Launchpad home.
export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-on-surface-variant">
      <RouterLink
        to="/launchpad"
        aria-label="Launchpad home"
        className="state-layer grid h-7 w-7 place-items-center rounded-full text-on-surface-variant no-underline"
      >
        <Icon name="home" size={18} />
      </RouterLink>
      {items.map((item, i) => {
        const label = typeof item === 'string' ? item : item.label;
        const to = typeof item === 'string' ? null : item.to;
        const last = i === items.length - 1;
        return (
          <span key={label} className="flex items-center gap-2">
            <span aria-hidden="true" className="text-outline-variant">
              /
            </span>
            {to && !last ? (
              <RouterLink to={to} className="body-small text-primary no-underline hover:underline">
                {label}
              </RouterLink>
            ) : (
              <span className="body-small" aria-current={last ? 'page' : undefined}>
                {label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}

export function EmptyState({ icon, title, children }) {
  return (
    <div className="grid place-items-center gap-3 rounded-2xl border border-dashed border-outline-variant px-6 py-12 text-center">
      <Icon name={icon} size={32} className="text-outline" />
      <p className="title-medium text-on-surface">{title}</p>
      {children && <div className="body-medium max-w-md text-on-surface-variant">{children}</div>}
    </div>
  );
}

// Skills a mentor flagged during a session, shown back to the learner.
// Rendering nothing when empty keeps it out of the way until a session happens.
export function FocusAreas({ skills, className = '' }) {
  if (!skills || !skills.length) return null;
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <p className="flex items-center gap-1.5 label-medium text-[var(--color-on-primary-container)]">
        <Icon name="rocket_launch" size={15} className="text-primary" />
        Focus areas from your mentor
      </p>
      <div className="flex flex-wrap gap-2">
        {skills.map(f => (
          <Chip key={f.skill} tone="info" icon="flag">
            {f.skill}
          </Chip>
        ))}
      </div>
    </div>
  );
}
