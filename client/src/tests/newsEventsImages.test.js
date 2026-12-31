import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { getDemoNews } from '../api/demo/index.js';
import { DEMO_NEWS } from '../api/demo/news.js';
import { DEMO_EVENTS, DEMO_SUBEVENTS } from '../api/demo/events.js';
import { filterNewsItems, getNewsBySlug } from '../api/newsService.js';
import { getIllustrationMetadataForSource } from '../api/visitorIllustrationData.js';

const testDirectory = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(testDirectory, '../..');
const newsCardSource = fs.readFileSync(
  path.join(clientRoot, 'src/components/cards/NewsCard.jsx'),
  'utf8'
);
const newsCarouselSource = fs.readFileSync(
  path.join(clientRoot, 'src/components/news/NewsDemoCarousel.jsx'),
  'utf8'
);
const newsDetailSource = fs.readFileSync(
  path.join(clientRoot, 'src/pages/NewsDetailPage.jsx'),
  'utf8'
);
const eventCardSource = fs.readFileSync(
  path.join(clientRoot, 'src/components/cards/EventCard.jsx'),
  'utf8'
);
const subEventCardSource = fs.readFileSync(
  path.join(clientRoot, 'src/components/cards/SubEventCard.jsx'),
  'utf8'
);
const eventDetailSource = fs.readFileSync(
  path.join(clientRoot, 'src/pages/EventDetailPage.jsx'),
  'utf8'
);

const IMAGE_ROOT = '/images/';
const imageFile = (src) => path.join(clientRoot, 'public', src.replace(/^\//, ''));

test('demo News images match their subject and adjacent published cards vary', () => {
  const bySlug = Object.fromEntries(DEMO_NEWS.map((article) => [article.slug, article]));

  assert.match(bySlug['demo-only-fictionalville-taolu-showcase'].coverImage, /taolu-forms/);
  assert.match(bySlug['demo-only-beginner-batches-fictionalhill'].coverImage, /dojo-hall/);
  assert.match(
    bySlug['demo-only-fictionalriver-summer-camp-schedule'].coverImage,
    /sanda-practice/
  );
  assert.match(bySlug['demo-only-fictionaltown-open-concludes'].coverImage, /event-platform/);
  assert.match(bySlug['demo-only-fictionalhill-visitor-notice'].coverImage, /sanda-practice/);
  assert.match(bySlug['demo-only-fictitious-registration-window'].coverImage, /dojo-hall/);
  assert.match(bySlug['demo-only-imaginarynagar-forms-workshop'].coverImage, /taolu-forms/);
  assert.match(bySlug['demo-only-fictionalbay-community-note'].coverImage, /koraput-hills/);
  assert.match(bySlug['demo-only-fictionalville-awards-preview'].coverImage, /event-platform/);
  assert.match(bySlug['demo-only-fictionalriver-sanda-clinic'].coverImage, /sanda-practice/);

  const displayed = [...DEMO_NEWS].sort(
    (a, b) => new Date(b.publishedDate) - new Date(a.publishedDate)
  );
  for (let index = 1; index < displayed.length; index += 1) {
    assert.notEqual(
      displayed[index - 1].coverImage,
      displayed[index].coverImage,
      `Adjacent news cards repeat ${displayed[index].coverImage}`
    );
  }
});

test('demo event and sub-event artwork follows discipline and activity', () => {
  const eventsBySlug = Object.fromEntries(DEMO_EVENTS.map((event) => [event.slug, event]));
  assert.match(
    eventsBySlug['demo-only-fictionalville-district-championship'].poster,
    /event-platform/
  );
  assert.match(eventsBySlug['demo-only-fictionalhill-taolu-sanda-camp'].poster, /dojo-hall/);
  assert.match(
    eventsBySlug['demo-only-fictionalriver-friendly-sanda-meet'].poster,
    /sanda-practice/
  );
  assert.match(eventsBySlug['demo-only-imaginarynagar-forms-workshop'].poster, /taolu-forms/);
  assert.match(eventsBySlug['demo-only-fictionalbay-open-platform'].poster, /event-platform/);
  assert.match(eventsBySlug['demo-only-fictionaltown-safety-workshop'].poster, /dojo-hall/);

  for (const subEvent of DEMO_SUBEVENTS) {
    assert.ok(subEvent.posterOrImage, `${subEvent.title} needs an illustrative thumbnail`);
  }
  for (let index = 1; index < DEMO_SUBEVENTS.length; index += 1) {
    assert.notEqual(
      DEMO_SUBEVENTS[index - 1].posterOrImage,
      DEMO_SUBEVENTS[index].posterOrImage,
      `Adjacent sub-event cards repeat ${DEMO_SUBEVENTS[index].posterOrImage}`
    );
  }
});

test('all News, Event, and sub-event image sources resolve to local assets and useful alt text', () => {
  const records = [
    ...DEMO_NEWS.map(({ coverImage }) => coverImage),
    ...DEMO_EVENTS.map(({ coverPhoto, poster }) => coverPhoto || poster),
    ...DEMO_SUBEVENTS.map(({ posterOrImage }) => posterOrImage),
  ].filter(Boolean);

  for (const src of records) {
    assert.ok(src.startsWith(IMAGE_ROOT), `Expected a local image source: ${src}`);
    assert.ok(fs.existsSync(imageFile(src)), `Missing image asset: ${src}`);
    assert.ok(getIllustrationMetadataForSource(src).altText, `Missing image alt text for ${src}`);
  }
});

test('News previews, listings, and details render record-specific images with accessible alt text', () => {
  assert.match(newsCardSource, /<MediaPlaceholder[\s\S]*src=\{coverImage\}[\s\S]*alt=\{imageAlt\}/);
  assert.match(newsCarouselSource, /getIllustrationMetadataForSource\(article\.coverImage\)/);
  assert.match(
    newsDetailSource,
    /getIllustrationMetadataForSource\(article\.coverImage\)\.altText/
  );
});

test('News carousel uses published demo records only', async () => {
  const originalDemoMode = process.env.VITE_DEMO_DATA;
  process.env.VITE_DEMO_DATA = 'true';

  try {
    const carouselArticles = filterNewsItems(getDemoNews());

    assert.equal(carouselArticles.length, 10);
    assert.ok(carouselArticles.every((article) => article.isPublished === true));
    assert.ok(
      carouselArticles.every((article) => article.slug !== 'demo-only-hidden-fictional-news-draft')
    );
    assert.match(newsCarouselSource, /filterNewsItems\(getDemoNews\(\)\)/);
    assert.equal(await getNewsBySlug('demo-only-hidden-fictional-news-draft'), null);
  } finally {
    if (originalDemoMode === undefined) {
      delete process.env.VITE_DEMO_DATA;
    } else {
      process.env.VITE_DEMO_DATA = originalDemoMode;
    }
  }
});

test('Event listings, details, and sub-event cards use image-specific accessible alt text', () => {
  assert.match(eventCardSource, /getIllustrationMetadataForSource\(imageSrc\)\.altText/);
  assert.match(eventDetailSource, /getIllustrationMetadataForSource\(imageSrc\)\.altText/);
  assert.match(subEventCardSource, /getIllustrationMetadataForSource\(posterOrImage\)\.altText/);
  assert.match(eventCardSource, /<MediaPlaceholder[\s\S]*src=\{imageSrc\}[\s\S]*alt=\{imageAlt\}/);
});
