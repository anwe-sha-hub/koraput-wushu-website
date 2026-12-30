import { useState } from 'react';
import { getMediaFallbackReason } from '../../api/mediaService.js';
import { MediaFallback } from './MediaFallback.jsx';

export function ResponsiveImage({
  media,
  decorative = false,
  sizes = '100vw',
  loading = 'lazy',
  fetchPriority,
  className = '',
  imageClassName = '',
}) {
  const [loadedSrc, setLoadedSrc] = useState('');
  const [failedSrc, setFailedSrc] = useState('');
  const fallbackReason = getMediaFallbackReason(media, failedSrc, decorative);
  const isLoaded = loadedSrc === media?.src;

  return (
    <div
      className={`relative ${className || 'w-full overflow-hidden'}`}
      style={{ aspectRatio: media?.aspectRatio || '4 / 3' }}
      aria-busy={!fallbackReason && !isLoaded}
    >
      {fallbackReason ? (
        <MediaFallback
          reason={fallbackReason}
          altText={decorative ? '' : media?.altText}
          decorative={decorative}
          className="absolute inset-0"
        />
      ) : (
        <>
          {!isLoaded && (
            <div
              className="absolute inset-0 animate-pulse bg-surface-container motion-reduce:animate-none"
              aria-hidden="true"
            />
          )}
          <img
            src={media.src}
            alt={decorative ? '' : media.altText}
            aria-hidden={decorative ? 'true' : undefined}
            width={media.width}
            height={media.height}
            sizes={sizes}
            loading={loading}
            fetchPriority={fetchPriority}
            decoding="async"
            onLoad={() => setLoadedSrc(media.src)}
            onError={() => setFailedSrc(media.src)}
            className={`relative block h-full w-full object-cover object-center transition-opacity duration-200 ${
              isLoaded ? 'opacity-100' : 'opacity-0'
            } ${imageClassName}`}
          />
        </>
      )}
    </div>
  );
}
