import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  isDemoModeEnabled,
  getDemoNews,
  getDemoEvents,
  getDemoSubEvents,
  getDemoAchievements,
  getDemoRecognitions,
  getDemoDojos,
  getDemoGallery,
  getDemoFaqs,
  getDemoMembers,
  getAllDemoRecords,
  DEMO_NEWS,
  DEMO_EVENTS,
  DEMO_SUBEVENTS,
  DEMO_ACHIEVEMENTS,
  DEMO_RECOGNITIONS,
  DEMO_DOJOS,
  DEMO_GALLERY,
  DEMO_FAQS,
  DEMO_MEMBERS,
} from '../api/demo/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '../..');

function setDemoMode(enabled) {
  if (enabled) {
    process.env.VITE_DEMO_DATA = 'true';
  } else {
    delete process.env.VITE_DEMO_DATA;
  }
}

test('demo mode is off by default', () => {
  setDemoMode(false);
  assert.equal(isDemoModeEnabled(), false);
});

test('demo accessor returns empty records when demo mode is off', () => {
  setDemoMode(false);

  const lists = {
    news: getDemoNews(),
    events: getDemoEvents(),
    subEvents: getDemoSubEvents(),
    achievements: getDemoAchievements(),
    recognitions: getDemoRecognitions(),
    dojos: getDemoDojos(),
    gallery: getDemoGallery(),
    faqs: getDemoFaqs(),
    members: getDemoMembers(),
  };

  for (const [name, items] of Object.entries(lists)) {
    assert.equal(Array.isArray(items), true, `${name} must be an array`);
    assert.equal(items.length, 0, `${name} must be empty when demo mode is off`);
  }

  const all = getAllDemoRecords();
  for (const [name, items] of Object.entries(all)) {
    assert.equal(items.length, 0, `getAllDemoRecords.${name} must be empty when demo mode is off`);
  }
});

test('all list services return no demo records when demo mode is off', async () => {
  setDemoMode(false);

  const { getNewsList } = await import('../api/newsService.js');
  const { getEventsList } = await import('../api/eventsService.js');
  const { getAchievementsList } = await import('../api/achievementsService.js');
  const { getRecognitionsList } = await import('../api/recognitionsService.js');
  const { getGalleryAlbumsList } = await import('../api/galleryService.js');
  const { getDojosList } = await import('../api/dojosService.js');
  const { getFaqsList } = await import('../api/faqsService.js');
  const { getAssociationMembers } = await import('../api/associationService.js');

  assert.equal((await getNewsList()).items.length, 0);
  assert.equal((await getEventsList()).items.length, 0);
  assert.equal((await getAchievementsList()).items.length, 0);
  assert.equal((await getRecognitionsList()).items.length, 0);
  assert.equal((await getGalleryAlbumsList()).items.length, 0);
  assert.equal((await getDojosList()).items.length, 0);
  assert.equal((await getFaqsList()).items.length, 0);
  assert.equal((await getAssociationMembers()).length, 0);
});

test('demo module provides 3 to 5 fictional records per list when enabled', () => {
  setDemoMode(true);

  const counts = {
    news: DEMO_NEWS.length,
    events: DEMO_EVENTS.length,
    subEvents: DEMO_SUBEVENTS.length,
    achievements: DEMO_ACHIEVEMENTS.length,
    recognitions: DEMO_RECOGNITIONS.length,
    dojos: DEMO_DOJOS.length,
    gallery: DEMO_GALLERY.length,
    faqs: DEMO_FAQS.length,
    members: DEMO_MEMBERS.length,
  };

  for (const [name, count] of Object.entries(counts)) {
    assert.ok(count >= 3, `${name} must have at least 3 demo records`);
    assert.ok(count <= 5, `${name} must have at most 5 demo records`);
  }
});

test('every demo title starts with "DEMO ONLY"', () => {
  setDemoMode(true);

  const titleFields = [
    ...DEMO_NEWS.map((n) => n.title),
    ...DEMO_EVENTS.map((e) => e.eventTitle),
    ...DEMO_ACHIEVEMENTS.map((a) => a.achievementTitle),
    ...DEMO_RECOGNITIONS.map((r) => r.title),
    ...DEMO_DOJOS.map((d) => d.name),
    ...DEMO_GALLERY.map((g) => g.title),
    ...DEMO_FAQS.map((f) => f.question),
  ];

  assert.ok(titleFields.length > 0, 'demo module must define title fields');
  for (const title of titleFields) {
    assert.ok(title.startsWith('DEMO ONLY'), `demo title must start with "DEMO ONLY": ${title}`);
  }
});

