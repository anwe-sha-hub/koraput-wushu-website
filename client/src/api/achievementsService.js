import {
  ACHIEVEMENTS_PLACEHOLDER_ITEMS,
  ACHIEVEMENT_DISCIPLINE_FILTERS,
  ACHIEVEMENT_LEVEL_FILTERS,
  PROVISIONAL_COMPETITION_LEVELS,
  PROVISIONAL_DISCIPLINES,
  PROVISIONAL_RESULTS,
  PROVISIONAL_VERIFICATION_STATUSES,
} from './achievementsPlaceholderData.js';
import { isDemoModeEnabled, getDemoAchievements } from './demo/index.js';

const CANONICAL_ASSOCIATION_NAME = 'Koraput District Wushu Association';

const EXACT_KORAPUT_DISTRICT_VALUES = new Set(['koraput', 'koraput district']);
const EXACT_KORAPUT_ASSOCIATION_VALUES = new Set(['koraput district wushu association']);

function normalizeTextValue(value) {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

function isExactKoraputDistrict(value) {
  return EXACT_KORAPUT_DISTRICT_VALUES.has(normalizeTextValue(value));
}

function isExactKoraputAssociation(value) {
  return EXACT_KORAPUT_ASSOCIATION_VALUES.has(normalizeTextValue(value));
}

function isAcceptedKoraputAttribution(value) {
  return isExactKoraputDistrict(value) || isExactKoraputAssociation(value);
}

/**
 * Validates Koraput district/association attribution using only existing documented/source fields:
 * - District / association attribution fields: district, association, associationName,
 *   association_name, representing
 * - Documented recipient field (Overall Requirements 5.8) when it explicitly identifies
 *   the Koraput District Wushu Association (or conflicts with another association/district).
 *
 * Rules:
 * - Missing attribution never passes automatically (no default/implicit Koraput assumption).
 * - Uses exact normalized equality (no substring `.includes('koraput')` checks).
 * - All populated attribution fields must agree (`.every()`), rejecting any conflict.
 * - Note: Whether an explicit `district` or `representing` field is added to the backend
 *   Achievement schema remains a pending mentor decision.
 */
function evaluateKoraputAttribution(raw) {
  const districtValue = typeof raw.district === 'string' ? raw.district.trim() : '';
  const associationFields = [
    raw.association,
    raw.associationName,
    raw.association_name,
    raw.representing,
  ]
    .filter((value) => typeof value === 'string' && value.trim() !== '')
    .map((value) => value.trim());

  const recipientValue = typeof raw.recipient === 'string' ? raw.recipient.trim() : '';
  const recipientMentionsAssociation = isExactKoraputAssociation(recipientValue);
  const recipientNamesOtherEntity =
    recipientValue !== '' &&
    !recipientMentionsAssociation &&
    /\b(association|district|club|academy|federation)\b/i.test(recipientValue);

  if (recipientNamesOtherEntity) {
    return { isValid: false, districtAttribution: '', representingAssociation: '' };
  }

  const allPopulatedScopes = [
    ...(districtValue ? [districtValue] : []),
    ...associationFields,
    ...(recipientMentionsAssociation ? [recipientValue] : []),
  ];

  if (allPopulatedScopes.length === 0) {
    return { isValid: false, districtAttribution: '', representingAssociation: '' };
  }

  if (districtValue && !isExactKoraputDistrict(districtValue)) {
    return { isValid: false, districtAttribution: '', representingAssociation: '' };
  }

  if (!associationFields.every(isAcceptedKoraputAttribution)) {
    return { isValid: false, districtAttribution: '', representingAssociation: '' };
  }

  if (!allPopulatedScopes.every(isAcceptedKoraputAttribution)) {
    return { isValid: false, districtAttribution: '', representingAssociation: '' };
  }

  const explicitAssociationEstablished =
    associationFields.some(isExactKoraputAssociation) || recipientMentionsAssociation;

  return {
    isValid: true,
    districtAttribution: districtValue,
    representingAssociation: explicitAssociationEstablished ? CANONICAL_ASSOCIATION_NAME : '',
    publicRecipient: recipientMentionsAssociation ? CANONICAL_ASSOCIATION_NAME : '',
  };
}

/**
 * Normalizes camelCase and snake_case Achievement records without requiring athleteId,
 * without assuming isPublished/isVisible, and strictly stripping proofDocument and
 * unapproved individual athlete identities.
 */
export function normalizeAchievementRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const competitionName = raw.competitionName ?? raw.competition_name ?? '';
  const resultOrMedal = raw.resultOrMedal ?? raw.result_or_medal ?? '';
  const rawTitle = raw.achievementTitle ?? raw.achievement_title ?? '';
  const attribution = evaluateKoraputAttribution(raw);

  return {
    achievementId: raw.achievementId ?? raw.achievement_id ?? '',
    achievementTitle:
      rawTitle || (resultOrMedal && competitionName ? `${resultOrMedal} — ${competitionName}` : ''),
    // Individual athlete names (athleteName / athleteId) are kept hidden until explicit
    // public identity approval rules are confirmed by the mentor.
    publicRecipient: attribution.publicRecipient || '',
    representingAssociation: attribution.representingAssociation || '',
    districtAttribution: attribution.districtAttribution || '',
    hasKoraputContext: attribution.isValid,
    competitionName,
    competitionLevel: raw.competitionLevel ?? raw.competition_level ?? '',
    competitionDate: raw.competitionDate ?? raw.competition_date ?? '',
    venue: raw.venue ?? '',
    discipline: raw.discipline ?? '',
    ageOrWeightCategory: raw.ageOrWeightCategory ?? raw.age_or_weight_category ?? '',
    resultOrMedal,
    photo: raw.photo ?? '',
    description: raw.description ?? '',
    verificationStatus: raw.verificationStatus ?? raw.verification_status ?? '',
    isDemo: raw.isDemo === true,
  };
}

