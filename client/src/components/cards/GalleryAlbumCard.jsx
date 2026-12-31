import { normalizeMediaAsset } from '../../api/mediaService.js';
import { Badge } from '../common/Badge.jsx';
import { MediaFrame } from '../media/MediaFrame.jsx';

export function GalleryAlbumCard({ album }) {
  const albumTitle = album.title || 'Gallery album';
  const media = normalizeMediaAsset(album.coverImage, {
    altText: `Cover image for ${albumTitle}`,
    width: 1200,
    height: 800,
    aspectRatio: '3 / 2',
  });
  const mediaType = album.mediaType === 'video' ? 'Video album' : 'Photo album';

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface-elevated shadow-sm">
      <MediaFrame
        media={media}
        className="rounded-none border-0 border-b shadow-none"
        frameClassName="aspect-[3/2] w-full"
        sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 100vw"
        loading="eager"
      />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center justify-between gap-3">
          <Badge variant="neutral">{mediaType}</Badge>
          {Number.isInteger(album.mediaCount) && album.mediaCount > 0 && (
            <span className="text-xs text-on-surface-muted">
              {album.mediaCount} {album.mediaType === 'video' ? 'clips' : 'photos'}
            </span>
          )}
        </div>
        <h3 className="font-display text-lg break-words text-on-surface">{albumTitle}</h3>
        {album.description && (
          <p className="text-sm leading-relaxed text-on-surface-muted">{album.description}</p>
        )}
      </div>
    </article>
  );
}
