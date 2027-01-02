import assert from 'node:assert/strict';
import http from 'node:http';
import test, { after, before, beforeEach } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import News from '../src/models/News.js';

const CLIENT_URI = 'http://localhost:5173';

let mongoServer;
let server;
let baseUrl;
let sequence = 0;

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  server = http.createServer(createApp({ clientUri: CLIENT_URI }));
  await new Promise((resolve) => server.listen(0, resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  sequence = 0;
  await News.deleteMany({});
});

async function createArticle(overrides = {}) {
  sequence += 1;
  return News.create({
    newsId: `NEWS-${String(sequence).padStart(4, '0')}`,
    slug: `article-${sequence}`,
    title: `Article ${sequence}`,
    articleBody: `Body ${sequence}`,
    category: 'General',
    publishedDate: new Date('2026-01-01T00:00:00.000Z'),
    isPublished: true,
    isDemo: false,
    ...overrides,
  });
}

async function get(path) {
  const response = await fetch(`${baseUrl}${path}`);
  return { response, body: await response.json() };
}

test('GET /api/news/:identifier looks up newsId case-insensitively', async () => {
  await createArticle({ newsId: 'NEWS-CASE', slug: 'case-article', title: 'Case' });

  const upper = await get('/api/news/NEWS-CASE');
  const lower = await get('/api/news/news-case');

  assert.equal(upper.response.status, 200);
  assert.equal(upper.body.data.newsId, 'NEWS-CASE');
  assert.equal(lower.response.status, 200);
  assert.equal(lower.body.data.newsId, 'NEWS-CASE');
});

test('GET /api/news excludes published demo records', async () => {
  await createArticle({
    newsId: 'NEWS-PUB',
    slug: 'published-live',
    isPublished: true,
    isDemo: false,
  });
  await createArticle({
    newsId: 'NEWS-DEMO',
    slug: 'published-demo',
    isPublished: true,
    isDemo: true,
  });

  const { response, body } = await get('/api/news');

  assert.equal(response.status, 200);
  assert.equal(body.meta.total, 1);
  assert.equal(body.data.items[0].slug, 'published-live');
});

test('GET /api/news/:identifier returns 404 for a published demo record', async () => {
  await createArticle({
    newsId: 'NEWS-DEMO2',
    slug: 'published-demo-detail',
    isPublished: true,
    isDemo: true,
  });

  const { response, body } = await get('/api/news/published-demo-detail');

  assert.equal(response.status, 404);
  assert.deepEqual(body, { error: { message: 'News article not found.' } });
});

test('GET /api/news/:identifier handles unpublished and demo records independently', async () => {
  await createArticle({
    newsId: 'NEWS-U',
    slug: 'unpublished-only',
    isPublished: false,
    isDemo: false,
  });
  await createArticle({ newsId: 'NEWS-D', slug: 'demo-only', isPublished: true, isDemo: true });

  const unpublished = await get('/api/news/unpublished-only');
  const demo = await get('/api/news/demo-only');

  assert.equal(unpublished.response.status, 404);
  assert.equal(demo.response.status, 404);
});

test('News coverImage rejects protocol-relative URLs and allows valid URLs/paths', async () => {
  const base = {
    newsId: 'NEWS-CI',
    slug: 'cover-image-test',
    title: 'Cover',
    articleBody: 'Body',
    category: 'General',
    publishedDate: new Date('2026-01-01T00:00:00.000Z'),
  };

  await assert.rejects(
    () =>
      News.create({
        ...base,
        newsId: 'NEWS-CI1',
        slug: 'ci-1',
        coverImage: '//example.com/image.jpg',
      }),
    (error) => error.name === 'ValidationError' && Boolean(error.errors.coverImage)
  );
  await assert.rejects(
    () =>
      News.create({ ...base, newsId: 'NEWS-CI2', slug: 'ci-2', coverImage: 'javascript:alert(1)' }),
    (error) => error.name === 'ValidationError' && Boolean(error.errors.coverImage)
  );
  await assert.doesNotReject(() =>
    News.create({
      ...base,
      newsId: 'NEWS-CI3',
      slug: 'ci-3',
      coverImage: 'https://example.com/image.jpg',
    })
  );
  await assert.doesNotReject(() =>
    News.create({ ...base, newsId: 'NEWS-CI4', slug: 'ci-4', coverImage: '/images/local.jpg' })
  );
});

test('News cross-field collision is prevented on document save updates', async () => {
  const article = await createArticle({ newsId: 'NEWS-CF1', slug: 'collision-source' });
  await createArticle({ newsId: 'NEWS-CF2', slug: 'collision-target' });

  article.slug = 'news-cf2';
  await assert.rejects(
    () => article.save(),
    (error) => error.name === 'ValidationError'
  );

  const unchanged = await News.findOne({ newsId: 'NEWS-CF1' }).lean();
  assert.equal(unchanged.slug, 'collision-source');
});

test('GET /api/news handles category casing and whitespace', async () => {
  await createArticle({ newsId: 'NEWS-CAT', slug: 'cat-article', category: 'Announcement' });

  const upper = await get('/api/news?category=ANNOUNCEMENT');
  const spaced = await get('/api/news?category=%20announcement%20');

  assert.equal(upper.response.status, 200);
  assert.equal(upper.body.data.activeCategory, 'Announcement');
  assert.equal(upper.body.meta.total, 1);
  assert.equal(spaced.response.status, 200);
  assert.equal(spaced.body.data.activeCategory, 'Announcement');
  assert.equal(spaced.body.meta.total, 1);
});

test('GET /api/news rejects array category query params with 400', async () => {
  const { response, body } = await get('/api/news?category=Announcement&category=Competition');

  assert.equal(response.status, 400);
  assert.match(body.error.message, /Invalid category/);
  assert.equal(body.data, undefined);
});
