/**
 * Temporary placeholder contract for Achievements prior to MongoDB API integration.
 * Derived from Overall Requirements v1.0 (5.8), Revised Data Model, and Data Fields (Section 6).
 *
 * Provisional & Pending Decisions:
 * - Competition levels, disciplines, results, and verification statuses are provisional enums.
 * - Achievement publication relies strictly on verificationStatus === 'Verified' until an
 *   explicit isPublished / isVisible policy is confirmed by the mentor.
 * - Individual athlete names remain hidden until explicit public identity approval rules are confirmed.
 * - proofDocument is internal verification evidence and must never be exposed publicly.
 * - Do not invent athletes, medal counts, competition results, dates, or photographs.
 */

export const PROVISIONAL_COMPETITION_LEVELS = ['District', 'State', 'National', 'International'];

export const PROVISIONAL_DISCIPLINES = ['Taolu', 'Sanda', 'Other'];

export const PROVISIONAL_RESULTS = ['Gold', 'Silver', 'Bronze', 'Position', 'Participation'];

export const PROVISIONAL_VERIFICATION_STATUSES = ['Pending', 'Verified'];

export const ACHIEVEMENT_DISCIPLINE_FILTERS = ['All', ...PROVISIONAL_DISCIPLINES];

export const ACHIEVEMENT_LEVEL_FILTERS = ['All', ...PROVISIONAL_COMPETITION_LEVELS];

// Strictly empty until verified Koraput district association achievements are supplied.
export const ACHIEVEMENTS_PLACEHOLDER_ITEMS = [];
