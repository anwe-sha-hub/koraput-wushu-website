import { GALLERY_ALBUMS_PLACEHOLDER } from './galleryPlaceholderData.js';
import { isDemoModeEnabled, getDemoGallery } from './demo/index.js';

/**
 * Centralized Gallery data loader for the frontend-only visitor skeleton.
 * Keep this dataset empty until approved album and media contracts are confirmed.
 */
export async function getGalleryAlbumsList() {
  const realItems = [...GALLERY_ALBUMS_PLACEHOLDER];

  const demoItems = isDemoModeEnabled()
    ? getDemoGallery().filter((album) => album.isVisible === true)
    : [];

  return {
    items: [...realItems, ...demoItems],
  };
}
