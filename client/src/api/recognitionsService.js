import {
  PROVISIONAL_RECOGNITION_VERIFICATION_STATUSES,
  PROVISIONAL_RECORD_TYPES,
  RECOGNITIONS_PLACEHOLDER_ITEMS,
  RECOGNITION_TYPE_FILTERS,
} from './recognitionsPlaceholderData.js';
import { isDemoModeEnabled, getDemoRecognitions } from './demo/index.js';

/**
 * Normalizes camelCase and snake_case Recognition records.
 * documentFile (document_file) is intentionally withheld from public output until an
 * explicit public-authorization field is confirmed by the mentor.
 */
export function normalizeRecognitionRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;

  return {
    recordId: raw.recordId ?? raw.record_id ?? '',
    recordType: raw.recordType ?? raw.record_type ?? '',
    title: raw.title ?? '',
    issuingOrganisation: raw.issuingOrganisation ?? raw.issuing_organisation ?? '',
    issueDate: raw.issueDate ?? raw.issue_date ?? '',
    validUntil: raw.validUntil ?? raw.valid_until ?? '',
    publicDescription: raw.publicDescription ?? raw.public_description ?? '',
    verificationStatus: raw.verificationStatus ?? raw.verification_status ?? '',
    isPublished: raw.isPublished ?? raw.is_published ?? false,
    isDemo: raw.isDemo === true,
  };
}

/**
 * Strict validation of public Recognitions:
 * - Requires both verificationStatus === 'Verified' AND isPublished === true.
 * - Rejects invalid provisional enum values rather than silently converting them.
 */
export function isValidPublicRecognition(record) {
  if (!record || !record.title) return false;
  if (!PROVISIONAL_RECORD_TYPES.includes(record.recordType)) return false;
  if (!PROVISIONAL_RECOGNITION_VERIFICATION_STATUSES.includes(record.verificationStatus)) {
    return false;
  }
  if (record.verificationStatus !== 'Verified' || record.isPublished !== true) {
    return false;
  }
  return true;
}

export function normalizeRecordTypeFilter(recordType) {
  if (!recordType || typeof recordType !== 'string') return { value: 'All', isInvalid: false };
  const trimmed = recordType.trim();
  if (!trimmed) return { value: 'All', isInvalid: false };
  const match = RECOGNITION_TYPE_FILTERS.find(
    (option) => option.toLowerCase() === trimmed.toLowerCase()
  );
  if (match) return { value: match, isInvalid: false };
  return { value: 'All', isInvalid: true };
}

export function filterRecognitionItems(sourceItems = [], { recordType = 'All' } = {}) {
  const { value: activeType } = normalizeRecordTypeFilter(recordType);
  const valid = sourceItems.map(normalizeRecognitionRecord).filter(isValidPublicRecognition);

  const filtered =
    activeType === 'All' ? valid : valid.filter((item) => item.recordType === activeType);

  return [...filtered].sort((a, b) => new Date(b.issueDate || 0) - new Date(a.issueDate || 0));
}

/**
 * Centralized Recognitions loader.
 * Will connect to MongoDB-backed GET /api/recognitions in the backend integration milestone.
 */
export async function getRecognitionsList({ recordType = 'All' } = {}) {
  const typeQuery = normalizeRecordTypeFilter(recordType);
  const realItems = filterRecognitionItems(RECOGNITIONS_PLACEHOLDER_ITEMS, {
    recordType: typeQuery.value,
  });

  const demoItems = isDemoModeEnabled()
    ? filterRecognitionItems(getDemoRecognitions(), {
        recordType: typeQuery.value,
      })
    : [];

  const items = [...realItems, ...demoItems];

  return {
    items,
    activeType: typeQuery.value,
    hasInvalidFilter: typeQuery.isInvalid,
  };
}

export {
  PROVISIONAL_RECOGNITION_VERIFICATION_STATUSES,
  PROVISIONAL_RECORD_TYPES,
  RECOGNITION_TYPE_FILTERS,
};
