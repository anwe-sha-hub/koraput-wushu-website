import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { CONTACT_PLACEHOLDER_ITEMS } from '../api/contactPlaceholderData.js';
import { getContactChannelsList } from '../api/contactService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '../..');

test('contact placeholder dataset remains completely empty', async () => {
  delete process.env.VITE_DEMO_DATA;
  assert.equal(CONTACT_PLACEHOLDER_ITEMS.length, 0);

  const result = await getContactChannelsList();
  assert.equal(result.items.length, 0);
});

test('fictional contact channels appear only when demo mode is enabled', async () => {
  process.env.VITE_DEMO_DATA = 'true';
  const demoResult = await getContactChannelsList();
  assert.equal(demoResult.items.length, 2);
  assert.ok(demoResult.items.every((item) => item.isDemo === true));
  assert.deepEqual(
    demoResult.items.map((item) => item.label),
    ['Email', 'Telephone']
  );

  delete process.env.VITE_DEMO_DATA;
  assert.deepEqual((await getContactChannelsList()).items, []);
});

test('ContactUsPage uses shared loading, error and empty states', () => {
  const pageSource = fs.readFileSync(path.join(clientRoot, 'src/pages/ContactUsPage.jsx'), 'utf8');

  assert.ok(pageSource.includes('<LoadingState'));
  assert.ok(pageSource.includes('<ErrorState'));
  assert.ok(pageSource.includes('<EmptyState'));
  assert.ok(pageSource.includes('title="No verified contact channels published"'));
  assert.ok(pageSource.includes('to="/faqs"'));
  assert.ok(pageSource.includes('to="/dojos"'));
});

test('ContactUsPage renders a working enquiry form', () => {
  const pageSource = fs.readFileSync(path.join(clientRoot, 'src/pages/ContactUsPage.jsx'), 'utf8');
  const formSource = fs.readFileSync(
    path.join(clientRoot, 'src/components/contact/ContactEnquiryForm.jsx'),
    'utf8'
  );

  assert.ok(pageSource.includes('ContactEnquiryForm'));
  assert.ok(formSource.includes('type="email"'));
  assert.ok(formSource.includes('type="tel"'));
  assert.ok(formSource.includes('type="checkbox"'));
  assert.ok(formSource.includes('noValidate'));
  assert.ok(formSource.includes('aria-busy={submitting}'));
  assert.ok(formSource.includes('role="status"'));
  assert.ok(formSource.includes('role="alert"'));
  assert.ok(formSource.includes('Send another enquiry'));
});

test('Contact Us route remains wired and placeholder data stays empty', () => {
  const appSource = fs.readFileSync(path.join(clientRoot, 'src/App.jsx'), 'utf8');
  const placeholderSource = fs.readFileSync(
    path.join(clientRoot, 'src/api/contactPlaceholderData.js'),
    'utf8'
  );

  assert.ok(appSource.includes('path="/contact-us"'));
  assert.equal(placeholderSource.includes('email'), false);
  assert.equal(placeholderSource.includes('phone'), false);
});
