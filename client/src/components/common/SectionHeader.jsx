export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  as: Heading = 'h2',
  action,
  className = '',
}) {
  const headingSize =
    Heading === 'h1' ? 'text-3xl sm:text-4xl md:text-5xl leading-tight' : 'text-2xl sm:text-3xl';

  return (
    <div className={`flex flex-col justify-between gap-4 md:flex-row md:items-end ${className}`}>
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="mb-2 text-xs font-semibold tracking-widest text-terracotta-deep uppercase dark:text-turmeric-yellow">
            {eyebrow}
          </p>
        )}
        <Heading className={`font-display text-on-surface ${headingSize}`}>{title}</Heading>
        {subtitle && (
          <p className="mt-3 text-base leading-relaxed text-on-surface-muted">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