test('demo records reference fictional places and people only', () => {
  setDemoMode(true);
  const source = fs.readFileSync(path.join(clientRoot, 'src/api/demo/index.js'), 'utf8');

  assert.ok(source.includes('Fictionalville'), 'demo must reference fictional places');
  assert.ok(source.includes('Fictionalhill'), 'demo must reference fictional places');
  assert.ok(source.includes('Fictionaltown'), 'demo must reference fictional places');

  assert.ok(source.includes('Fictionalson'), 'demo must reference fictional people');
  assert.ok(source.includes('Fictionala'), 'demo must reference fictional people');
  assert.ok(source.includes('Fictionalkar'), 'demo must reference fictional people');
  assert.ok(source.includes('Imaginary'), 'demo must reference fictional people/places');
});

test('demo set includes one long headline, one record without an image, one unpublished record and one two-day event', () => {
  setDemoMode(true);

  // One long headline (news title well over 80 characters).
  const longHeadline = DEMO_NEWS.some((n) => n.title.length > 80);
  assert.equal(longHeadline, true, 'demo must include one long headline');

  // One record without an image.
  const withoutImage =
    DEMO_NEWS.some((n) => !n.coverImage) ||
    DEMO_EVENTS.some((e) => !e.poster) ||
    DEMO_ACHIEVEMENTS.some((a) => !a.photo) ||
    DEMO_GALLERY.some((g) => !g.coverImage) ||
    DEMO_MEMBERS.some((m) => !m.profilePhoto);
  assert.ok(withoutImage, 'demo must include one record without an image');

  // One unpublished/unapproved record.
  const unpublished =
    DEMO_NEWS.some((n) => n.isPublished === false) ||
    DEMO_RECOGNITIONS.some((r) => r.isPublished === false) ||
    DEMO_DOJOS.some((d) => d.isVisible === false) ||
    DEMO_GALLERY.some((g) => g.isVisible === false) ||
    DEMO_ACHIEVEMENTS.some((a) => a.verificationStatus !== 'Verified');
  assert.ok(unpublished, 'demo must include one unpublished/unapproved record');

  // One two-day event (startDate differs from endDate).
  const twoDayEvent = DEMO_EVENTS.some((e) => e.startDate !== e.endDate);
  assert.equal(twoDayEvent, true, 'demo must include one two-day event');
});

test('all list services return demo records when demo mode is on', async () => {
  setDemoMode(true);

  const { getNewsList } = await import('../api/newsService.js');
  const { getEventsList } = await import('../api/eventsService.js');
  const { getAchievementsList } = await import('../api/achievementsService.js');
  const { getRecognitionsList } = await import('../api/recognitionsService.js');
  const { getGalleryAlbumsList } = await import('../api/galleryService.js');
  const { getDojosList } = await import('../api/dojosService.js');
  const { getFaqsList } = await import('../api/faqsService.js');
  const { getAssociationMembers } = await import('../api/associationService.js');

  const news = await getNewsList();
  assert.ok(news.items.length > 0, 'news service must return demo records');
  assert.ok(news.items.some((i) => i.title.startsWith('DEMO ONLY')));

  const events = await getEventsList();
  assert.ok(events.items.length > 0, 'events service must return demo records');
  assert.ok(events.items.some((i) => i.eventTitle.startsWith('DEMO ONLY')));

  const achievements = await getAchievementsList();
  assert.ok(achievements.items.length > 0, 'achievements service must return demo records');
  assert.ok(achievements.items.some((i) => i.achievementTitle.startsWith('DEMO ONLY')));

  const recognitions = await getRecognitionsList();
  assert.ok(recognitions.items.length > 0, 'recognitions service must return demo records');
  assert.ok(recognitions.items.some((i) => i.title.startsWith('DEMO ONLY')));

  const gallery = await getGalleryAlbumsList();
  assert.ok(gallery.items.length > 0, 'gallery service must return demo records');
  assert.ok(gallery.items.some((i) => i.title.startsWith('DEMO ONLY')));

  const dojos = await getDojosList();
  assert.ok(dojos.items.length > 0, 'dojos service must return demo records');
  assert.ok(dojos.items.some((i) => i.name.startsWith('DEMO ONLY')));

  const faqs = await getFaqsList();
  assert.ok(faqs.items.length > 0, 'faqs service must return demo records');
  assert.ok(faqs.items.some((i) => i.question.startsWith('DEMO ONLY')));

  const members = await getAssociationMembers();
  assert.ok(members.length > 0, 'members service must return demo records');
  assert.ok(members.some((i) => i.fullName.startsWith('DEMO ONLY')));
});

test('news detail lookup resolves demo record by slug when demo mode is on', async () => {
  setDemoMode(true);
  const { getNewsBySlug } = await import('../api/newsService.js');

  const article = await getNewsBySlug('demo-only-silver-jubilee-showcase');
  assert.ok(article, 'demo news detail must resolve by slug');
  assert.equal(article.title.startsWith('DEMO ONLY'), true);
  assert.equal(article.isPublished, true);
  assert.equal(article.isDemo, true);

  // Unpublished demo news must not be resolvable.
  const draft = await getNewsBySlug('demo-only-draft-summer-camp-schedule');
  assert.equal(draft, null, 'unpublished demo news must not be resolvable');
});

