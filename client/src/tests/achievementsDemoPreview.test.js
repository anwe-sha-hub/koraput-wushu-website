import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { getAchievementsList, getDemoAchievementItems } from '../api/achievementsService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '../..');

test('demo achievements are returned separately from verified items when demo mode is on', async () => {
  const previousDemoSetting = process.env.VITE_DEMO_DATA;
  process.env.VITE_DEMO_DATA = 'true';

  try {
    const result = await getAchievementsList();
    assert.deepEqual(result.items, []);
    assert.ok(result.demoItems.length > 0, 'demo items must be returned when demo mode is on');
    assert.deepEqual(result.summary, { total: 0, gold: 0, silver: 0, bronze: 0 });
    assert.ok(
      result.demoItems.every((item) => item.isDemo === true),
      'all demo items must be marked isDemo'
    );
  } finally {
    if (previousDemoSetting === undefined) {
      delete process.env.VITE_DEMO_DATA;
    } else {
      process.env.VITE_DEMO_DATA = previousDemoSetting;
    }
  }
});

test('demo achievements are empty when demo mode is off', async () => {
  const previousDemoSetting = process.env.VITE_DEMO_DATA;
  delete process.env.VITE_DEMO_DATA;

  try {
    const result = await getAchievementsList();
    assert.deepEqual(result.items, []);
    assert.deepEqual(result.demoItems, []);
    assert.deepEqual(result.summary, { total: 0, gold: 0, silver: 0, bronze: 0 });
  } finally {
    if (previousDemoSetting !== undefined) {
      process.env.VITE_DEMO_DATA = previousDemoSetting;
    }
  }
});

test('getDemoAchievementItems returns records when demo mode is on and empty when off', () => {
  const previousDemoSetting = process.env.VITE_DEMO_DATA;
  process.env.VITE_DEMO_DATA = 'true';

  try {
    const demoItems = getDemoAchievementItems();
    assert.ok(demoItems.length > 0);
    assert.ok(demoItems.every((item) => item.isDemo === true));
  } finally {
    if (previousDemoSetting === undefined) {
      delete process.env.VITE_DEMO_DATA;
    } else {
      process.env.VITE_DEMO_DATA = previousDemoSetting;
    }
  }

  delete process.env.VITE_DEMO_DATA;
  const emptyItems = getDemoAchievementItems();
  assert.deepEqual(emptyItems, []);
});

test('demo achievement cards render with required fields when demo mode is on', async () => {
  const previousDemoSetting = process.env.VITE_DEMO_DATA;
  process.env.VITE_DEMO_DATA = 'true';

  try {
    const result = await getAchievementsList();
    assert.ok(result.demoItems.length > 0, 'demo items must be returned when demo mode is on');
    for (const item of result.demoItems) {
      assert.ok(typeof item.achievementId === 'string' && item.achievementId.trim() !== '');
      assert.ok(typeof item.achievementTitle === 'string' && item.achievementTitle.trim() !== '');
      assert.ok(typeof item.competitionName === 'string' && item.competitionName.trim() !== '');
      assert.ok(typeof item.resultOrMedal === 'string' && item.resultOrMedal.trim() !== '');
    }

    const pageSource = fs.readFileSync(
      path.join(clientRoot, 'src/pages/AchievementsPage.jsx'),
      'utf8'
    );
    assert.ok(pageSource.includes('demoItems.map'), 'page must map over demoItems');
    assert.ok(
      pageSource.includes('<AchievementCard'),
      'page must render AchievementCard for demo items'
    );
  } finally {
    if (previousDemoSetting === undefined) {
      delete process.env.VITE_DEMO_DATA;
    } else {
      process.env.VITE_DEMO_DATA = previousDemoSetting;
    }
  }
});

test('official empty state is hidden when demo cards exist', () => {
  const pageSource = fs.readFileSync(
    path.join(clientRoot, 'src/pages/AchievementsPage.jsx'),
    'utf8'
  );
  assert.ok(
    pageSource.includes('items.length === 0 && demoItems.length === 0'),
    'empty state must be gated on both verified and demo being empty'
  );
  assert.ok(
    pageSource.includes('items.length > 0'),
    'verified items must still render when present'
  );
});

test('verified and demo achievements stay separated in service output', async () => {
  const previousDemoSetting = process.env.VITE_DEMO_DATA;
  process.env.VITE_DEMO_DATA = 'true';
  try {
    const result = await getAchievementsList();
    assert.deepEqual(result.items, []);
    assert.ok(result.demoItems.length > 0);
    assert.deepEqual(result.summary, { total: 0, gold: 0, silver: 0, bronze: 0 });
    for (const item of result.demoItems) {
      assert.equal(item.isDemo, true);
    }
  } finally {
    if (previousDemoSetting === undefined) delete process.env.VITE_DEMO_DATA;
    else process.env.VITE_DEMO_DATA = previousDemoSetting;
  }
});
