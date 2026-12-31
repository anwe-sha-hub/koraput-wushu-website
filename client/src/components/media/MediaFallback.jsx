export function MediaFallback({
  reason = 'missing-source',
  altText = '',
  decorative = false,
  className = '',
}) {
  const message =
    reason === 'missing-alt'
      ? 'Image description unavailable'
      : reason === 'load-failed'
        ? 'Image could not be loaded'
        : 'Image unavailable';

  return (
    <div
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : altText || message}
      aria-hidden={decorative ? 'true' : undefined}
      className={`flex h-full w-full items-center justify-center bg-surface-container text-on-surface-muted ${className}`}
    >
      <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
        image_not_supported
      </span>
    </div>
  );
}
