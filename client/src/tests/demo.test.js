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
  getDemoContactChannels,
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
  DEMO_CONTACT_CHANNELS,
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

test('client env example keeps demo mode disabled', () => {
  const envExample = fs.readFileSync(path.join(clientRoot, '.env.example'), 'utf8');
  assert.match(envExample, /^VITE_DEMO_DATA=false$/m);
  assert.doesNotMatch(envExample, /^VITE_DEMO_DATA=true$/m);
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
    contactChannels: getDemoContactChannels(),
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
  const { getContactChannelsList } = await import('../api/contactService.js');

  assert.equal((await getNewsList()).items.length, 0);
  assert.equal((await getEventsList()).items.length, 0);
  assert.equal((await getAchievementsList()).items.length, 0);
  assert.equal((await getRecognitionsList()).items.length, 0);
  assert.equal((await getGalleryAlbumsList()).items.length, 0);
  assert.equal((await getDojosList()).items.length, 0);
  assert.equal((await getFaqsList()).items.length, 0);
  assert.equal((await getAssociationMembers()).length, 0);
  assert.equal((await getContactChannelsList()).items.length, 0);
});

test('demo module provides varied fictional records per list when enabled', () => {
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
    contactChannels: DEMO_CONTACT_CHANNELS.length,
  };

  for (const [name, count] of Object.entries(counts)) {
    assert.ok(count >= 2, `${name} must have at least 2 demo records`);
    assert.ok(count <= 12, `${name} must have at most 12 demo records`);
  }
});

test('demo records use natural titles without repeated demo prefixes', () => {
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
    assert.doesNotMatch(
      title,
      /^DEMO ONLY:/i,
      `demo prefix should not appear in a title: ${title}`
    );
  }
});

test('demo records reference fictional places and people only', () => {
  setDemoMode(true);
  const source = JSON.stringify(getAllDemoRecords());

  assert.ok(source.includes('Fictionalville'), 'demo must reference fictional places');
  assert.ok(source.includes('Fictionalhill'), 'demo must reference fictional places');
  assert.ok(source.includes('Fictionaltown'), 'demo must reference fictional places');

  assert.ok(source.includes('Fictionalson'), 'demo must reference fictional people');
  assert.ok(source.includes('Fictionala'), 'demo must reference fictional people');
  assert.ok(source.includes('Fictionalkar'), 'demo must reference fictional people');
  assert.ok(source.includes('Imaginary'), 'demo must reference fictional people/places');
});

test('demo set includes varied images, a long headline and a two-day event', () => {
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

  // One two-day event (startDate differs from endDate).
  const twoDayEvent = DEMO_EVENTS.some((e) => e.startDate !== e.endDate);
  assert.equal(twoDayEvent, true, 'demo must include one two-day event');
});

test('fictional unpublished and hidden demo records remain excluded from public services', async () => {
  setDemoMode(true);

  assert.ok(DEMO_NEWS.some((item) => item.isPublished === false));
  assert.ok(DEMO_EVENTS.some((item) => item.isPublished === false));
  assert.ok(DEMO_GALLERY.some((album) => album.isVisible === false));

  const { getNewsList, getNewsBySlug } = await import('../api/newsService.js');
  const { getEventsList, getEventDetailByKey } = await import('../api/eventsService.js');
  const { getGalleryAlbumsList } = await import('../api/galleryService.js');

  const news = await getNewsList();
  assert.ok(news.items.every((item) => item.isPublished === true));
  assert.equal(await getNewsBySlug('demo-only-hidden-fictional-news-draft'), null);

  const events = await getEventsList();
  assert.ok(events.items.every((item) => item.isPublished === true));
  assert.equal(await getEventDetailByKey('DEMO-EVENT-008-HIDDEN'), null);

  const gallery = await getGalleryAlbumsList();
  assert.ok(gallery.items.every((album) => album.isVisible === true));
});

