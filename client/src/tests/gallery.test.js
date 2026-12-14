import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { GALLERY_ALBUMS_PLACEHOLDER } from '../api/galleryPlaceholderData.js';
import { getGalleryAlbumsList } from '../api/galleryService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '../..');

test('gallery placeholder dataset remains completely empty', async () => {
  assert.equal(GALLERY_ALBUMS_PLACEHOLDER.length, 0);

  const result = await getGalleryAlbumsList();
  assert.equal(result.items.length, 0);
});

test('GalleryPage uses shared loading, error and empty states', () => {
  const pageSource = fs.readFileSync(path.join(clientRoot, 'src/pages/GalleryPage.jsx'), 'utf8');

  assert.ok(pageSource.includes('<LoadingState'));
  assert.ok(pageSource.includes('<ErrorState'));
  assert.ok(pageSource.includes('<EmptyState'));
  assert.ok(pageSource.includes('title="No approved gallery albums"'));
  assert.ok(pageSource.includes('to="/contact-us"'));
});

test('Gallery route remains wired and unapproved media contracts are not implemented', () => {
  const appSource = fs.readFileSync(path.join(clientRoot, 'src/App.jsx'), 'utf8');
  const pageSource = fs.readFileSync(path.join(clientRoot, 'src/pages/GalleryPage.jsx'), 'utf8');
  const placeholderSource = fs.readFileSync(
    path.join(clientRoot, 'src/api/galleryPlaceholderData.js'),
    'utf8'
  );

  assert.ok(appSource.includes('path="/gallery"'));
  assert.equal(placeholderSource.includes('albumId'), false);
  assert.equal(placeholderSource.includes('mediaType'), false);

  const forbiddenTerms = [
    'GalleryLightbox',
    'AlbumDetailPage',
    'lh3.googleusercontent',
    'wushu-traditional-weapons-rack',
    'permissionStatus',
    'permission_status',
    'sourceCredit',
    'source_credit',
  ];

  for (const term of forbiddenTerms) {
    assert.equal(pageSource.includes(term), false);
  }
});
