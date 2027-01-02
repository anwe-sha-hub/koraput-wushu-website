import assert from 'node:assert/strict';
import http from 'node:http';
import test, { after, before, beforeEach } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import News, { NEWS_CATEGORIES } from '../src/models/News.js';

const CLIENT_URI = 'http://localhost:5173';
const PUBLIC_KEYS = [
  'newsId',
  'slug',
  'title',
  'summary',
  'articleBody',
  'category',
  'publishedDate',
  'coverImage',
  'authorOrPublisher',
  'sourceOrReference',
].sort();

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

test('GET /api/news returns an envelope with published records sorted newest first', async () => {
  await createArticle({
    newsId: 'NEWS-0001',
    slug: 'older-article',
    title: 'Older',
    publishedDate: new Date('2026-01-01T00:00:00.000Z'),
  });
  await createArticle({
    newsId: 'NEWS-0002',
    slug: 'newer-article',
    title: 'Newer',
    publishedDate: new Date('2026-03-01T00:00:00.000Z'),
  });
  await createArticle({
    newsId: 'NEWS-0003',
    slug: 'draft-article',
    title: 'Draft',
    isPublished: false,
  });
  await createArticle({
    newsId: 'NEWS-0004',
    slug: 'demo-article',
    title: 'Demo',
    isDemo: true,
  });

  const { response, body } = await get('/api/news');

  assert.equal(response.status, 200);
  assert.deepEqual(Object.keys(body).sort(), ['data', 'meta']);
  assert.equal(body.meta.total, 2);
  assert.deepEqual(
    body.data.items.map((item) => item.slug),
    ['newer-article', 'older-article']
  );
  assert.deepEqual(body.data.categories, ['All', ...NEWS_CATEGORIES]);
  assert.equal(body.data.activeCategory, 'All');
  assert.equal(body.data.hasInvalidFilter, false);
  for (const item of body.data.items) {
    assert.deepEqual(Object.keys(item).sort(), PUBLIC_KEYS);
  }
});

test('GET /api/news filters by category case-insensitively and excludes drafts', async () => {
  await createArticle({
    newsId: 'NEWS-0101',
    slug: 'announcement-one',
    category: 'Announcement',
    publishedDate: new Date('2026-02-01T00:00:00.000Z'),
  });
  await createArticle({
    newsId: 'NEWS-0102',
    slug: 'competition-one',
    category: 'Competition',
    publishedDate: new Date('2026-02-02T00:00:00.000Z'),
  });
  await createArticle({
    newsId: 'NEWS-0103',
    slug: 'announcement-draft',
    category: 'Announcement',
    isPublished: false,
  });

  const { response, body } = await get('/api/news?category=announcement');

  assert.equal(response.status, 200);
  assert.equal(body.data.activeCategory, 'Announcement');
  assert.equal(body.meta.total, 1);
  assert.equal(body.data.items[0].slug, 'announcement-one');
  assert.equal(body.data.items[0].category, 'Announcement');
});

test('GET /api/news rejects an invalid category with 400', async () => {
  const { response, body } = await get('/api/news?category=Sports');

  assert.equal(response.status, 400);
  assert.match(body.error.message, /Invalid category/);
  assert.equal(body.data, undefined);
});

test('GET /api/news/:identifier returns the public DTO by slug', async () => {
  const article = await createArticle({
    newsId: 'NEWS-0201',
    slug: 'detail-slug',
    title: 'Detail Title',
    summary: 'Detail summary',
    articleBody: 'First paragraph\n\nSecond paragraph',
    category: 'Training',
    publishedDate: '2026-04-05',
    coverImage: '/images/detail.jpg',
    authorOrPublisher: 'Test Club',
    sourceOrReference: 'https://example.com/source',
  });

  const { response, body } = await get('/api/news/detail-slug');

  assert.equal(response.status, 200);
  assert.deepEqual(body.data, {
    newsId: article.newsId,
    slug: 'detail-slug',
    title: 'Detail Title',
    summary: 'Detail summary',
    articleBody: 'First paragraph\n\nSecond paragraph',
    category: 'Training',
    publishedDate: '2026-04-05',
    coverImage: '/images/detail.jpg',
    authorOrPublisher: 'Test Club',
    sourceOrReference: 'https://example.com/source',
  });
  assert.deepEqual(Object.keys(body.data).sort(), PUBLIC_KEYS);
  assert.equal(body.meta.total, 1);
});

test('GET /api/news/:identifier supports newsId lookup', async () => {
  await createArticle({ newsId: 'NEWS-0301', slug: 'by-news-id', title: 'By ID' });

  const { response, body } = await get('/api/news/NEWS-0301');

  assert.equal(response.status, 200);
  assert.equal(body.data.slug, 'by-news-id');
  assert.equal(body.data.newsId, 'NEWS-0301');
});

test('GET /api/news/:identifier returns 404 for unpublished articles', async () => {
  await createArticle({
    newsId: 'NEWS-0401',
    slug: 'unpublished-article',
    isPublished: false,
  });

  const { response, body } = await get('/api/news/unpublished-article');

  assert.equal(response.status, 404);
  assert.deepEqual(body, { error: { message: 'News article not found.' } });
});

test('GET /api/news/:identifier returns 404 for missing articles', async () => {
  const { response, body } = await get('/api/news/not-found');

  assert.equal(response.status, 404);
  assert.deepEqual(body, { error: { message: 'News article not found.' } });
});

