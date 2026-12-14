/**
 * Temporary placeholder contract for Events and Sub-events prior to MongoDB API integration.
 * Derived from Overall Requirements v1.0 (5.4 & 5.5), Revised Data Model, and Data Fields (Section 7).
 *
 * Provisional Enums:
 * - PROVISIONAL_EVENT_STATUSES and PROVISIONAL_EVENT_TYPES are draft lists awaiting mentor confirmation.
 * - Sub-event visibility fields (isVisible / isPublished) are intentionally omitted until confirmed.
 * - Do not invent events, dates, venues, posters, registration links, or sub-events.
 */

export const PROVISIONAL_EVENT_STATUSES = ['Upcoming', 'Completed', 'Cancelled'];

export const PROVISIONAL_EVENT_TYPES = [
  'Competition',
  'Championship',
  'Camp',
  'Workshop',
  'Meeting',
  'Other',
];

export const EVENT_STATUS_FILTERS = ['All', ...PROVISIONAL_EVENT_STATUSES];

export const EVENT_TYPE_FILTERS = ['All', ...PROVISIONAL_EVENT_TYPES];

// Strictly empty until verified association events and sub-events are supplied.
export const EVENTS_PLACEHOLDER_ITEMS = [];

export const SUBEVENTS_PLACEHOLDER_ITEMS = [];
