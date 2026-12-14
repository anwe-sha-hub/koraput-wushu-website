/**
 * Temporary placeholder contract for Recognitions & Affiliations prior to MongoDB API integration.
 * Derived from Overall Requirements v1.0 (5.10), Revised Data Model, and Data Fields (Section 10).
 *
 * Provisional & Pending Decisions:
 * - recordType and verificationStatus enums are provisional until confirmed.
 * - Both verificationStatus === 'Verified' and isPublished === true are required for public display.
 * - documentFile remains private by default until an explicit public-authorization schema field
 *   is confirmed by the mentor.
 * - Partners / Sponsors remain excluded until explicitly approved.
 */

export const PROVISIONAL_RECORD_TYPES = [
  'Recognition',
  'Affiliation',
  'Certificate',
  'Registration',
];

export const PROVISIONAL_RECOGNITION_VERIFICATION_STATUSES = ['Pending', 'Verified'];

export const RECOGNITION_TYPE_FILTERS = ['All', ...PROVISIONAL_RECORD_TYPES];

// Strictly empty until verified association recognitions and affiliations are supplied.
export const RECOGNITIONS_PLACEHOLDER_ITEMS = [];
