import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { getVisitorIllustration, VISITOR_ILLUSTRATIONS } from '../api/visitorIllustrationData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '../..');

function getJpegDimensions(jpeg) {
  const startOfFrameMarkers = new Set([
    0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf,
  ]);

  for (let offset = 2; offset < jpeg.length;) {
    if (jpeg[offset] !== 0xff) {
      offset += 1;
      continue;
    }

    while (jpeg[offset] === 0xff) offset += 1;
    const marker = jpeg[offset];
    offset += 1;

    if (
      marker === 0x00 ||
      marker === 0xd8 ||
      marker === 0xd9 ||
      (marker >= 0xd0 && marker <= 0xd7)
    ) {
      continue;
    }

    const segmentLength = jpeg.readUInt16BE(offset);
    if (startOfFrameMarkers.has(marker)) {
      return {
        height: jpeg.readUInt16BE(offset + 3),
        width: jpeg.readUInt16BE(offset + 5),
      };
    }

    offset += segmentLength;
  }

  return null;
}

test('visitor artwork resolves to local assets with accurate metadata', () => {
  const illustrations = Object.entries(VISITOR_ILLUSTRATIONS);
  assert.equal(illustrations.length, 14);

  for (const [key, media] of illustrations) {
    const imagePath = path.join(clientRoot, 'public', media.src.slice(1));
    assert.ok(fs.existsSync(imagePath), `Missing illustration for ${key}`);
    assert.ok(media.altText.length > 20, `Missing descriptive alt text for ${key}`);
    assert.doesNotMatch(
      media.altText,
      /AI-generated|\.jpg/i,
      `Unexpected label in alt text for ${key}`
    );
    const [ratioWidth, ratioHeight] = media.aspectRatio.split('/').map(Number);
    assert.equal(ratioWidth / ratioHeight, media.width / media.height);

    if (media.src.endsWith('.svg')) {
      if (key === 'demoProfile') {
        assert.equal(media.caption, '', 'Profile artwork should not add a repeated demo caption');
      } else {
        assert.ok(media.caption.length > 20, `Missing vector description for ${key}`);
      }
      assert.doesNotMatch(media.caption, /\.svg|AI-generated editorial artwork/i);
      const svg = fs.readFileSync(imagePath, 'utf8');
      const viewBox = svg.match(/<svg\b[^>]*viewBox="0 0 ([\d.]+) ([\d.]+)"/);
      assert.ok(viewBox, `Missing SVG viewBox for ${key}`);
      assert.deepEqual(
        { width: Number(viewBox[1]), height: Number(viewBox[2]) },
        { width: media.width, height: media.height },
        `SVG viewBox metadata mismatch for ${key}`
      );
      assert.doesNotMatch(svg, /<script\b|<image\b|(?:href|src)="https?:\/\//i);
      assert.ok(Buffer.byteLength(svg) < 12_000, `${key} SVG is unexpectedly large`);
    } else {
      const jpg = fs.readFileSync(imagePath);
      assert.deepEqual([...jpg.subarray(0, 2)], [0xff, 0xd8], `${key} is not a JPEG`);
      assert.deepEqual(
        getJpegDimensions(jpg),
        { width: media.width, height: media.height },
        `JPEG dimensions metadata mismatch for ${key}`
      );
      assert.equal(media.credit, '', `JPG should use the site-wide notice only for ${key}`);
      assert.doesNotMatch(media.caption, /AI-generated|\.jpg/i, `Duplicate label for ${key}`);
    }
  }
});

test('literal local image paths used by frontend source resolve to public assets', () => {
  const sourceRoot = path.join(clientRoot, 'src');
  const sourceFiles = [];
  const visit = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory() && entry.name !== 'tests') visit(entryPath);
      else if (/\.(?:js|jsx|css|html)$/i.test(entry.name)) sourceFiles.push(entryPath);
    }
  };
  visit(sourceRoot);

  const referencedPaths = new Set();
  for (const sourcePath of sourceFiles) {
    const source = fs.readFileSync(sourcePath, 'utf8');
    for (const match of source.matchAll(
      /(?<![\w.])\/images\/([\w.-]+\.(?:jpe?g|png|svg|webp))/gi
    )) {
      referencedPaths.add(match[1]);
    }
    for (const match of source.matchAll(
      /from\s+['"](\.\/images\/[^'"]+\.(?:jpe?g|png|svg|webp))['"]/gi
    )) {
      const importedPath = path.resolve(path.dirname(sourcePath), match[1]);
      assert.ok(fs.existsSync(importedPath), `Missing imported image: ${match[1]}`);
    }
  }

  for (const filename of referencedPaths) {
    assert.ok(
      fs.existsSync(path.join(clientRoot, 'public', 'images', filename)),
      `Missing public image referenced by frontend source: ${filename}`
    );
  }
});

