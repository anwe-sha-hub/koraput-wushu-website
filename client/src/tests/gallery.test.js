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
  delete process.env.VITE_DEMO_DATA;
  assert.equal(GALLERY_ALBUMS_PLACEHOLDER.length, 0);

  const result = await getGalleryAlbumsList();
  assert.equal(result.items.length, 0);
});

test('gallery demo service returns seven usable albums with varied media', async () => {
  process.env.VITE_DEMO_DATA = 'true';
  const result = await getGalleryAlbumsList();
  delete process.env.VITE_DEMO_DATA;

  assert.equal(result.items.length, 7);
  assert.ok(result.items.every((album) => album.isDemo && album.isVisible));
  assert.ok(result.items.every((album) => album.mediaCount > 0));
  assert.ok(result.items.some((album) => album.mediaType === 'photo'));
  assert.ok(result.items.some((album) => album.mediaType === 'video'));
  assert.equal(new Set(result.items.map((album) => album.coverImage)).size, 7);
  assert.deepEqual(
    result.items.map((album) => path.basename(album.coverImage)),
    [
      'taolu-forms-illustration.jpg',
      'sanda-practice-illustration.jpg',
      'koraput-hills-landscape.jpg',
      'event-platform-illustration.jpg',
      'dojo-hall-illustration.jpg',
      'koraput-waterfall-illustration.jpg',
      'wushu-hero-practice.jpg',
    ]
  );

  for (const album of result.items) {
    const assetPath = path.join(clientRoot, 'public', album.coverImage.slice(1));
    assert.ok(fs.existsSync(assetPath), `Missing gallery thumbnail for ${album.title}`);
  }
});

test('GalleryPage uses shared loading, error and empty states', () => {
  const pageSource = fs.readFileSync(path.join(clientRoot, 'src/pages/GalleryPage.jsx'), 'utf8');

  assert.ok(pageSource.includes('<LoadingState'));
  assert.ok(pageSource.includes('<ErrorState'));
  assert.ok(pageSource.includes('<EmptyState'));
  assert.ok(pageSource.includes('title="No approved gallery albums"'));
  assert.ok(pageSource.includes('to="/contact-us"'));
  assert.match(pageSource, /state\.items\.map\(\(album\)/);
  assert.ok(pageSource.includes('<GalleryAlbumCard'));
  assert.match(pageSource, /state\.items\.length > 0/);

  const cardSource = fs.readFileSync(
    path.join(clientRoot, 'src/components/cards/GalleryAlbumCard.jsx'),
    'utf8'
  );
  assert.ok(cardSource.includes('<MediaFrame'));
  assert.ok(cardSource.includes('album.mediaCount'));
  assert.ok(cardSource.includes('normalizeMediaAsset'));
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
