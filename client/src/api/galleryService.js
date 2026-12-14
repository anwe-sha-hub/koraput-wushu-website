import { GALLERY_ALBUMS_PLACEHOLDER } from './galleryPlaceholderData.js';

/**
 * Centralized Gallery data loader for the frontend-only visitor skeleton.
 * Keep this dataset empty until approved album and media contracts are confirmed.
 */
export async function getGalleryAlbumsList() {
  return {
    items: [...GALLERY_ALBUMS_PLACEHOLDER],
  };
}
