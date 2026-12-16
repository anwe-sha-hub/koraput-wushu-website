import { MediaFrame } from '../media/MediaFrame.jsx';

export function EmptyState({
  title = 'No published content',
  description = 'There is currently no public content available in this section.',
  icon = 'info',
  media,
  action,
  titleAs: Heading = 'h2',
  eyebrow = 'Approved public information',
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface-elevated p-5 shadow-sm sm:p-7">
      <div
        className={`grid items-center gap-5 ${
          media
            ? 'md:grid-cols-[minmax(14rem,0.85fr)_minmax(0,1.15fr)] md:gap-7'
            : 'sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:gap-7'
        }`}
      >
        {media ? (
          <MediaFrame
            media={media}
            className="w-full"
            frameClassName="aspect-[3/2] w-full"
            sizes="(min-width: 1024px) 28vw, 100vw"
          />
        ) : (
          <div
            className="relative mx-auto flex aspect-square w-24 items-center justify-center overflow-hidden rounded-2xl border border-petrol-teal/15 bg-petrol-teal/5 dark:border-turmeric-yellow/20 dark:bg-dark-background sm:w-[6.5rem]"
            aria-hidden="true"
          >
            <span className="absolute inset-2 rounded-xl border border-terracotta/20 dark:border-turmeric-yellow/15" />
            <span className="absolute top-3 left-3 h-1.5 w-1.5 rounded-full bg-terracotta dark:bg-turmeric-yellow" />
            <span className="material-symbols-outlined relative text-[36px] text-petrol-teal dark:text-turmeric-yellow">
              {icon}
            </span>
            <span className="absolute right-3 bottom-3 left-3 h-px bg-gradient-to-r from-transparent via-terracotta/50 to-transparent dark:via-turmeric-yellow/50" />
          </div>
        )}

        <div className={`min-w-0 text-center ${media ? 'md:text-left' : 'sm:text-left'}`}>
          {eyebrow && (
            <p className="mb-1.5 text-[10px] font-semibold tracking-[0.18em] text-terracotta-deep uppercase dark:text-turmeric-yellow">
              {eyebrow}
            </p>
          )}
          <Heading className="font-display text-xl text-on-surface sm:text-2xl">{title}</Heading>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-on-surface-muted">
            {description}
          </p>
          {action && (
            <div
              className={`mt-4 flex flex-wrap justify-center gap-2.5 ${
                media ? 'md:justify-start' : 'sm:justify-start'
              }`}
            >
              {action}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