/**
 * Strict validation of public Achievements:
 * - Must have verificationStatus === 'Verified' (no isPublished/isVisible assumption yet).
 * - Must explicitly establish Koraput district/association attribution without conflicts
 *   across all competition levels (District, State, National, International).
 * - Rejects invalid provisional enum values rather than silently converting them.
 */
export function isValidPublicAchievement(record) {
  if (!record || record.isDemo === true || record.hasKoraputContext !== true) return false;
  if (!record.competitionName || !record.resultOrMedal) return false;
  if (!PROVISIONAL_VERIFICATION_STATUSES.includes(record.verificationStatus)) return false;
  if (record.verificationStatus !== 'Verified') return false;
  if (!PROVISIONAL_RESULTS.includes(record.resultOrMedal)) return false;
  if (
    record.competitionLevel &&
    !PROVISIONAL_COMPETITION_LEVELS.includes(record.competitionLevel)
  ) {
    return false;
  }
  if (record.discipline && !PROVISIONAL_DISCIPLINES.includes(record.discipline)) {
    return false;
  }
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

export function normalizeDisciplineFilter(discipline) {
  return normalizeQueryChoice(discipline, ACHIEVEMENT_DISCIPLINE_FILTERS);
}

export function normalizeLevelFilter(level) {
  return normalizeQueryChoice(level, ACHIEVEMENT_LEVEL_FILTERS);
}

export function filterAchievementItems(
  sourceItems = [],
  { discipline = 'All', level = 'All' } = {}
) {
  const { value: activeDiscipline } = normalizeDisciplineFilter(discipline);
  const { value: activeLevel } = normalizeLevelFilter(level);

  const valid = sourceItems.map(normalizeAchievementRecord).filter(isValidPublicAchievement);

  const filtered = valid.filter((item) => {
    if (activeDiscipline !== 'All' && item.discipline !== activeDiscipline) return false;
    if (activeLevel !== 'All' && item.competitionLevel !== activeLevel) return false;
    return true;
  });

  return [...filtered].sort(
    (a, b) => new Date(b.competitionDate || 0) - new Date(a.competitionDate || 0)
  );
}

export function computeVerifiedSummary(items = []) {
  return items.reduce(
    (acc, item) => {
      if (item?.isDemo === true) return acc;
      acc.total += 1;
      if (item.resultOrMedal === 'Gold') acc.gold += 1;
      else if (item.resultOrMedal === 'Silver') acc.silver += 1;
      else if (item.resultOrMedal === 'Bronze') acc.bronze += 1;
      return acc;
    },
    { total: 0, gold: 0, silver: 0, bronze: 0 }
  );
}

/**
 * Returns demo achievement records normalized for display, without filtering through
 * isValidPublicAchievement. Demo records are never included in verified counts,
 * medal totals, or filter results for verified records.
 */
export function getDemoAchievementItems({ discipline = 'All', level = 'All' } = {}) {
  if (!isDemoModeEnabled()) return [];
  const { value: activeDiscipline } = normalizeDisciplineFilter(discipline);
  const { value: activeLevel } = normalizeLevelFilter(level);
  return getDemoAchievements()
    .map(normalizeAchievementRecord)
    .filter((item) => {
      if (activeDiscipline !== 'All' && item.discipline !== activeDiscipline) return false;
      if (activeLevel !== 'All' && item.competitionLevel !== activeLevel) return false;
      return true;
    });
}

/**
 * Centralized Achievements loader.
 * Will connect to MongoDB-backed GET /api/achievements in the backend integration milestone.
 */
export async function getAchievementsList({ discipline = 'All', level = 'All' } = {}) {
  const disciplineQuery = normalizeDisciplineFilter(discipline);
  const levelQuery = normalizeLevelFilter(level);
  const items = filterAchievementItems(ACHIEVEMENTS_PLACEHOLDER_ITEMS, {
    discipline: disciplineQuery.value,
    level: levelQuery.value,
  });

  const demoItems = getDemoAchievementItems({
    discipline: disciplineQuery.value,
    level: levelQuery.value,
  });

  return {
    items,
    demoItems,
    summary: computeVerifiedSummary(items),
    activeDiscipline: disciplineQuery.value,
    activeLevel: levelQuery.value,
    hasInvalidFilter: disciplineQuery.isInvalid || levelQuery.isInvalid,
  };
}

export {
  ACHIEVEMENT_DISCIPLINE_FILTERS,
  ACHIEVEMENT_LEVEL_FILTERS,
  PROVISIONAL_COMPETITION_LEVELS,
  PROVISIONAL_DISCIPLINES,
  PROVISIONAL_RESULTS,
  PROVISIONAL_VERIFICATION_STATUSES,
};
