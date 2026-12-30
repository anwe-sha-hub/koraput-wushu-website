import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { getNewsDetailPath } from '../utils/newsLinks.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '../..');
const bulletinSource = fs.readFileSync(
  path.join(clientRoot, 'src/components/home/NewsBulletin.jsx'),
  'utf8'
);
const cssSource = fs.readFileSync(path.join(clientRoot, 'src/index.css'), 'utf8');
const homeServiceSource = fs.readFileSync(path.join(clientRoot, 'src/api/homeService.js'), 'utf8');
const homePageSource = fs.readFileSync(path.join(clientRoot, 'src/pages/HomePage.jsx'), 'utf8');
const heroSource = fs.readFileSync(
  path.join(clientRoot, 'src/components/home/HeroSection.jsx'),
  'utf8'
);

test('bulletin detail links use the existing published article route safely', () => {
  assert.equal(getNewsDetailPath({ slug: 'sample-notice' }), '/news/sample-notice');
  assert.equal(getNewsDetailPath({ newsId: 'NEWS/123' }), '/news/NEWS%2F123');
  assert.equal(getNewsDetailPath({ title: 'missing identifier' }), '/news');
  assert.match(bulletinSource, /to=\{getNewsDetailPath\(item\)\}/);
});

test('bulletin has published-only, loading, error and empty UI states', () => {
  assert.match(bulletinSource, /item\?\.isPublished === true/);
  assert.match(bulletinSource, /role="status"/);
  assert.match(bulletinSource, /No published news or announcements are available\./);
  assert.match(bulletinSource, /News updates are temporarily unavailable\./);
  assert.match(bulletinSource, /Loading published news/);
  assert.match(
    homeServiceSource,
    /newsBulletin: newsResult\.items\.filter\(\(item\) => item\?\.isPublished === true\)/
  );
});

test('bulletin exposes keyboard pause and motion controls accessibly', () => {
  assert.match(bulletinSource, /role="region"/);
  assert.match(bulletinSource, /aria-label="Published news and announcements/);
  assert.match(bulletinSource, /tabIndex=\{0\}/);
  assert.match(
    bulletinSource,
    /aria-label=\{isPaused \? 'Resume news bulletin' : 'Pause news bulletin'\}/
  );
  assert.match(bulletinSource, /aria-pressed=\{isPaused\}/);
  assert.match(bulletinSource, /aria-hidden=\{duplicate \|\| undefined\}/);
  assert.match(cssSource, /\.news-bulletin-window:hover \.news-bulletin-track/);
  assert.match(cssSource, /\.news-bulletin-window:focus-within \.news-bulletin-track/);
  assert.match(cssSource, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.news-bulletin-copy/);
});

test('homepage keeps organization logos hidden and bulletin above the unchanged Hero', () => {
  const bulletinPosition = homePageSource.indexOf('<NewsBulletin');
  const heroPosition = homePageSource.indexOf('<HeroSection />');

  assert.doesNotMatch(homePageSource, /RecognitionAffiliationStrip/);
  assert.ok(bulletinPosition < heroPosition);
  assert.doesNotMatch(heroSource, /-mt-20/);
  assert.match(bulletinSource, /min-h-16/);
  assert.match(bulletinSource, /whitespace-nowrap/);
});
