import {
  ASSOCIATION_MEMBERS_PLACEHOLDER,
  ASSOCIATION_PROFILE_PLACEHOLDER,
} from './associationPlaceholderData.js';
import { isDemoModeEnabled, getDemoMembers } from './demo/index.js';

/**
 * Centralized association data loader.
 * Will connect to MongoDB-backed /api/profile and /api/members in the backend integration milestone.
 */
export async function getAssociationProfile() {
  return ASSOCIATION_PROFILE_PLACEHOLDER;
}

export async function getAssociationMembers() {
  const realMembers = [...ASSOCIATION_MEMBERS_PLACEHOLDER];
  const demoMembers = isDemoModeEnabled() ? [...getDemoMembers()] : [];

  return [...realMembers, ...demoMembers].sort(
    (a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)
  );
}
