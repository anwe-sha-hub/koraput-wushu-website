import { ResponsiveImage } from './ResponsiveImage.jsx';

export function MediaFrame({
  media,
  decorative = false,
  sizes = '(min-width: 1024px) 42vw, 100vw',
  loading = 'lazy',
  fetchPriority,
  className = '',
  frameClassName,
  imageClassName = '',
  captionClassName = '',
  overlay,
}) {
  return (
    <figure
      className={`group overflow-hidden rounded-2xl border border-border-subtle bg-surface-elevated shadow-sm ${className}`}
    >
      <ResponsiveImage
        media={media}
        decorative={decorative}
        sizes={sizes}
        loading={loading}
        fetchPriority={fetchPriority}
        className={frameClassName}
        imageClassName={imageClassName}
      />
      {overlay}
      {!decorative && (media?.caption || media?.credit) && (
        <figcaption
          className={
            captionClassName ||
            'border-t border-border-subtle px-5 py-3 text-xs text-on-surface-muted'
          }
        >
          {media.caption}
          {media.credit && <span className={media.caption ? 'ml-2' : ''}>{media.credit}</span>}
        </figcaption>
      )}
    </figure>
  );
}