test('JPG placements use one site-wide illustrative notice with no filename labels', () => {
  const sourceFor = (relativePath) => fs.readFileSync(path.join(clientRoot, relativePath), 'utf8');
  const mediaFrame = sourceFor('src/components/media/MediaFrame.jsx');
  assert.match(mediaFrame, /getVisibleMediaText\(media\?\.caption\)/);
  assert.match(mediaFrame, /getVisibleMediaText\(media\?\.credit\)/);
  assert.match(mediaFrame, /\{caption\}/);
  assert.match(mediaFrame, /\{credit &&/);
  assert.equal((mediaFrame.match(/\{credit &&/g) || []).length, 1);
  const footer = sourceFor('src/components/layout/Footer.jsx');
  assert.equal(
    (footer.match(/Illustrative images; not official association photographs\./g) || []).length,
    1
  );

  for (const relativePath of [
    'src/components/home/HeroSection.jsx',
    'src/components/home/AboutWushuSection.jsx',
    'src/pages/ContactUsPage.jsx',
  ]) {
    const source = sourceFor(relativePath);
    assert.doesNotMatch(source, /AI_ARTWORK_DISCLOSURE|AI-generated editorial artwork/);
    assert.doesNotMatch(source, /wushu-hero-practice\.jpg|taolu-forms-illustration\.jpg/);
  }
});

test('every page illustration is connected to its visitor-facing component', () => {
  const integrations = [
    ['src/components/home/HeroSection.jsx', ['homeHero']],
    ['src/pages/AboutWushuPage.jsx', ['taoluOverviewMedia', 'sandaMedia']],
    [
      'src/components/home/AboutWushuSection.jsx',
      ["taolu: 'taoluForms'", "sanda: 'sandaPractice'", 'getVisitorIllustration', '<MediaFrame'],
    ],
    ['src/pages/EventsPage.jsx', ["getVisitorIllustration('events')"]],
    ['src/pages/EventDetailPage.jsx', ["getVisitorIllustration('events')"]],
    ['src/pages/DojosPage.jsx', ["getVisitorIllustration('dojos')"]],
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

  for (const relativePath of [
    'src/pages/NewsPage.jsx',
    'src/pages/NewsDetailPage.jsx',
    'src/pages/AchievementsPage.jsx',
    'src/pages/RecognitionsPage.jsx',
    'src/pages/GalleryPage.jsx',
  ]) {
    const source = fs.readFileSync(path.join(clientRoot, relativePath), 'utf8');
    assert.doesNotMatch(source, /getVisitorIllustration|galleryIllustrations/);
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

test('hero lookup returns the approved right-weighted photograph asset', () => {
  const media = getVisitorIllustration('homeHero');
  assert.equal(media.src, '/images/wushu-hero-practice.jpg');
  assert.ok(media.altText);
  assert.ok(media.caption);
  assert.equal(media.width, 1671);
  assert.equal(media.height, 941);
});

test('Taolu and Sanda homepage cards use the supplied photographic artwork', () => {
  assert.equal(getVisitorIllustration('taoluForms').src, '/images/taolu-forms-illustration.jpg');
  assert.equal(
    getVisitorIllustration('sandaPractice').src,
    '/images/sanda-practice-illustration.jpg'
  );

  const section = fs.readFileSync(
    path.join(clientRoot, 'src/components/home/AboutWushuSection.jsx'),
    'utf8'
  );
  assert.doesNotMatch(section, /AI_ARTWORK_DISCLOSURE|AI-generated editorial artwork/);
  assert.match(section, /decorative/);
  assert.match(section, /imageClassName=.*opacity-45/);
});
