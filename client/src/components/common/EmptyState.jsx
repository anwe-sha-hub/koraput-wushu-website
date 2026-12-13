export function EmptyState({
  title = 'To be confirmed',
  description = 'Official details will be published here once confirmed by the association.',
  icon = 'info',
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border-subtle bg-surface-elevated px-6 py-12 text-center">
      <span
        className="material-symbols-outlined text-[32px] text-terracotta dark:text-turmeric-yellow"
        aria-hidden="true"
      >
        {icon}
      </span>
      <h2 className="font-display text-xl text-on-surface">{title}</h2>
      <p className="max-w-md text-sm leading-relaxed text-on-surface-muted">{description}</p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