test('list services return permitted demo records when demo mode is on', async () => {
  setDemoMode(true);

  const { getNewsList } = await import('../api/newsService.js');
  const { getEventsList } = await import('../api/eventsService.js');
  const { getAchievementsList } = await import('../api/achievementsService.js');
  const { getRecognitionsList } = await import('../api/recognitionsService.js');
  const { getGalleryAlbumsList } = await import('../api/galleryService.js');
  const { getDojosList } = await import('../api/dojosService.js');
  const { getFaqsList } = await import('../api/faqsService.js');
  const { getAssociationMembers } = await import('../api/associationService.js');
  const { getContactChannelsList } = await import('../api/contactService.js');

  const news = await getNewsList();
  assert.equal(news.items.length, 10, 'news service must return all 10 demo items');
  assert.ok(news.items.every((i) => i.isDemo === true));

  const events = await getEventsList();
  assert.equal(events.items.length, 7, 'events service must return all 7 demo items');
  assert.ok(events.items.every((i) => i.isDemo === true));

  const achievements = await getAchievementsList();
  assert.deepEqual(
    achievements.items,
    [],
    'fictional achievements must not be presented as verified'
  );
  assert.deepEqual(achievements.summary, { total: 0, gold: 0, silver: 0, bronze: 0 });

  const recognitions = await getRecognitionsList();
  assert.equal(recognitions.items.length, 7, 'recognition service must return all 7 demo items');
  assert.ok(recognitions.items.every((i) => i.isDemo === true));

  const gallery = await getGalleryAlbumsList();
  assert.equal(gallery.items.length, 7, 'gallery service must return all 7 demo albums');
  assert.ok(gallery.items.every((i) => i.isDemo === true));

  const dojos = await getDojosList();
  assert.equal(dojos.items.length, 7, 'dojo service must return all 7 demo records');
  assert.ok(dojos.items.every((i) => i.isDemo === true));

  const faqs = await getFaqsList();
  assert.equal(faqs.items.length, 7, 'FAQ service must return all 7 demo records');
  assert.ok(faqs.items.every((i) => i.isDemo === true));

  const members = await getAssociationMembers();
  assert.equal(members.length, 7, 'members service must return all 7 demo profiles');
  assert.ok(members.every((i) => i.isDemo === true));

  const contacts = await getContactChannelsList();
  assert.equal(contacts.items.length, 2, 'contact service must return both demo channels');
  assert.ok(contacts.items.every((item) => item.isDemo === true));
});

test('news detail lookup resolves demo record by slug when demo mode is on', async () => {
  setDemoMode(true);
  const { getNewsBySlug } = await import('../api/newsService.js');

  const article = await getNewsBySlug('demo-only-fictionalville-taolu-showcase');
  assert.ok(article, 'demo news detail must resolve by slug');
  assert.equal(article.isDemo, true);
  assert.equal(article.isPublished, true);
  assert.equal(article.isDemo, true);

  const secondArticle = await getNewsBySlug('demo-only-fictionalriver-summer-camp-schedule');
  assert.ok(secondArticle, 'all ten demo news items are published for list-page demonstration');
});

test('news detail lookup returns null when demo mode is off', async () => {
  setDemoMode(false);
  const { getNewsBySlug } = await import('../api/newsService.js');

  const article = await getNewsBySlug('demo-only-fictionalville-taolu-showcase');
  assert.equal(article, null, 'demo news detail must be null when demo mode is off');
});

test('event detail lookup resolves demo record by eventId when demo mode is on', async () => {
  setDemoMode(true);
  const { getEventDetailByKey } = await import('../api/eventsService.js');

  const result = await getEventDetailByKey('DEMO-EVENT-002');
  assert.ok(result, 'demo event detail must resolve by eventId');
  assert.equal(result.event.isDemo, true);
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

test('verified achievement filters exclude demo records', async () => {
  setDemoMode(true);
  const { getAchievementsList } = await import('../api/achievementsService.js');

  const taolu = await getAchievementsList({ discipline: 'Taolu' });
  assert.deepEqual(taolu.items, []);

  const district = await getAchievementsList({ level: 'District' });
  assert.deepEqual(district.items, []);
});

test('recognition service renders all demo examples with explicit demo attribution', async () => {
  setDemoMode(true);
  const { getRecognitionsList } = await import('../api/recognitionsService.js');

  const all = await getRecognitionsList();
  assert.equal(all.items.length, 7);
  assert.ok(all.items.every((r) => r.isDemo === true));
  assert.ok(
    all.items.every((r) => r.verificationStatus === 'Verified' && r.isPublished === true),
    'all public recognitions must be verified and published'
  );
});

test('dojo and gallery services render all seven visible demo records', async () => {
  setDemoMode(true);
  const { getDojosList } = await import('../api/dojosService.js');
  const { getGalleryAlbumsList } = await import('../api/galleryService.js');

  const dojos = await getDojosList();
  assert.equal(dojos.items.length, 7);
  assert.ok(dojos.items.every((d) => d.isVisible === true));

  const gallery = await getGalleryAlbumsList();
  assert.equal(gallery.items.length, 7);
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
