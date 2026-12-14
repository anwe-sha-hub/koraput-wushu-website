import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { FAQS_PLACEHOLDER_ITEMS } from '../api/faqsPlaceholderData.js';
import { getFaqsList } from '../api/faqsService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '../..');

test('FAQ placeholder dataset is empty and service returns an independent copy', async () => {
  assert.equal(FAQS_PLACEHOLDER_ITEMS.length, 0);

  const result = await getFaqsList();
  assert.deepEqual(result.items, []);
  assert.notEqual(result.items, FAQS_PLACEHOLDER_ITEMS);
});

test('FaqsPage includes editorial introduction, loading/error/empty states, and Contact Us CTA', () => {
  const pageSource = fs.readFileSync(path.join(clientRoot, 'src/pages/FaqsPage.jsx'), 'utf8');

  assert.ok(pageSource.includes('Frequently asked questions'));
  assert.ok(pageSource.includes('<LoadingState'));
  assert.ok(pageSource.includes('<ErrorState'));
  assert.ok(pageSource.includes('<EmptyState'));
  assert.ok(pageSource.includes('No approved FAQs published'));
  assert.ok(pageSource.includes('to="/contact-us"'));
});

test('FAQs route is wired and page does not add assumed categories, search, or invented records', () => {
  const appSource = fs.readFileSync(path.join(clientRoot, 'src/App.jsx'), 'utf8');
  const pageSource = fs.readFileSync(path.join(clientRoot, 'src/pages/FaqsPage.jsx'), 'utf8');
  const placeholderSource = fs.readFileSync(
    path.join(clientRoot, 'src/api/faqsPlaceholderData.js'),
    'utf8'
  );

  assert.ok(appSource.includes('path="/faqs"'));
  assert.equal(placeholderSource.includes('question:'), false);
  assert.equal(placeholderSource.includes('answer:'), false);
  assert.equal(pageSource.toLowerCase().includes('search'), false);
  assert.equal(pageSource.includes('topicOrCategory'), false);
});
