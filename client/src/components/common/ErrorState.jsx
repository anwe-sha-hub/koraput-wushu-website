import { Button } from './Button.jsx';

export function ErrorState({
  title = 'Unable to load content',
  description = 'Please try again in a moment.',
  onRetry,
  titleAs: Heading = 'h2',
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-terracotta/40 bg-surface-elevated px-6 py-12 text-center"
    >
      <span
        className="material-symbols-outlined text-[32px] text-terracotta-deep dark:text-terracotta"
        aria-hidden="true"
      >
        error
      </span>
      <Heading className="font-display text-xl text-on-surface">{title}</Heading>
      <p className="max-w-md text-sm leading-relaxed text-on-surface-muted">{description}</p>
      {onRetry && (
        <div className="pt-2">
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}
