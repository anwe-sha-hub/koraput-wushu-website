import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { DOJOS_PLACEHOLDER_ITEMS } from '../api/dojosPlaceholderData.js';
import { getDojosList } from '../api/dojosService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '../..');

test('dojo placeholder dataset remains completely empty', async () => {
  assert.equal(DOJOS_PLACEHOLDER_ITEMS.length, 0);

  const result = await getDojosList();
  assert.equal(result.items.length, 0);
});

test('DojosPage uses existing loading and empty states with the approved title', () => {
  const pageSource = fs.readFileSync(path.join(clientRoot, 'src/pages/DojosPage.jsx'), 'utf8');

  assert.ok(pageSource.includes('<LoadingState'));
  assert.ok(pageSource.includes('<ErrorState'));
  assert.ok(pageSource.includes('<EmptyState'));
  assert.ok(pageSource.includes('title="No verified dojos published"'));
  assert.ok(pageSource.includes('to="/contact-us"'));
  assert.match(pageSource, /state\.items\.map\(\(dojo\)/);
  assert.ok(pageSource.includes('<DojoCard'));
});

test('Explore Dojos route remains wired and no unapproved public dojo fields are implemented', () => {
  const appSource = fs.readFileSync(path.join(clientRoot, 'src/App.jsx'), 'utf8');
  const pageSource = fs.readFileSync(path.join(clientRoot, 'src/pages/DojosPage.jsx'), 'utf8');
  const placeholderSource = fs.readFileSync(
    path.join(clientRoot, 'src/api/dojosPlaceholderData.js'),
    'utf8'
  );

  assert.ok(appSource.includes('path="/dojos"'));
  assert.equal(placeholderSource.includes('DOJO-'), false);

  const forbiddenTerms = [
    'coach',
    'contactPerson',
    'contact_person',
    'phone',
    'address',
    'mapLocation',
    'map_location',
    'facilityPhoto',
    'trainingDays',
    'trainingTimings',
  ];

  for (const term of forbiddenTerms) {
    assert.equal(pageSource.toLowerCase().includes(term.toLowerCase()), false);
  }
});
