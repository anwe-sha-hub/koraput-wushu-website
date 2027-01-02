import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test, { after } from 'node:test';
import { fileURLToPath } from 'node:url';
import { getNewsBySlug, getNewsList, NewsApiError } from '../api/newsService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '../..');

const originalFetch = globalThis.fetch;
const originalDemoMode = process.env.VITE_DEMO_DATA;

after(() => {
  globalThis.fetch = originalFetch;
  if (originalDemoMode === undefined) {
    delete process.env.VITE_DEMO_DATA;
  } else {
    process.env.VITE_DEMO_DATA = originalDemoMode;
  }
});

function setDemoMode(enabled) {
  if (enabled === true) {
    process.env.VITE_DEMO_DATA = 'true';
  } else if (enabled === false) {
    delete process.env.VITE_DEMO_DATA;
  } else {
    process.env.VITE_DEMO_DATA = enabled;
  }
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function productionFetch(handler) {
  setDemoMode(false);
  globalThis.fetch = handler;
}

function demoModeWithoutApi() {
  setDemoMode(true);
  globalThis.fetch = async () => {
    throw new Error('The API must not be called when demo mode is enabled.');
  };
}

test('getNewsList consumes the data/meta envelope and sends a canonical category query', async () => {
  productionFetch(async (input) => {
    assert.equal(String(input), '/api/news?category=Announcement');
    return jsonResponse({
      data: {
        items: [
          {
            _id: 'internal-id',
            isPublished: true,
            isDemo: false,
            newsId: 'NEWS-1001',
            slug: 'real-circular',
            title: 'Real Official Circular',
            summary: 'Official summary',
            articleBody: 'Official body',
            category: 'Announcement',
            publishedDate: '2027-01-01',
            coverImage: '/images/real-circular.jpg',
            authorOrPublisher: 'Koraput District Wushu Association',
            sourceOrReference: 'https://example.com/source',
          },
        ],
        categories: ['All', 'Announcement', 'Competition'],
        activeCategory: 'Announcement',
        hasInvalidFilter: false,
      },
      meta: { total: 1 },
    });
  });

  const result = await getNewsList({ category: 'announcement' });

  assert.equal(result.activeCategory, 'Announcement');
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].slug, 'real-circular');
  assert.equal(result.items[0].isDemo, false);
  assert.equal(result.items[0]._id, undefined);
  assert.equal(result.items[0].isPublished, true);
  assert.deepEqual(result.categories, ['All', 'Announcement', 'Competition']);
  assert.equal(result.hasInvalidFilter, false);
});

test('getNewsList requests all news without a query when no filter is active', async () => {
  productionFetch(async (input) => {
    assert.equal(String(input), '/api/news');
    return jsonResponse({
      data: {
        items: [],
        categories: ['All', 'General'],
        activeCategory: 'All',
        hasInvalidFilter: false,
      },
      meta: { total: 0 },
    });
  });

  const result = await getNewsList({ category: 'all' });

  assert.deepEqual(result.items, []);
  assert.deepEqual(result.categories, ['All', 'General']);
  assert.equal(result.activeCategory, 'All');
});

test('getNewsBySlug resolves both slug and newsId identifiers through the detail endpoint', async () => {
  productionFetch(async (input) => {
    const url = new URL(String(input), 'http://localhost');
    if (url.pathname === '/api/news/detail-slug') {
      return jsonResponse({
        data: {
          newsId: 'NEWS-1002',
          slug: 'detail-slug',
          title: 'Detail Article',
          summary: 'Detail summary',
          articleBody: 'Detail body',
          category: 'Training',
          publishedDate: '2027-01-02',
          coverImage: '/images/detail.jpg',
          authorOrPublisher: 'Association',
          sourceOrReference: '',
        },
        meta: { total: 1 },
      });
    }
    if (url.pathname === '/api/news/NEWS-1002') {
      return jsonResponse({
        data: {
          newsId: 'NEWS-1002',
          slug: 'detail-slug',
          title: 'Detail Article',
          summary: 'Detail summary',
          articleBody: 'Detail body',
          category: 'Training',
          publishedDate: '2027-01-02',
          coverImage: '/images/detail.jpg',
          authorOrPublisher: 'Association',
          sourceOrReference: '',
        },
        meta: { total: 1 },
      });
    }
    return jsonResponse({ error: { message: 'Not found' } }, 404);
  });

  const bySlug = await getNewsBySlug('detail-slug');
  const byId = await getNewsBySlug(' NEWS-1002 ');

  assert.equal(bySlug.slug, 'detail-slug');
  assert.equal(byId.newsId, 'NEWS-1002');
  assert.equal(byId.slug, 'detail-slug');
});

