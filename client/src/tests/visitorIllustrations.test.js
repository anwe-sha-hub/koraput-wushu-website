import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { getVisitorIllustration, VISITOR_ILLUSTRATIONS } from '../api/visitorIllustrationData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '../..');

test('visitor illustrations resolve to optimized local SVGs with descriptive metadata', () => {
  const illustrations = Object.entries(VISITOR_ILLUSTRATIONS);
  assert.equal(illustrations.length, 14);

  for (const [key, media] of illustrations) {
    const imagePath = path.join(clientRoot, 'public', media.src.slice(1));
    assert.ok(fs.existsSync(imagePath), `Missing illustration for ${key}`);
    assert.ok(media.altText.length > 20, `Missing descriptive alt text for ${key}`);
    assert.match(media.caption, /illustrat/i, `Missing illustration disclosure for ${key}`);
    assert.match(media.credit, /not an association photograph/i);
    const isProfilePlaceholder = key === 'demoProfile';
    assert.equal(media.width, isProfilePlaceholder ? 480 : 1200);
    assert.equal(media.height, isProfilePlaceholder ? 360 : 800);
    assert.equal(media.aspectRatio, isProfilePlaceholder ? '4 / 3' : '3 / 2');

    const svg = fs.readFileSync(imagePath, 'utf8');
    assert.match(
      svg,
      isProfilePlaceholder
        ? /<svg\b[^>]*viewBox="0 0 480 360"/
        : /<svg\b[^>]*viewBox="0 0 1200 800"/
    );
    assert.doesNotMatch(svg, /<script\b|<image\b|(?:href|src)="https?:\/\//i);
    assert.ok(Buffer.byteLength(svg) < 12_000, `${key} SVG is unexpectedly large`);
  }
});

test('every page illustration is connected to its visitor-facing component', () => {
  const integrations = [
    ['src/components/home/HeroSection.jsx', ['homeHero']],
    ['src/pages/AboutWushuPage.jsx', ['taoluForms', 'sandaPractice']],
    ['src/pages/NewsPage.jsx', ["getVisitorIllustration('news')"]],
    ['src/pages/NewsDetailPage.jsx', ["getVisitorIllustration('news')"]],
    ['src/pages/EventsPage.jsx', ["getVisitorIllustration('events')"]],
    ['src/pages/EventDetailPage.jsx', ["getVisitorIllustration('events')"]],
    ['src/pages/AchievementsPage.jsx', ["getVisitorIllustration('achievements')"]],
    ['src/pages/DojosPage.jsx', ["getVisitorIllustration('dojos')"]],
    ['src/pages/GalleryPage.jsx', ['galleryTaolu', 'gallerySanda', 'galleryTraining']],
    ['src/pages/RecognitionsPage.jsx', ["getVisitorIllustration('recognitions')"]],
    ['src/components/home/AssociationIntroSection.jsx', ["getVisitorIllustration('koraputHills')"]],
    ['src/pages/AboutUsPage.jsx', ["getVisitorIllustration('koraputHills')"]],
    ['src/pages/ContactUsPage.jsx', ["getVisitorIllustration('koraputWaterfall')"]],
    ['src/components/news/NewsDemoCarousel.jsx', ['getDemoNews', 'isDemoModeEnabled']],
  ];

  for (const [relativePath, markers] of integrations) {
    const source = fs.readFileSync(path.join(clientRoot, relativePath), 'utf8');
    for (const marker of markers) {
      assert.ok(source.includes(marker), `${relativePath} does not use ${marker}`);
    }
  }

  const emptyStateSource = fs.readFileSync(
    path.join(clientRoot, 'src/components/common/EmptyState.jsx'),
    'utf8'
  );
  assert.match(emptyStateSource, /media\s*&&|media\s*\?/);
  assert.ok(emptyStateSource.includes('<MediaFrame'));

  const memberCardSource = fs.readFileSync(
    path.join(clientRoot, 'src/components/cards/MemberCard.jsx'),
    'utf8'
  );
  assert.ok(memberCardSource.includes('<ResponsiveImage'));
});

test('illustration lookup returns normalized local image metadata', () => {
  const media = getVisitorIllustration('homeHero');
  assert.equal(media.src, '/images/wushu-hero-training.svg');
  assert.ok(media.altText);
  assert.ok(media.caption);
  assert.equal(media.width, 1200);
  assert.equal(media.height, 800);
});
