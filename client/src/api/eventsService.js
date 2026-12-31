import {
  EVENTS_PLACEHOLDER_ITEMS,
  EVENT_STATUS_FILTERS,
  EVENT_TYPE_FILTERS,
  PROVISIONAL_EVENT_STATUSES,
  PROVISIONAL_EVENT_TYPES,
  SUBEVENTS_PLACEHOLDER_ITEMS,
} from './eventsPlaceholderData.js';
import { isDemoModeEnabled, getDemoEvents, getDemoSubEvents } from './demo/index.js';

export function normalizeEventRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;

  return {
    eventId: raw.eventId ?? raw.event_id ?? '',
    // slug is a frontend routing consideration; eventId remains the confirmed identifier.
    slug: raw.slug ?? '',
    eventTitle: raw.eventTitle ?? raw.event_title ?? '',
    eventType: raw.eventType ?? raw.event_type ?? '',
    description: raw.description ?? '',
    startDate: raw.startDate ?? raw.start_date ?? '',
    endDate: raw.endDate ?? raw.end_date ?? '',
    venue: raw.venue ?? '',
    registrationUrl: raw.registrationUrl ?? raw.registration_url ?? '',
    poster: raw.poster ?? '',
    coverPhoto: raw.coverPhoto ?? raw.cover_photo ?? '',
    status: raw.status ?? '',
    isPublished: raw.isPublished ?? raw.is_published ?? false,
    isDemo: raw.isDemo === true,
  };
}

export function normalizeSubEventRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;

  return {
    subEventId: raw.subEventId ?? raw.subevent_id ?? '',
    parentEventId: raw.parentEventId ?? raw.parent_event_id ?? '',
    title: raw.title ?? '',
    description: raw.description ?? '',
    dateTime: raw.dateTime ?? raw.date_time ?? '',
    venueOrLocation: raw.venueOrLocation ?? raw.venue_or_location ?? '',
    posterOrImage: raw.posterOrImage ?? raw.poster_or_image ?? '',
    isDemo: raw.isDemo === true,
  };
}

/**
 * Strict validation of Event record integrity:
 * Invalid status or eventType values on records are rejected rather than coerced.
 */
export function isValidEventRecord(event) {
  if (!event || event.isPublished !== true) return false;
  if (!event.eventId || !event.eventTitle || !event.startDate) return false;
  if (!PROVISIONAL_EVENT_STATUSES.includes(event.status)) return false;
  if (event.eventType && !PROVISIONAL_EVENT_TYPES.includes(event.eventType)) return false;
  return true;
}

function normalizeQueryChoice(value, allowedOptions) {
  if (!value || typeof value !== 'string') return { value: 'All', isInvalid: false };
  const trimmed = value.trim();
  if (!trimmed) return { value: 'All', isInvalid: false };
  const match = allowedOptions.find((option) => option.toLowerCase() === trimmed.toLowerCase());
  if (match) return { value: match, isInvalid: false };
  return { value: 'All', isInvalid: true };
}

export function normalizeStatusFilter(status) {
  return normalizeQueryChoice(status, EVENT_STATUS_FILTERS);
}

export function normalizeTypeFilter(eventType) {
  return normalizeQueryChoice(eventType, EVENT_TYPE_FILTERS);
}

export function filterEventItems(sourceEvents = [], { status = 'All', eventType = 'All' } = {}) {
  const { value: activeStatus } = normalizeStatusFilter(status);
  const { value: activeType } = normalizeTypeFilter(eventType);

  const validEvents = sourceEvents.map(normalizeEventRecord).filter(isValidEventRecord);

  const filtered = validEvents.filter((event) => {
    if (activeStatus !== 'All' && event.status !== activeStatus) return false;
    if (activeType !== 'All' && event.eventType !== activeType) return false;
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (a.status === 'Upcoming' && b.status !== 'Upcoming') return -1;
    if (a.status !== 'Upcoming' && b.status === 'Upcoming') return 1;
    const dateA = new Date(a.startDate).getTime() || 0;
    const dateB = new Date(b.startDate).getTime() || 0;
    return a.status === 'Upcoming' ? dateA - dateB : dateB - dateA;
  });
}

/**
 * Isolated Sub-event lookup by parentEventId.
 * Sub-event visibility filtering (isVisible / isPublished) is intentionally not implemented
 * until mentor confirmation per project architecture constraints.
 */
export function getSubEventsForEvent(sourceSubEvents = [], eventId) {
  if (!eventId || typeof eventId !== 'string') return [];
  return sourceSubEvents
    .map(normalizeSubEventRecord)
    .filter((sub) => sub && sub.subEventId && sub.title && sub.parentEventId === eventId);
}

export function findEventByKey(sourceEvents = [], eventKey) {
  if (!eventKey || typeof eventKey !== 'string') return null;
  const trimmed = eventKey.trim();
  if (!trimmed) return null;

  const validEvents = sourceEvents.map(normalizeEventRecord).filter(isValidEventRecord);
  return (
    validEvents.find(
      (event) => event.eventId === trimmed || (event.slug && event.slug === trimmed)
    ) || null
  );
}

/**
 * Centralized Events loader.
 * Will connect to MongoDB-backed GET /api/events and GET /api/events/:eventId in the backend milestone.
 */
export async function getEventsList({ status = 'All', eventType = 'All' } = {}) {
  const statusQuery = normalizeStatusFilter(status);
  const typeQuery = normalizeTypeFilter(eventType);
  const realItems = filterEventItems(EVENTS_PLACEHOLDER_ITEMS, {
    status: statusQuery.value,
    eventType: typeQuery.value,
  });

  const demoItems = isDemoModeEnabled()
    ? filterEventItems(getDemoEvents(), {
        status: statusQuery.value,
        eventType: typeQuery.value,
      })
    : [];

  const items = [...realItems, ...demoItems];

  return {
    items,
    activeStatus: statusQuery.value,
    activeType: typeQuery.value,
    hasInvalidFilter: statusQuery.isInvalid || typeQuery.isInvalid,
    subEventCounts: items.reduce((acc, event) => {
      acc[event.eventId] = getSubEventsForEvent(
        isDemoModeEnabled() ? getDemoSubEvents() : SUBEVENTS_PLACEHOLDER_ITEMS,
        event.eventId
      ).length;
      return acc;
    }, {}),
  };
}

export async function getEventDetailByKey(eventKey) {
  const realEvent = findEventByKey(EVENTS_PLACEHOLDER_ITEMS, eventKey);
  if (realEvent) {
    const subEvents = getSubEventsForEvent(SUBEVENTS_PLACEHOLDER_ITEMS, realEvent.eventId);
    return { event: realEvent, subEvents };
  }

  if (isDemoModeEnabled()) {
    const demoEvent = findEventByKey(getDemoEvents(), eventKey);
    if (demoEvent) {
      const subEvents = getSubEventsForEvent(getDemoSubEvents(), demoEvent.eventId);
      return { event: demoEvent, subEvents };
    }
  }

  return null;
}

export {
  EVENT_STATUS_FILTERS,
  EVENT_TYPE_FILTERS,
  PROVISIONAL_EVENT_STATUSES,
  PROVISIONAL_EVENT_TYPES,
};
