import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test, { after, before } from 'node:test';
import { fileURLToPath } from 'node:url';
import { getHomePageData, HOME_PREVIEW_LIMIT } from '../api/homeService.js';
import { getNewsList } from '../api/newsService.js';
import { getEventsList } from '../api/eventsService.js';
import { getGalleryAlbumsList } from '../api/galleryService.js';
import { getRecognitionsList } from '../api/recognitionsService.js';
import { getAchievementsList } from '../api/achievementsService.js';
import { getDojosList } from '../api/dojosService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '../..');
const originalFetch = globalThis.fetch;

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

before(() => {
  globalThis.fetch = async (input) => {
    const url = new URL(String(input), 'http://localhost');
    if (url.pathname === '/api/news') {
      return jsonResponse({
        data: {
          items: [],
          categories: ['All', 'Announcement', 'Competition', 'Achievement', 'Training', 'General'],
          activeCategory: 'All',
          hasInvalidFilter: false,
        },
        meta: { total: 0 },
      });
    }
    return jsonResponse({ error: { message: 'Not found' } }, 404);
  };
});

after(() => {
  globalThis.fetch = originalFetch;
});

const homeServiceSource = fs.readFileSync(path.join(clientRoot, 'src/api/homeService.js'), 'utf8');
const homePageSource = fs.readFileSync(path.join(clientRoot, 'src/pages/HomePage.jsx'), 'utf8');
const previewSectionSource = fs.readFileSync(
  path.join(clientRoot, 'src/components/home/PreviewSection.jsx'),
  'utf8'
);
const achievementsSectionSource = fs.readFileSync(
  path.join(clientRoot, 'src/components/home/AchievementsSection.jsx'),
  'utf8'
);
const dojoCardSource = fs.readFileSync(
  path.join(clientRoot, 'src/components/cards/DojoCard.jsx'),
  'utf8'
);
const galleryAlbumCardSource = fs.readFileSync(
  path.join(clientRoot, 'src/components/cards/GalleryAlbumCard.jsx'),
  'utf8'
);
const placeholderSource = fs.readFileSync(
  path.join(clientRoot, 'src/api/homePlaceholderData.js'),
  'utf8'
);

const LIST_SERVICE_NAMES = [
  'getNewsList',
  'getEventsList',
  'getGalleryAlbumsList',
  'getRecognitionsList',
  'getAchievementsList',
  'getDojosList',
];

test('home preview limit is capped at 3 records per section', () => {
  assert.equal(HOME_PREVIEW_LIMIT, 3);
  assert.ok(homeServiceSource.includes('.slice(0, HOME_PREVIEW_LIMIT)'));
});

test('homeService loads every homepage preview from the same async list services', async () => {
  for (const name of LIST_SERVICE_NAMES) {
    assert.ok(homeServiceSource.includes(name), `homeService must reference ${name}`);
  }
  assert.ok(homeServiceSource.includes('Promise.all'));

  const promise = getHomePageData();
  assert.equal(typeof promise.then, 'function');
  const data = await promise;
  assert.equal(typeof data, 'object');

  const listServices = [
    getNewsList,
    getEventsList,
    getGalleryAlbumsList,
    getRecognitionsList,
    getAchievementsList,
    getDojosList,
  ];
  for (const service of listServices) {
    assert.equal(typeof service, 'function');
  }
});

test('getHomePageData returns every preview section as an array capped at HOME_PREVIEW_LIMIT', async () => {
  const data = await getHomePageData();

  const sections = ['news', 'events', 'achievements', 'dojos', 'galleryAlbums', 'recognitions'];
  for (const section of sections) {
    assert.ok(Array.isArray(data[section]), `${section} must be an array`);
    assert.ok(
      data[section].length <= HOME_PREVIEW_LIMIT,
      `${section} must not exceed ${HOME_PREVIEW_LIMIT} records`
    );
  }

  assert.equal(Array.isArray(data.disciplines), true);
  assert.equal(data.disciplines.length, 2);
  assert.equal(data.siteFlags.showPartners, false);
});

test('getHomePageData returns demoAchievements when demo mode is enabled', async () => {
  const previousDemoSetting = process.env.VITE_DEMO_DATA;
  process.env.VITE_DEMO_DATA = 'true';

  try {
    const data = await getHomePageData();
    assert.ok(Array.isArray(data.demoAchievements));
    assert.ok(
      data.demoAchievements.length > 0,
      'demo achievements must be returned when demo mode is on'
    );
    assert.ok(
      data.demoAchievements.every((a) => a.isDemo === true),
      'all demo achievements must be marked isDemo'
    );
  } finally {
    if (previousDemoSetting === undefined) {
      delete process.env.VITE_DEMO_DATA;
    } else {
      process.env.VITE_DEMO_DATA = previousDemoSetting;
    }
  }
});

