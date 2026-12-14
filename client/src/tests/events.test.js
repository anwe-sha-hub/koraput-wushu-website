import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  EVENTS_PLACEHOLDER_ITEMS,
  SUBEVENTS_PLACEHOLDER_ITEMS,
} from '../api/eventsPlaceholderData.js';
import {
  EVENT_STATUS_FILTERS,
  EVENT_TYPE_FILTERS,
  filterEventItems,
  findEventByKey,
  getEventDetailByKey,
  getEventsList,
  getSubEventsForEvent,
  isValidEventRecord,
  normalizeEventRecord,
  normalizeStatusFilter,
  normalizeSubEventRecord,
  normalizeTypeFilter,
} from '../api/eventsService.js';
import { formatDateRange, formatDateTime } from '../utils/formatters.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '../..');

const FIXTURE_EVENTS = [
  {
    event_id: 'EVT-001',
    event_title: 'Snake Case Upcoming Championship',
    event_type: 'Championship',
    start_date: '2027-02-10',
    end_date: '2027-02-12',
    venue: 'Koraput',
    status: 'Upcoming',
    is_published: true,
  },
  {
    eventId: 'EVT-002',
    slug: 'past-camp',
    eventTitle: 'Completed Training Camp',
    eventType: 'Camp',
    startDate: '2025-11-05',
    status: 'Completed',
    isPublished: true,
  },
  {
    eventId: 'EVT-003',
    eventTitle: 'Past Date Kept Upcoming Until Stored Status Changes',
    eventType: 'Workshop',
    startDate: '2024-01-10',
    status: 'Upcoming',
    isPublished: true,
  },
  {
    eventId: 'EVT-004',
    eventTitle: 'Unpublished Draft',
    eventType: 'Camp',
    startDate: '2027-03-01',
    status: 'Upcoming',
    isPublished: false,
  },
  {
    eventId: 'EVT-005',
    eventTitle: 'Corrupt Status Record',
    eventType: 'Camp',
    startDate: '2027-03-01',
    status: 'Archive',
    isPublished: true,
  },
  {
    eventId: 'EVT-006',
    eventTitle: 'Corrupt Type Record',
    eventType: 'Exhibition',
    startDate: '2027-03-01',
    status: 'Upcoming',
    isPublished: true,
  },
];

const FIXTURE_SUBEVENTS = [
  {
    subevent_id: 'SUB-001',
    parent_event_id: 'EVT-001',
    title: 'Taolu Trials',
    date_time: '2027-02-10T09:00:00',
  },
  {
    subEventId: 'SUB-002',
    parentEventId: 'EVT-001',
    title: 'Sanda Bouts',
    isVisible: false,
  },
  {
    subEventId: 'SUB-003',
    parentEventId: 'EVT-002',
    title: 'Morning Conditioning',
  },
];

test('placeholder arrays remain strictly empty with zero invented events or sub-events', async () => {
  assert.equal(EVENTS_PLACEHOLDER_ITEMS.length, 0);
  assert.equal(SUBEVENTS_PLACEHOLDER_ITEMS.length, 0);

  const listResult = await getEventsList();
  assert.equal(listResult.items.length, 0);

  const detailResult = await getEventDetailByKey('EVT-001');
  assert.equal(detailResult, null);
});

test('API mappers normalize snake_case and camelCase contracts cleanly', () => {
  const normalizedEvent = normalizeEventRecord(FIXTURE_EVENTS[0]);
  assert.equal(normalizedEvent.eventId, 'EVT-001');
  assert.equal(normalizedEvent.eventTitle, 'Snake Case Upcoming Championship');
  assert.equal(normalizedEvent.eventType, 'Championship');
  assert.equal(normalizedEvent.startDate, '2027-02-10');
  assert.equal(normalizedEvent.isPublished, true);

  const normalizedSub = normalizeSubEventRecord(FIXTURE_SUBEVENTS[0]);
  assert.equal(normalizedSub.subEventId, 'SUB-001');
  assert.equal(normalizedSub.parentEventId, 'EVT-001');
  assert.equal('isVisible' in normalizedSub, false);
  assert.equal('isPublished' in normalizedSub, false);
});

