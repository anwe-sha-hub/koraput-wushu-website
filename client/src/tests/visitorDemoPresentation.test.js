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
import { NEWS_PLACEHOLDER_ITEMS } from '../api/newsPlaceholderData.js';
import {
  EVENTS_PLACEHOLDER_ITEMS,
  SUBEVENTS_PLACEHOLDER_ITEMS,
} from '../api/eventsPlaceholderData.js';
import { ACHIEVEMENTS_PLACEHOLDER_ITEMS } from '../api/achievementsPlaceholderData.js';
import { DOJOS_PLACEHOLDER_ITEMS } from '../api/dojosPlaceholderData.js';
import { FAQS_PLACEHOLDER_ITEMS } from '../api/faqsPlaceholderData.js';
import { GALLERY_ALBUMS_PLACEHOLDER } from '../api/galleryPlaceholderData.js';
import { RECOGNITIONS_PLACEHOLDER_ITEMS } from '../api/recognitionsPlaceholderData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '../..');

test('demo previews remain isolated from real public placeholder datasets', () => {
  for (const dataset of [
    NEWS_PLACEHOLDER_ITEMS,
    EVENTS_PLACEHOLDER_ITEMS,
    SUBEVENTS_PLACEHOLDER_ITEMS,
    ACHIEVEMENTS_PLACEHOLDER_ITEMS,
    DOJOS_PLACEHOLDER_ITEMS,
    FAQS_PLACEHOLDER_ITEMS,
    GALLERY_ALBUMS_PLACEHOLDER,
    RECOGNITIONS_PLACEHOLDER_ITEMS,
  ]) {
    assert.deepEqual(dataset, []);
  }

  // Demo data must not be returned when demo mode is off.
  assert.equal(isDemoModeEnabled(), false);
  assert.equal(getDemoNews().length, 0);
  assert.equal(getDemoEvents().length, 0);
  assert.equal(getDemoSubEvents().length, 0);
  assert.equal(getDemoAchievements().length, 0);
  assert.equal(getDemoRecognitions().length, 0);
  assert.equal(getDemoDojos().length, 0);
  assert.equal(getDemoGallery().length, 0);
  assert.equal(getDemoFaqs().length, 0);
  assert.equal(getDemoMembers().length, 0);

  // Demo data contracts define 3 to 5 fictional records per list.
  assert.ok(DEMO_NEWS.length >= 3 && DEMO_NEWS.length <= 5);
  assert.ok(DEMO_EVENTS.length >= 3 && DEMO_EVENTS.length <= 5);
  assert.ok(DEMO_SUBEVENTS.length >= 3 && DEMO_SUBEVENTS.length <= 5);
  assert.ok(DEMO_ACHIEVEMENTS.length >= 3 && DEMO_ACHIEVEMENTS.length <= 5);
  assert.ok(DEMO_RECOGNITIONS.length >= 3 && DEMO_RECOGNITIONS.length <= 5);
  assert.ok(DEMO_DOJOS.length >= 3 && DEMO_DOJOS.length <= 5);
  assert.ok(DEMO_GALLERY.length >= 3 && DEMO_GALLERY.length <= 5);
  assert.ok(DEMO_FAQS.length >= 3 && DEMO_FAQS.length <= 5);
  assert.ok(DEMO_MEMBERS.length >= 3 && DEMO_MEMBERS.length <= 5);

  // Every demo title starts with "DEMO ONLY".
  const titleFields = [
    ...DEMO_NEWS.map((n) => n.title),
    ...DEMO_EVENTS.map((e) => e.eventTitle),
    ...DEMO_ACHIEVEMENTS.map((a) => a.achievementTitle),
    ...DEMO_RECOGNITIONS.map((r) => r.title),
    ...DEMO_DOJOS.map((d) => d.name),
    ...DEMO_GALLERY.map((g) => g.title),
    ...DEMO_FAQS.map((f) => f.question),
  ];
  for (const title of titleFields) {
    assert.ok(title.startsWith('DEMO ONLY'), `demo title must start with "DEMO ONLY": ${title}`);
  }
});

test('news carousel is gated behind demo mode', () => {
  const newsCarousel = fs.readFileSync(
    path.join(clientRoot, 'src/components/news/NewsDemoCarousel.jsx'),
    'utf8'
  );
  assert.match(newsCarousel, /isDemoModeEnabled/);
  assert.match(newsCarousel, /getDemoNews/);
  assert.match(newsCarousel, /DEMO DATA • not association news/);
  assert.match(newsCarousel, /scrollBy/);
  assert.match(newsCarousel, /prefers-reduced-motion/);

  // NewsDetailPage must not reference visitorDemoData or DEMO fallbacks.
  const newsDetail = fs.readFileSync(path.join(clientRoot, 'src/pages/NewsDetailPage.jsx'), 'utf8');
  assert.equal(newsDetail.includes('visitorDemoData'), false);
  assert.equal(newsDetail.includes('DEMO_NEWS_ITEMS'), false);

  // FaqsPage must not reference visitorDemoData or DEMO_FAQS.
  const faqsPage = fs.readFileSync(path.join(clientRoot, 'src/pages/FaqsPage.jsx'), 'utf8');
  assert.equal(faqsPage.includes('visitorDemoData'), false);
  assert.equal(faqsPage.includes('DEMO_FAQS'), false);

  // EventsPage must not reference DemoEventPreview.
  const eventsPage = fs.readFileSync(path.join(clientRoot, 'src/pages/EventsPage.jsx'), 'utf8');
  assert.equal(eventsPage.includes('DemoEventPreview'), false);

  // MembersPage must not reference MemberHierarchy.
  const membersPage = fs.readFileSync(path.join(clientRoot, 'src/pages/MembersPage.jsx'), 'utf8');
  assert.equal(membersPage.includes('MemberHierarchy'), false);
});
