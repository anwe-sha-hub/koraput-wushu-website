import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '../..');

function readSource(relativePath) {
  return fs.readFileSync(path.join(clientRoot, relativePath), 'utf8');
}

test('Home page hides the official achievements section when verified is empty and demo exists', () => {
  const source = readSource('src/pages/HomePage.jsx');
  assert.match(source, /\{achievements\.length > 0 \|\| demoAchievements\.length === 0 \? \(/);
  assert.ok(source.includes('id="achievements"'));
  assert.ok(!source.includes('emptyTitle={demoAchievements.length > 0'));
});

test('Home page keeps the official achievements preview when verified records exist', () => {
  const source = readSource('src/pages/HomePage.jsx');
  const conditionStart = source.indexOf(
    '{achievements.length > 0 || demoAchievements.length === 0 ? ('
  );
  assert.ok(conditionStart > -1, 'parent-level conditional must be present');
  const block = source.slice(conditionStart, conditionStart + 400);
  assert.ok(block.includes('achievements.length > 0'));
  assert.ok(block.includes('id="achievements"'));
});

test('Home page shows the default empty state when both verified and demo achievements are empty', () => {
  const source = readSource('src/pages/HomePage.jsx');
  assert.ok(source.includes('demoAchievements.length === 0 ? ('));
  assert.ok(!source.includes('emptyTitle={demoAchievements.length > 0'));
});

test('Demo achievements render in normal flow after the conditional official section', () => {
  const source = readSource('src/pages/HomePage.jsx');
  const official = source.indexOf('{achievements.length > 0 || demoAchievements.length === 0 ? (');
  const demo = source.indexOf('{demoAchievements.length > 0 && (');
  assert.ok(official > -1);
  assert.ok(demo > official);
  assert.ok(source.includes('id="demo-achievements"'));
});

test('PreviewSection no longer relies on compact padding for the empty case', () => {
  const source = readSource('src/components/home/PreviewSection.jsx');
  assert.ok(!source.includes('isCompact'));
  assert.ok(!source.includes('py-10 md:py-12'));
  assert.match(source, /py-16 md:py-24/);
});
