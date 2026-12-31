import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  NEWS_CATEGORIES,
  filterNewsItems,
  findNewsItemBySlug,
  normalizeCategory,
} from '../api/newsService.js';
import { formatDisplayDate, isSafeHttpUrl } from '../utils/formatters.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '../..');

const TEST_FIXTURES = [
  {
    newsId: 'NEWS-001',
    slug: 'sample-announcement',
    title: 'Sample Official Circular',
    category: 'Announcement',
    publishedDate: '2026-12-10',
    isPublished: true,
  },
  {
    newsId: 'NEWS-002',
    title: 'Sample Training Update Without Slug',
    category: 'Training',
    publishedDate: '2026-12-12',
    isPublished: true,
  },
  {
    newsId: 'NEWS-003',
    slug: 'draft-item',
    title: 'Unpublished Draft',
    category: 'Announcement',
    publishedDate: '2026-12-13',
    isPublished: false,
  },
];

test('category normalization handles valid, case-insensitive, and invalid categories safely', () => {
  assert.equal(normalizeCategory(null), 'All');
  assert.equal(normalizeCategory(''), 'All');
  assert.equal(normalizeCategory('invalid-category'), 'All');
  assert.equal(normalizeCategory('announcement'), 'Announcement');
  assert.equal(normalizeCategory('  Training '), 'Training');
});

test('filterNewsItems filters published items, handles Announcement category, and sorts newest first', () => {
  const allPublished = filterNewsItems(TEST_FIXTURES, 'All');
  assert.equal(allPublished.length, 2);
  assert.equal(allPublished[0].newsId, 'NEWS-002');
  assert.equal(allPublished[1].newsId, 'NEWS-001');

  const announcements = filterNewsItems(TEST_FIXTURES, 'Announcement');
  assert.equal(announcements.length, 1);
  assert.equal(announcements[0].newsId, 'NEWS-001');

  const emptyCategory = filterNewsItems(TEST_FIXTURES, 'Competition');
  assert.equal(emptyCategory.length, 0);
});

test('findNewsItemBySlug matches published slug or newsId and rejects drafts or invalid slugs', () => {
  assert.equal(findNewsItemBySlug(TEST_FIXTURES, 'sample-announcement')?.newsId, 'NEWS-001');
  assert.equal(findNewsItemBySlug(TEST_FIXTURES, 'NEWS-002')?.newsId, 'NEWS-002');
  assert.equal(findNewsItemBySlug(TEST_FIXTURES, 'draft-item'), null);
  assert.equal(findNewsItemBySlug(TEST_FIXTURES, 'unknown-slug'), null);
  assert.equal(findNewsItemBySlug(TEST_FIXTURES, ''), null);
});

test('Announcement category value and displayed labels are consistent across pages and cards', () => {
  assert.ok(NEWS_CATEGORIES.includes('Announcement'));
  assert.ok(!NEWS_CATEGORIES.includes('Announcements'));

  const homePage = fs.readFileSync(path.join(clientRoot, 'src/pages/HomePage.jsx'), 'utf8');
  assert.ok(homePage.includes('/news?category=Announcement'));

  const newsCard = fs.readFileSync(
    path.join(clientRoot, 'src/components/cards/NewsCard.jsx'),
    'utf8'
  );
  const detailPage = fs.readFileSync(path.join(clientRoot, 'src/pages/NewsDetailPage.jsx'), 'utf8');
  assert.ok(newsCard.includes("=== 'announcement'"));
  assert.ok(detailPage.includes("=== 'announcement'"));
});

test('NewsDetailPage uses page-level headings for unavailable and error states', () => {
  const detailPage = fs.readFileSync(path.join(clientRoot, 'src/pages/NewsDetailPage.jsx'), 'utf8');

  assert.equal((detailPage.match(/titleAs="h1"/g) || []).length, 2);
  assert.ok(detailPage.includes('title="News article unavailable"'));
  assert.ok(detailPage.includes('title="Unable to load news article"'));
});

test('News keeps category filters and gives the empty archive useful visitor links', () => {
  const newsPage = fs.readFileSync(path.join(clientRoot, 'src/pages/NewsPage.jsx'), 'utf8');

  assert.ok(newsPage.includes('NEWS_CATEGORIES.map'));
  assert.ok(newsPage.includes('title={emptyCopy.title}'));
  assert.ok(newsPage.includes('to="/events"'));
  assert.ok(newsPage.includes('to="/about-us"'));
  assert.ok(newsPage.includes('to="/contact-us"'));
  assert.ok(newsPage.includes('No published news or announcements'));
});

test('formatters validate safe HTTP/HTTPS URLs and handle invalid dates', () => {
  assert.equal(formatDisplayDate(''), '');
  assert.equal(formatDisplayDate('not-a-date'), '');
  assert.ok(formatDisplayDate('2026-12-10').includes('2026'));

  assert.equal(isSafeHttpUrl('https://example.com/notice.pdf'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('not-a-url'), false);
});