test('invalid event status or type records are rejected rather than coerced, and stored status is preserved', () => {
  assert.equal(isValidEventRecord(normalizeEventRecord(FIXTURE_EVENTS[3])), false);
  assert.equal(isValidEventRecord(normalizeEventRecord(FIXTURE_EVENTS[4])), false);
  assert.equal(isValidEventRecord(normalizeEventRecord(FIXTURE_EVENTS[5])), false);

  const validAll = filterEventItems(FIXTURE_EVENTS, { status: 'All', eventType: 'All' });
  assert.equal(validAll.length, 3);
  assert.equal(validAll[0].eventId, 'EVT-003');
  assert.equal(validAll[0].status, 'Upcoming');
  assert.equal(validAll[1].eventId, 'EVT-001');
  assert.equal(validAll[2].eventId, 'EVT-002');
});

test('URL query filters normalize safely and support status + eventType combinations', () => {
  assert.ok(EVENT_STATUS_FILTERS.includes('Upcoming'));
  assert.ok(EVENT_TYPE_FILTERS.includes('Championship'));

  assert.deepEqual(normalizeStatusFilter('upcoming'), { value: 'Upcoming', isInvalid: false });
  assert.deepEqual(normalizeStatusFilter('bogus'), { value: 'All', isInvalid: true });
  assert.deepEqual(normalizeTypeFilter('camp'), { value: 'Camp', isInvalid: false });
  assert.deepEqual(normalizeTypeFilter('bogus'), { value: 'All', isInvalid: true });

  const filtered = filterEventItems(FIXTURE_EVENTS, {
    status: 'Completed',
    eventType: 'Camp',
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].eventId, 'EVT-002');
});

test('findEventByKey resolves eventId and optional slug, and getSubEventsForEvent isolates visibility filtering', () => {
  assert.equal(findEventByKey(FIXTURE_EVENTS, 'EVT-001')?.eventId, 'EVT-001');
  assert.equal(findEventByKey(FIXTURE_EVENTS, 'past-camp')?.eventId, 'EVT-002');
  assert.equal(findEventByKey(FIXTURE_EVENTS, 'EVT-004'), null);
  assert.equal(findEventByKey(FIXTURE_EVENTS, 'EVT-005'), null);
  assert.equal(findEventByKey(FIXTURE_EVENTS, 'missing'), null);

  const subs = getSubEventsForEvent(FIXTURE_SUBEVENTS, 'EVT-001');
  assert.equal(subs.length, 2);
  assert.deepEqual(
    subs.map((s) => s.subEventId),
    ['SUB-001', 'SUB-002']
  );
});

test('date range and date-time formatters handle multi-day, single-day, and missing values', () => {
  assert.equal(formatDateRange('', ''), '');
  assert.ok(formatDateRange('2027-02-10', '2027-02-10').includes('2027'));
  assert.ok(!formatDateRange('2027-02-10', '2027-02-10').includes('–'));
  assert.ok(formatDateRange('2027-02-10', '2027-02-12').includes('–'));

  assert.equal(formatDateTime(''), '');
  assert.equal(formatDateTime('invalid'), '');
  assert.ok(formatDateTime('2027-02-10T09:00:00').includes('2027'));
});

test('EventDetailPage gates registrationUrl by Upcoming status and safe URL check', () => {
  const detailSource = fs.readFileSync(
    path.join(clientRoot, 'src/pages/EventDetailPage.jsx'),
    'utf8'
  );
  assert.ok(detailSource.includes("event.status === 'Upcoming'"));
  assert.ok(detailSource.includes('isSafeHttpUrl(registrationHref)'));
  assert.ok(detailSource.includes("rawFromSearch.startsWith('?')"));
});

test('EventDetailPage uses page-level headings for unavailable and error states', () => {
  const detailSource = fs.readFileSync(
    path.join(clientRoot, 'src/pages/EventDetailPage.jsx'),
    'utf8'
  );

  assert.equal((detailSource.match(/titleAs="h1"/g) || []).length, 2);
  assert.ok(detailSource.includes('title="Event unavailable"'));
  assert.ok(detailSource.includes('title="Unable to load event"'));
});

test('SubEventCard omits unconfirmed parent metadata fallback and event filters surface invalid-query notice', () => {
  const subCardSource = fs.readFileSync(
    path.join(clientRoot, 'src/components/cards/SubEventCard.jsx'),
    'utf8'
  );
  assert.ok(!subCardSource.includes('parentDateLabel'));
  assert.ok(!subCardSource.includes('parentVenue'));

  const eventsPageSource = fs.readFileSync(
    path.join(clientRoot, 'src/pages/EventsPage.jsx'),
    'utf8'
  );
  assert.ok(eventsPageSource.includes('hasInvalidQueryFilter'));
});
