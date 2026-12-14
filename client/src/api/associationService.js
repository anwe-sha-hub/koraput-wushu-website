import {
  ASSOCIATION_MEMBERS_PLACEHOLDER,
  ASSOCIATION_PROFILE_PLACEHOLDER,
} from './associationPlaceholderData.js';

/**
 * Centralized association data loader.
 * Will connect to MongoDB-backed /api/profile and /api/members in the backend integration milestone.
 */
export function getAssociationProfile() {
  return ASSOCIATION_PROFILE_PLACEHOLDER;
}

export function getAssociationMembers() {
  return [...ASSOCIATION_MEMBERS_PLACEHOLDER].sort(
    (a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)
  );
}
