import { useState } from 'react';

export function MediaPlaceholder({
  src,
  alt,
  label,
  caption = 'Approved photography to be confirmed.',
  icon = 'photo_camera',
  accent = 'teal',
  sizes = '(min-width: 1024px) 42vw, 100vw',
  className = '',
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const normalizedSrc = typeof src === 'string' ? src.trim() : '';
  const showImage = Boolean(normalizedSrc) && failedSrc !== normalizedSrc;

  const gradientClass =
    accent === 'terracotta'
      ? 'bg-[radial-gradient(circle_at_top_right,_rgba(198,106,74,0.34),_transparent_58%),linear-gradient(145deg,_#224D51_0%,_#101F22_100%)]'
      : 'bg-[radial-gradient(circle_at_top_right,_rgba(227,185,91,0.28),_transparent_58%),linear-gradient(145deg,_#123F43_0%,_#101F22_100%)]';

  return (
    <figure
      className={`group overflow-hidden rounded-2xl border border-border-subtle bg-surface-elevated shadow-sm ${className}`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-dark-background">
        {showImage ? (
          <img
            src={normalizedSrc}
            alt={alt || caption}
            sizes={sizes}
            loading="lazy"
            decoding="async"
            onError={() => setFailedSrc(normalizedSrc)}
            className="img-zoom-target block h-full w-full object-cover object-center transition-transform duration-500"
          />
        ) : (
          <div
            className={`img-zoom-target flex h-full w-full flex-col items-center justify-center gap-4 p-8 text-center transition-transform duration-500 ${gradientClass}`}
          >
            <span
              className="flex h-16 w-16 items-center justify-center rounded-full border border-turmeric-yellow/40 bg-dark-background/45 text-turmeric-yellow"
              aria-hidden="true"
            >
              <span className="material-symbols-outlined text-[32px]">{icon}</span>
            </span>
            <div className="max-w-xs space-y-1">
              {label && (
                <p className="text-xs font-semibold tracking-widest text-turmeric-tint uppercase">
                  {label}
                </p>
              )}
              <p className="text-xs text-mineral-ivory/80">Media Placeholder</p>
            </div>
          </div>
        )}
      </div>
      <figcaption className="border-t border-border-subtle px-5 py-3 text-xs text-on-surface-muted">
        {caption}
      </figcaption>
    </figure>
  );
}