test('getNewsBySlug returns null on 404 and throws on API errors or malformed envelopes', async () => {
  productionFetch(async () => jsonResponse({ error: { message: 'News article not found.' } }, 404));
  assert.equal(await getNewsBySlug('missing-slug'), null);

  productionFetch(async () => jsonResponse({ error: { message: 'Server exploded' } }, 500));
  await assert.rejects(
    () => getNewsBySlug('broken-slug'),
    (error) => {
      assert.ok(error instanceof NewsApiError);
      assert.equal(error.status, 500);
      assert.equal(error.message, 'Server exploded');
      return true;
    }
  );

  productionFetch(async () => jsonResponse({ items: [] }, 200));
  await assert.rejects(
    () => getNewsList(),
    (error) => {
      assert.ok(error instanceof NewsApiError);
      assert.equal(error.status, 0);
      return true;
    }
  );
});

test('demo mode uses local records only and never calls the API', async () => {
  demoModeWithoutApi();

  const result = await getNewsList({ category: 'Announcement' });
  assert.ok(result.items.length > 0);
  assert.ok(result.items.every((item) => item.isDemo === true));
  assert.ok(result.items.every((item) => item.isPublished === true));
  assert.ok(!result.items.some((item) => item.slug === 'demo-only-hidden-fictional-news-draft'));
  assert.equal(await getNewsBySlug('demo-only-hidden-fictional-news-draft'), null);

  const demoArticle = await getNewsBySlug('demo-only-fictionalville-taolu-showcase');
  assert.equal(demoArticle.slug, 'demo-only-fictionalville-taolu-showcase');
  assert.equal(demoArticle.isDemo, true);
});

test('production responses never include demo records', async () => {
  productionFetch(async () =>
    jsonResponse({
      data: {
        items: [
          {
            newsId: 'REAL-1',
            slug: 'real-news',
            title: 'Real Association News',
            summary: 'Real summary',
            articleBody: 'Real body',
            category: 'General',
            publishedDate: '2027-01-01',
            coverImage: '',
            authorOrPublisher: 'Koraput District Wushu Association',
            sourceOrReference: '',
          },
        ],
        categories: ['All', 'General'],
        activeCategory: 'All',
        hasInvalidFilter: false,
      },
      meta: { total: 1 },
    })
  );

  const result = await getNewsList();
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].slug, 'real-news');
  assert.equal(result.items[0].isDemo, false);
});

test('News pages retain loading, error, empty and unavailable states', () => {
  const newsPage = fs.readFileSync(path.join(clientRoot, 'src/pages/NewsPage.jsx'), 'utf8');
  const detailPage = fs.readFileSync(path.join(clientRoot, 'src/pages/NewsDetailPage.jsx'), 'utf8');
  const newsCard = fs.readFileSync(
    path.join(clientRoot, 'src/components/cards/NewsCard.jsx'),
    'utf8'
  );
  const carousel = fs.readFileSync(
    path.join(clientRoot, 'src/components/news/NewsDemoCarousel.jsx'),
    'utf8'
  );

  for (const source of [newsPage, detailPage]) {
    assert.match(source, /<LoadingState/);
    assert.match(source, /<ErrorState/);
    assert.match(source, /<EmptyState/);
  }
  assert.ok(newsPage.includes('state.error'));
  assert.ok(detailPage.includes('title="News article unavailable"'));
  assert.ok(newsCard.includes('article.isDemo'));
  assert.ok(detailPage.includes('article.isDemo'));
  assert.match(carousel, />\s*Demo\s*</);
});
