import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  getMediaFallbackReason,
  getVisibleMediaText,
  normalizeMediaAsset,
} from '../api/mediaService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '../..');

test('media adapter normalizes an imported local image URL and metadata', () => {
  const media = normalizeMediaAsset('/assets/verified-image.hash.jpg', {
    altText: 'An approved association image',
    caption: 'Published image',
    credit: 'Photographer credit',
    width: 1200,
    height: 800,
    aspectRatio: '3 / 2',
  });

  assert.deepEqual(media, {
    src: '/assets/verified-image.hash.jpg',
    altText: 'An approved association image',
    caption: 'Published image',
    credit: 'Photographer credit',
    width: 1200,
    height: 800,
    aspectRatio: '3 / 2',
  });
});

test('media adapter accepts valid remote HTTP and HTTPS image URLs', () => {
  assert.equal(
    normalizeMediaAsset('https://cdn.example.org/media/approved.jpg').src,
    'https://cdn.example.org/media/approved.jpg'
  );
  assert.equal(
    normalizeMediaAsset('http://localhost:4000/media/approved.jpg').src,
    'http://localhost:4000/media/approved.jpg'
  );
  assert.equal(normalizeMediaAsset('javascript:alert(1)').src, '');
  assert.equal(normalizeMediaAsset('//example.org/image.jpg').src, '');
});

test('visible media text never exposes image filenames and keeps genuine captions', () => {
  for (const label of [
    'hero-practice.jpg',
    'Cover image: /images/taolu-forms.svg',
    'Use artwork file.png in the sample card',
  ]) {
    assert.equal(getVisibleMediaText(label), '', `${label} must not be visible`);
  }

  assert.equal(
    getVisibleMediaText('Association team at district event'),
    'Association team at district event'
  );
  assert.equal(getVisibleMediaText('Event cover photograph'), 'Event cover photograph');
});

test('missing source and informative alt text resolve to neutral fallbacks', () => {
  const missingSource = normalizeMediaAsset('', { altText: 'Approved image' });
  assert.equal(getMediaFallbackReason(missingSource), 'missing-source');
  assert.equal(getMediaFallbackReason(normalizeMediaAsset('/assets/image.jpg')), 'missing-alt');

  const fallbackSource = fs.readFileSync(
    path.join(clientRoot, 'src/components/media/MediaFallback.jsx'),
    'utf8'
  );
  assert.ok(fallbackSource.includes("'Image unavailable'"));
  assert.ok(fallbackSource.includes('altText || message'));
});

test('failed image loading selects an accessible fallback state', () => {
  const media = normalizeMediaAsset('/assets/image.jpg', {
    altText: 'Approved image',
  });

  assert.equal(getMediaFallbackReason(media, media.src), 'load-failed');
  const componentSource = fs.readFileSync(
    path.join(clientRoot, 'src/components/media/ResponsiveImage.jsx'),
    'utf8'
  );
  const fallbackSource = fs.readFileSync(
    path.join(clientRoot, 'src/components/media/MediaFallback.jsx'),
    'utf8'
  );
  assert.ok(componentSource.includes('onError={() => setFailedSrc(media.src)}'));
  assert.ok(componentSource.includes('reason={fallbackReason}'));
  assert.ok(fallbackSource.includes('altText || message'));
});

test('responsive image contains missing-image fallbacks within its media frame', () => {
  const componentSource = fs.readFileSync(
    path.join(clientRoot, 'src/components/media/ResponsiveImage.jsx'),
    'utf8'
  );

  assert.match(
    componentSource,
    /className=\{`relative \$\{className \|\| 'w-full overflow-hidden'\}`\}/
  );
  assert.match(componentSource, /className="absolute inset-0"/);
});

test('responsive image provides alt text, intrinsic dimensions, and responsive sizing', () => {
  const media = normalizeMediaAsset('/assets/image.jpg', {
    altText: 'A verified athlete portrait',
    width: 640,
    height: 480,
    aspectRatio: '4 / 3',
  });
  const componentSource = fs.readFileSync(
    path.join(clientRoot, 'src/components/media/ResponsiveImage.jsx'),
    'utf8'
  );

  assert.equal(media.width, 640);
  assert.equal(media.height, 480);
  assert.equal(media.aspectRatio, '4 / 3');
  assert.ok(componentSource.includes("alt={decorative ? '' : media.altText}"));
  assert.ok(componentSource.includes('width={media.width}'));
  assert.ok(componentSource.includes('height={media.height}'));
  assert.ok(componentSource.includes('sizes={sizes}'));
  assert.ok(componentSource.includes('loading={loading}'));
});
