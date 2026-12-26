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

test('ContactUsPage includes a responsive editorial hero and disabled enquiry UI', () => {
  const pageSource = fs.readFileSync(path.join(clientRoot, 'src/pages/ContactUsPage.jsx'), 'utf8');

  assert.ok(pageSource.includes('captionClassName="hidden"'));
  assert.ok(pageSource.includes('Contact channels'));
  assert.equal(pageSource.includes('DEMO ONLY'), false);
  assert.match(pageSource, /not a\s+verified association office address/);
  assert.ok(pageSource.includes('maps.google.com/maps?q=Koraput'));
  assert.ok(pageSource.includes('google.com/maps/dir'));
  assert.ok(pageSource.includes('Public contact channels are listed below when available.'));
  assert.equal(pageSource.includes('ILLUSTRATIVE_MEDIA'), false);
  assert.ok(pageSource.includes('lg:grid-cols-12'));
  assert.ok(pageSource.includes('type="email"'));
  assert.ok(pageSource.includes('type="tel"'));
  assert.ok(pageSource.includes('type="checkbox"'));
  assert.ok(pageSource.includes('disabled'));
  assert.ok(pageSource.includes('Enquiries are unavailable until backend integration.'));
  assert.equal(pageSource.toLowerCase().includes('onsubmit'), false);
  assert.equal(pageSource.toLowerCase().includes('fetch('), false);
});

test('Contact Us route remains wired and no fake contact or submission behavior is implemented', () => {
  const appSource = fs.readFileSync(path.join(clientRoot, 'src/App.jsx'), 'utf8');
  const pageSource = fs.readFileSync(path.join(clientRoot, 'src/pages/ContactUsPage.jsx'), 'utf8');
  const placeholderSource = fs.readFileSync(
    path.join(clientRoot, 'src/api/contactPlaceholderData.js'),
    'utf8'
  );

  assert.ok(appSource.includes('path="/contact-us"'));
  assert.equal(placeholderSource.includes('email'), false);
  assert.equal(placeholderSource.includes('phone'), false);

  const forbiddenTerms = [
    '@',
    'contact@',
    'phoneNumber',
    'officeAddress',
    'postalAddress',
    'socialLinks',
    'mapLocation',
    'onsubmit',
    'fetch(',
  ];

  for (const term of forbiddenTerms) {
    assert.equal(pageSource.toLowerCase().includes(term.toLowerCase()), false);
  }
});
