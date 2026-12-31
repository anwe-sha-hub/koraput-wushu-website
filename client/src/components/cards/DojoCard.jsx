import { Badge } from '../common/Badge.jsx';

export function DojoCard({ dojo }) {
  const location = typeof dojo.location === 'string' ? dojo.location.trim() : '';

  return (
    <article className="flex h-full min-w-0 flex-col gap-4 rounded-2xl border border-border-subtle bg-surface-elevated p-6 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <span
          className="material-symbols-outlined text-[26px] text-petrol-teal dark:text-turmeric-yellow"
          aria-hidden="true"
        >
          sports_martial_arts
        </span>
        {!dojo.isDemo && <Badge variant="neutral">Training centre</Badge>}
      </div>
      <div>
        <h3 className="font-display text-xl break-words text-on-surface">{dojo.name}</h3>
        {location && <p className="mt-2 text-sm text-on-surface-muted">{location}</p>}
      </div>
    </article>
  );
}