test('GET /api/news/:identifier excludes demo records', async () => {
  await createArticle({ newsId: 'NEWS-0501', slug: 'demo-detail', isDemo: true });

  const { response, body } = await get('/api/news/demo-detail');

  assert.equal(response.status, 404);
  assert.deepEqual(body, { error: { message: 'News article not found.' } });
});

test('News identifiers cannot collide across another article slug and newsId', async () => {
  await createArticle({ newsId: 'NEWS-0601', slug: 'existing-slug' });
  await assert.rejects(
    () => createArticle({ newsId: 'existing-slug', slug: 'other-slug' }),
    (error) => error.name === 'ValidationError' && Boolean(error.errors.newsId)
  );

  await createArticle({ newsId: 'NEWS-0602', slug: 'another-article' });
  await assert.rejects(
    () => createArticle({ newsId: 'NEWS-0603', slug: 'news-0602' }),
    (error) => error.name === 'ValidationError' && Boolean(error.errors.newsId)
  );
});

test('News model validates required fields, categories, plain text, URLs and uniqueness', async () => {
  const base = {
    newsId: 'NEWS-V001',
    slug: 'validation-base',
    title: 'Title',
    articleBody: 'Body',
    category: 'General',
    publishedDate: new Date('2026-01-01T00:00:00.000Z'),
  };

  await assert.rejects(
    () => News.create({ ...base, category: 'Invalid' }),
    (error) => error.name === 'ValidationError' && Boolean(error.errors.category)
  );
  await assert.rejects(
    () => News.create({ ...base, publishedDate: '2026-02-30' }),
    (error) => error.name === 'ValidationError' && Boolean(error.errors.publishedDate)
  );
  await assert.rejects(
    () => News.create({ ...base, slug: 'Invalid Slug' }),
    (error) => error.name === 'ValidationError' && Boolean(error.errors.slug)
  );
  await assert.rejects(
    () => News.create({ ...base, articleBody: '<p>HTML</p>' }),
    (error) => error.name === 'ValidationError' && Boolean(error.errors.articleBody)
  );
  await assert.rejects(
    () => News.create({ ...base, articleBody: '<!-- HTML comment -->' }),
    (error) => error.name === 'ValidationError' && Boolean(error.errors.articleBody)
  );
  await assert.doesNotReject(() =>
    News.create({
      ...base,
      newsId: 'NEWS-V004',
      slug: 'comparison-text',
      articleBody: 'A < B > C',
    })
  );
  await assert.rejects(
    () => News.create({ ...base, coverImage: 'javascript:alert(1)' }),
    (error) => error.name === 'ValidationError' && Boolean(error.errors.coverImage)
  );
  await assert.rejects(
    () =>
      News.create({
        newsId: 'NEWS-V002',
        slug: 'missing-body',
        category: 'General',
        publishedDate: new Date(),
      }),
    (error) => error.name === 'ValidationError' && Boolean(error.errors.articleBody)
  );

  await createArticle({ newsId: 'NEWS-V003', slug: 'unique-article' });
  await assert.rejects(
    () => createArticle({ newsId: 'NEWS-V003', slug: 'other-article' }),
    /E11000|duplicate key/
  );
  await assert.rejects(
    () => createArticle({ newsId: 'NEWS-V004', slug: 'unique-article' }),
    /E11000|duplicate key/
  );
});

test('news server errors are logged without exposing details in HTTP responses', async () => {
  const originalFind = News.find;
  const originalFindOne = News.findOne;
  const originalConsoleError = console.error;
  const loggedErrors = [];
  News.find = () => {
    throw new Error('private database detail');
  };
  News.findOne = () => {
    throw new Error('private database detail');
  };
  console.error = (...args) => loggedErrors.push(args);

  try {
    const listResult = await get('/api/news');
    const detailResult = await get('/api/news/private-error');

    assert.equal(listResult.response.status, 500);
    assert.deepEqual(listResult.body, { error: { message: 'Unable to load news.' } });
    assert.equal(detailResult.response.status, 500);
    assert.deepEqual(detailResult.body, {
      error: { message: 'Unable to load news article.' },
    });
    assert.equal(JSON.stringify([listResult.body, detailResult.body]).includes('private'), false);
    assert.equal(loggedErrors.length, 2);
    assert.match(loggedErrors[0][0], /Unexpected error while loading news/);
    assert.match(loggedErrors[1][0], /Unexpected error while loading a news article/);
  } finally {
    News.find = originalFind;
    News.findOne = originalFindOne;
    console.error = originalConsoleError;
  }
});

test('News defaults isPublished and isDemo to false', async () => {
  const article = await News.create({
    newsId: 'NEWS-D001',
    slug: 'defaults-article',
    title: 'Defaults',
    articleBody: 'Body',
    category: 'General',
    publishedDate: new Date('2026-01-01T00:00:00.000Z'),
  });

  assert.equal(article.isPublished, false);
  assert.equal(article.isDemo, false);
});
test('News normalizes date-only publishedDate and exposes YYYY-MM-DD', async () => {
  await createArticle({
    newsId: 'NEWS-D002',
    slug: 'date-only-article',
    publishedDate: '2026-07-08',
  });

  const { response, body } = await get('/api/news/date-only-article');

  assert.equal(response.status, 200);
  assert.equal(body.data.publishedDate, '2026-07-08');
});