test('news detail lookup returns null when demo mode is off', async () => {
  setDemoMode(false);
  const { getNewsBySlug } = await import('../api/newsService.js');

  const article = await getNewsBySlug('demo-only-silver-jubilee-showcase');
  assert.equal(article, null, 'demo news detail must be null when demo mode is off');
});

test('event detail lookup resolves demo record by eventId when demo mode is on', async () => {
  setDemoMode(true);
  const { getEventDetailByKey } = await import('../api/eventsService.js');

  const result = await getEventDetailByKey('DEMO-EVENT-002');
  assert.ok(result, 'demo event detail must resolve by eventId');
  assert.equal(result.event.eventTitle.startsWith('DEMO ONLY'), true);
  assert.ok(Array.isArray(result.subEvents));
  assert.ok(result.subEvents.length > 0, 'demo event must have sub-events');
});

test('event detail lookup returns null when demo mode is off', async () => {
  setDemoMode(false);
  const { getEventDetailByKey } = await import('../api/eventsService.js');

  const result = await getEventDetailByKey('DEMO-EVENT-002');
  assert.equal(result, null, 'demo event detail must be null when demo mode is off');
});

test('event filters and sorting operate on demo records', async () => {
  setDemoMode(true);
  const { getEventsList } = await import('../api/eventsService.js');

  // Filter by Competition type.
  const competition = await getEventsList({ eventType: 'Competition' });
  assert.ok(
    competition.items.every((e) => e.eventType === 'Competition'),
    'all filtered events must be Competition type'
  );

  // Filter by Upcoming status.
  const upcoming = await getEventsList({ status: 'Upcoming' });
  assert.ok(
    upcoming.items.every((e) => e.status === 'Upcoming'),
    'all filtered events must be Upcoming status'
  );

  // Sorting: upcoming events sorted by startDate ascending.
  const dates = upcoming.items.map((e) => new Date(e.startDate).getTime());
  for (let i = 1; i < dates.length; i += 1) {
    assert.ok(dates[i - 1] <= dates[i], 'upcoming events must be sorted by startDate ascending');
  }
});

test('achievement filters operate on demo records', async () => {
  setDemoMode(true);
  const { getAchievementsList } = await import('../api/achievementsService.js');

  const taolu = await getAchievementsList({ discipline: 'Taolu' });
  assert.ok(
    taolu.items.every((a) => a.discipline === 'Taolu'),
    'all filtered achievements must be Taolu discipline'
  );

  const district = await getAchievementsList({ level: 'District' });
  assert.ok(
    district.items.every((a) => a.competitionLevel === 'District'),
    'all filtered achievements must be District level'
  );
});

test('recognition filter excludes unapproved demo records', async () => {
  setDemoMode(true);
  const { getRecognitionsList } = await import('../api/recognitionsService.js');

  const all = await getRecognitionsList();
  // REC-004 is unverified and unpublished; must be excluded.
  assert.ok(
    !all.items.some((r) => r.recordId === 'DEMO-REC-004'),
    'unapproved recognition must be excluded from public list'
  );
  assert.ok(
    all.items.every((r) => r.verificationStatus === 'Verified' && r.isPublished === true),
    'all public recognitions must be verified and published'
  );
});

test('dojos and gallery exclude invisible demo records', async () => {
  setDemoMode(true);
  const { getDojosList } = await import('../api/dojosService.js');
  const { getGalleryAlbumsList } = await import('../api/galleryService.js');

  const dojos = await getDojosList();
  assert.ok(
    !dojos.items.some((d) => d.dojoId === 'DEMO-DOJO-004'),
    'invisible dojo must be excluded'
  );
  assert.ok(dojos.items.every((d) => d.isVisible === true));

  const gallery = await getGalleryAlbumsList();
  assert.ok(
    !gallery.items.some((g) => g.albumId === 'DEMO-GAL-004'),
    'invisible gallery album must be excluded'
  );
  assert.ok(gallery.items.every((g) => g.isVisible === true));
});

test('visitorDemoData.js no longer exists (no ungated demo source)', () => {
  const visitorDemoPath = path.join(clientRoot, 'src/api/visitorDemoData.js');
  assert.equal(fs.existsSync(visitorDemoPath), false, 'visitorDemoData.js must be deleted');
});

test('no page imports ungated demo data from visitorDemoData', () => {
  const sourceFiles = [
    path.join(clientRoot, 'src/pages/NewsDetailPage.jsx'),
    path.join(clientRoot, 'src/pages/FaqsPage.jsx'),
    path.join(clientRoot, 'src/pages/EventsPage.jsx'),
    path.join(clientRoot, 'src/pages/MembersPage.jsx'),
    path.join(clientRoot, 'src/components/news/NewsDemoCarousel.jsx'),
  ];

  for (const file of sourceFiles) {
    const source = fs.readFileSync(file, 'utf8');
    assert.equal(
      source.includes('visitorDemoData'),
      false,
      `${path.basename(file)} must not import visitorDemoData`
    );
  }
});

setDemoMode(false);