test('home previews accept gated demo records but exclude fictional achievements', async () => {
  const previousDemoSetting = process.env.VITE_DEMO_DATA;
  process.env.VITE_DEMO_DATA = 'true';

  try {
    const data = await getHomePageData();
    assert.ok(homeServiceSource.includes("getEventsList({ status: 'Upcoming' })"));
    const previewSections = [
      ['news', 'newsId'],
      ['events', 'eventId'],
      ['dojos', 'dojoId'],
      ['galleryAlbums', 'albumId'],
      ['recognitions', 'recordId'],
    ];

    assert.deepEqual(
      data.achievements,
      [],
      'fictional achievements must not enter the verified homepage preview'
    );

    for (const [section, key] of previewSections) {
      assert.ok(data[section].length > 0, `${section} preview should receive demo records`);
      assert.ok(data[section].length <= HOME_PREVIEW_LIMIT);
      assert.ok(
        data[section].every((record) => record[key]),
        `${section} records need ${key}`
      );
    }
    assert.ok(data.events.every((event) => event.status === 'Upcoming'));
    assert.equal(
      data.newsBulletin.length,
      10,
      'bulletin must receive the full published news list'
    );
    assert.ok(data.newsBulletin.every((article) => article.isPublished === true));

    const cardRenderers = [
      ['NewsCard', 'article.slug || article.newsId', 'article={article}'],
      ['EventCard', 'event.eventId', 'event={event}'],
      ['AchievementCard', 'achievement.achievementId', 'achievement={achievement}'],
      ['DojoCard', 'dojo.dojoId', 'dojo={dojo}'],
      ['GalleryAlbumCard', 'album.albumId', 'album={album}'],
      ['RecognitionCard', 'recognition.recordId || recognition.title', 'recognition={recognition}'],
    ];
    for (const [component, key, prop] of cardRenderers) {
      assert.ok(homePageSource.includes(`<${component}`), `Missing ${component} in HomePage`);
      assert.ok(homePageSource.includes(key), `Missing ${key} in ${component} renderer`);
      assert.ok(homePageSource.includes(prop), `Missing ${prop} in ${component} renderer`);
    }
    assert.match(homePageSource, /id="dojos"[\s\S]*?items=\{dojos\}[\s\S]*?renderItems=/);
    assert.match(homePageSource, /id="gallery"[\s\S]*?items=\{galleryAlbums\}[\s\S]*?renderItems=/);

    assert.match(dojoCardSource, /dojo\.name/);
    assert.match(dojoCardSource, /dojo\.location/);
    assert.doesNotMatch(dojoCardSource, /contactPhone|contactPerson|trainingTimings/);
    assert.match(galleryAlbumCardSource, /album\.coverImage/);
    assert.match(galleryAlbumCardSource, /<MediaFrame/);
    assert.match(galleryAlbumCardSource, /album\.title/);
  } finally {
    if (previousDemoSetting === undefined) {
      delete process.env.VITE_DEMO_DATA;
    } else {
      process.env.VITE_DEMO_DATA = previousDemoSetting;
    }
  }
});

test('all list services return empty items so no unverified records are rendered on home', async () => {
  const results = await Promise.all([
    getNewsList(),
    getEventsList(),
    getGalleryAlbumsList(),
    getRecognitionsList(),
    getAchievementsList(),
    getDojosList(),
  ]);

  for (const result of results) {
    assert.ok(Array.isArray(result.items));
    assert.equal(result.items.length, 0);
  }

  const homeData = await getHomePageData();
  const sections = ['news', 'events', 'achievements', 'dojos', 'galleryAlbums', 'recognitions'];
  for (const section of sections) {
    assert.equal(homeData[section].length, 0);
  }
  assert.deepEqual(homeData.newsBulletin, []);
});

test('homePlaceholderData defines no duplicate placeholder arrays for news/events/dojos/gallery/recognitions/achievements', () => {
  for (const array of [
    'news: []',
    'events: []',
    'achievements: []',
    'dojos: []',
    'galleryAlbums: []',
    'recognitions: []',
  ]) {
    assert.ok(!placeholderSource.includes(array), `placeholder must not define ${array}`);
  }
});

test('PreviewSection preserves loading, empty and error-driven states via isLoading prop', () => {
  assert.ok(previewSectionSource.includes('isLoading = false'));
  assert.ok(previewSectionSource.includes('<LoadingState'));
  assert.ok(previewSectionSource.includes('<EmptyState'));
});

test('AchievementsSection uses the public achievement service field names', () => {
  assert.match(achievementsSectionSource, /achievement\.achievementId/);
  assert.match(achievementsSectionSource, /achievement\.competitionLevel/);
  assert.match(achievementsSectionSource, /achievement\.achievementTitle/);
  assert.match(achievementsSectionSource, /achievement\.description/);
  assert.doesNotMatch(achievementsSectionSource, /item\.(?:id|level|title|summary)/);
});

test('HomePage loads asynchronously with retry and renders previews using existing card components', () => {
  assert.ok(homePageSource.includes('getHomePageData'));
  assert.ok(homePageSource.includes('useState'));
  assert.ok(homePageSource.includes('useEffect'));
  assert.ok(homePageSource.includes('<ErrorState'));
  assert.ok(homePageSource.includes('setRetryCount'));

  assert.ok(homePageSource.includes('NewsCard'), 'HomePage must render news via NewsCard');
  assert.ok(homePageSource.includes('EventCard'), 'HomePage must render events via EventCard');
  assert.ok(
    homePageSource.includes('AchievementCard'),
    'HomePage must render achievements via AchievementCard'
  );
  assert.ok(
    homePageSource.includes('RecognitionCard'),
    'HomePage must render recognitions via RecognitionCard'
  );
  assert.ok(homePageSource.includes('DojoCard'));
  assert.ok(homePageSource.includes('GalleryAlbumCard'));
  assert.ok(
    homePageSource.includes('renderItems'),
    'HomePage must pass renderItems to PreviewSection'
  );
});

test('HomePage achievement preview reuses AchievementCard instead of a custom field mapping', () => {
  assert.ok(homePageSource.includes('<AchievementCard'));
  assert.ok(homePageSource.includes('achievement={achievement}'));
  // The legacy per-item field mapping (level / title / summary) must not be used.
  assert.ok(!homePageSource.includes('item.level'));
  assert.ok(!homePageSource.includes('item.title'));
  assert.ok(!homePageSource.includes('item.summary'));
});
