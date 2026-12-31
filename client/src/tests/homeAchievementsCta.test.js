import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '../..');

test('Home demo achievements CTA links to Achievements, not News', () => {
  const source = fs.readFileSync(path.join(clientRoot, 'src/pages/HomePage.jsx'), 'utf8');
  assert.ok(source.includes('title="Demo Achievements"'));
  const demoBlock = source.slice(source.indexOf('title="Demo Achievements"'));
  assert.match(demoBlock, /viewAllLabel="View Achievements"/);
  assert.match(demoBlock, /viewAllTo="\/achievements"/);
  assert.doesNotMatch(demoBlock, /viewAllLabel="View All News"/);
  assert.doesNotMatch(demoBlock, /viewAllTo="\/news"/);
});
