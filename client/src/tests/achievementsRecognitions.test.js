import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { ACHIEVEMENTS_PLACEHOLDER_ITEMS } from '../api/achievementsPlaceholderData.js';
import { DEMO_ACHIEVEMENTS } from '../api/demo/index.js';
import {
  computeVerifiedSummary,
  filterAchievementItems,
  getAchievementsList,
  isValidPublicAchievement,
  normalizeAchievementRecord,
  normalizeDisciplineFilter,
  normalizeLevelFilter,
} from '../api/achievementsService.js';
import { RECOGNITIONS_PLACEHOLDER_ITEMS } from '../api/recognitionsPlaceholderData.js';
import {
  filterRecognitionItems,
  getRecognitionsList,
  isValidPublicRecognition,
  normalizeRecognitionRecord,
  normalizeRecordTypeFilter,
} from '../api/recognitionsService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '../..');

const FIXTURE_ACHIEVEMENTS = [
  {
    achievement_id: 'ACH-001',
    athlete_id: 'ATH-001',
    athlete_name: 'Private Athlete Name',
    competition_name: 'Odisha State Wushu Championship',
    competition_level: 'State',
    competition_date: '2026-11-12',
    venue: 'Cuttack',
    discipline: 'Taolu',
    result_or_medal: 'Gold',
    proof_document: 'https://private.example.com/proof.pdf',
    verification_status: 'Verified',
    district: 'Koraput',
  },
  {
    achievementId: 'ACH-002',
    achievementTitle: 'National Sanda Representation',
    competitionName: 'National Wushu Championship',
    competitionLevel: 'National',
    competitionDate: '2026-12-01',
    discipline: 'Sanda',
    resultOrMedal: 'Bronze',
    verificationStatus: 'Verified',
    representing: 'Koraput District Wushu Association',
  },
  {
    achievementId: 'ACH-003',
    competitionName: 'Pending Verification Event',
    competitionLevel: 'District',
    discipline: 'Taolu',
    resultOrMedal: 'Silver',
    verificationStatus: 'Pending',
    district: 'Koraput',
  },
  {
    achievementId: 'ACH-004',
    competitionName: 'Other District Result',
    competitionLevel: 'State',
    discipline: 'Sanda',
    resultOrMedal: 'Gold',
    verificationStatus: 'Verified',
    district: 'Khordha',
  },
  {
    achievementId: 'ACH-005',
    competitionName: 'Invalid Medal Enum',
    competitionLevel: 'District',
    discipline: 'Taolu',
    resultOrMedal: 'Trophy',
    verificationStatus: 'Verified',
    district: 'Koraput',
  },
  {
    achievementId: 'ACH-006',
    competitionName: 'Invalid Discipline Enum',
    competitionLevel: 'District',
    discipline: 'Karate',
    resultOrMedal: 'Gold',
    verificationStatus: 'Verified',
    district: 'Koraput',
  },
];

const FIXTURE_RECOGNITIONS = [
  {
    record_id: 'REC-001',
    record_type: 'Affiliation',
    title: 'District Affiliation Record',
    issuing_organisation: 'State Association',
    issue_date: '2026-06-01',
    document_file: 'https://private.example.com/certificate.pdf',
    verification_status: 'Verified',
    is_published: true,
  },
  {
    recordId: 'REC-002',
    recordType: 'Recognition',
    title: 'Verified But Unpublished',
    verificationStatus: 'Verified',
    isPublished: false,
  },
  {
    recordId: 'REC-003',
    recordType: 'Certificate',
    title: 'Published But Pending Verification',
    verificationStatus: 'Pending',
    isPublished: true,
  },
  {
    recordId: 'REC-004',
    recordType: 'Sponsor',
    title: 'Invalid Record Type Enum',
    verificationStatus: 'Verified',
    isPublished: true,
  },
];

test('production placeholder arrays for Achievements and Recognitions remain empty', async () => {
  assert.equal(ACHIEVEMENTS_PLACEHOLDER_ITEMS.length, 0);
  assert.equal(RECOGNITIONS_PLACEHOLDER_ITEMS.length, 0);

  const achList = await getAchievementsList();
  assert.equal(achList.items.length, 0);
  assert.equal(achList.summary.total, 0);

  const recList = await getRecognitionsList();
  assert.equal(recList.items.length, 0);
});

test('achievements normalization supports documented schemas without athleteId, strips proofDocument, hides athlete names, and avoids hardcoded association labels', () => {
  const first = normalizeAchievementRecord(FIXTURE_ACHIEVEMENTS[0]);
  assert.equal(first.achievementId, 'ACH-001');
  assert.equal(first.achievementTitle, 'Gold — Odisha State Wushu Championship');
  assert.equal('proofDocument' in first, false);
  assert.equal('proof_document' in first, false);
  assert.equal('athleteName' in first, false);
  assert.equal('athleteId' in first, false);
  assert.equal('isPublished' in first, false);
  assert.equal('isVisible' in first, false);
  assert.equal(first.districtAttribution, 'Koraput');
  assert.equal(first.representingAssociation, '');
  assert.equal(first.publicRecipient, '');

  const second = normalizeAchievementRecord(FIXTURE_ACHIEVEMENTS[1]);
  assert.equal(second.achievementTitle, 'National Sanda Representation');
  assert.equal(second.representingAssociation, 'Koraput District Wushu Association');
  assert.equal(isValidPublicAchievement(second), true);
});

test('district attribution validation rejects missing, conflicting, Khordha, Outside Koraput, and unattributed National records', () => {
  const missingAttribution = normalizeAchievementRecord({
    achievementId: 'ACH-MISS',
    competitionName: 'District Wushu Championship',
    competitionLevel: 'District',
    resultOrMedal: 'Gold',
    verificationStatus: 'Verified',
  });
  assert.equal(missingAttribution.representingAssociation, '');
  assert.equal(missingAttribution.publicRecipient, '');
  assert.equal(isValidPublicAchievement(missingAttribution), false);

  const exactKoraput = normalizeAchievementRecord({
    achievementId: 'ACH-EXACT',
    competitionName: 'District Wushu Championship',
    competitionLevel: 'District',
    resultOrMedal: 'Gold',
    verificationStatus: 'Verified',
    district: 'Koraput',
  });
  assert.equal(isValidPublicAchievement(exactKoraput), true);

  const khordhaAttribution = normalizeAchievementRecord(FIXTURE_ACHIEVEMENTS[3]);
  assert.equal(isValidPublicAchievement(khordhaAttribution), false);

  const koraputKhordhaConflict = normalizeAchievementRecord({
    achievementId: 'ACH-CONFLICT',
    competitionName: 'Odisha State Wushu Championship',
    competitionLevel: 'State',
    resultOrMedal: 'Silver',
    verificationStatus: 'Verified',
    district: 'Koraput',
    representing: 'Khordha',
  });
  assert.equal(isValidPublicAchievement(koraputKhordhaConflict), false);

  const outsideKoraput = normalizeAchievementRecord({
    achievementId: 'ACH-OUTSIDE',
    competitionName: 'Invitational Championship',
    competitionLevel: 'State',
    resultOrMedal: 'Bronze',
    verificationStatus: 'Verified',
    district: 'Outside Koraput',
  });
  assert.equal(isValidPublicAchievement(outsideKoraput), false);

  const nationalWithoutAttribution = normalizeAchievementRecord({
    achievementId: 'ACH-NAT-NO-ATTR',
    competitionName: 'National Wushu Championship',
    competitionLevel: 'National',
    resultOrMedal: 'Gold',
    verificationStatus: 'Verified',
  });
  assert.equal(isValidPublicAchievement(nationalWithoutAttribution), false);

  const nationalWithExplicitKoraput = normalizeAchievementRecord({
    achievementId: 'ACH-NAT-KORAPUT',
    competitionName: 'National Wushu Championship',
    competitionLevel: 'National',
    resultOrMedal: 'Gold',
    verificationStatus: 'Verified',
    representing: 'Koraput District Wushu Association',
  });
  assert.equal(isValidPublicAchievement(nationalWithExplicitKoraput), true);
  assert.equal(
    nationalWithExplicitKoraput.representingAssociation,
    'Koraput District Wushu Association'
  );
});

test('achievements require Verified status and reject invalid enums without coercion', () => {
  assert.equal(
    isValidPublicAchievement(normalizeAchievementRecord(FIXTURE_ACHIEVEMENTS[2])),
    false
  );
  assert.equal(
    isValidPublicAchievement(normalizeAchievementRecord(FIXTURE_ACHIEVEMENTS[4])),
    false
  );
  assert.equal(
    isValidPublicAchievement(normalizeAchievementRecord(FIXTURE_ACHIEVEMENTS[5])),
    false
  );

  const allValid = filterAchievementItems(FIXTURE_ACHIEVEMENTS);
  assert.equal(allValid.length, 2);
  assert.equal(allValid[0].achievementId, 'ACH-002');
  assert.equal(allValid[1].achievementId, 'ACH-001');

  const summary = computeVerifiedSummary(allValid);
  assert.deepEqual(summary, { total: 2, gold: 1, silver: 0, bronze: 1 });
});

test('fictional demo achievements are excluded from verified records and medal totals', async () => {
  assert.ok(
    DEMO_ACHIEVEMENTS.every(
      (achievement) => achievement.isDemo === true && achievement.verificationStatus !== 'Verified'
    )
  );

  const incorrectlyVerifiedDemoRecords = DEMO_ACHIEVEMENTS.map((achievement) => ({
    ...achievement,
    verificationStatus: 'Verified',
  }));
  const normalizedDemoRecords = incorrectlyVerifiedDemoRecords.map(normalizeAchievementRecord);

  assert.ok(normalizedDemoRecords.every((record) => !isValidPublicAchievement(record)));
  assert.deepEqual(filterAchievementItems(incorrectlyVerifiedDemoRecords), []);

  const verifiedRealRecord = normalizeAchievementRecord(FIXTURE_ACHIEVEMENTS[0]);
  assert.equal(isValidPublicAchievement(verifiedRealRecord), true);
  assert.deepEqual(computeVerifiedSummary([...normalizedDemoRecords, verifiedRealRecord]), {
    total: 1,
    gold: 1,
    silver: 0,
    bronze: 0,
  });

  const previousDemoSetting = process.env.VITE_DEMO_DATA;
  try {
    process.env.VITE_DEMO_DATA = 'true';
    const demoResult = await getAchievementsList();
    assert.deepEqual(demoResult.items, []);
    assert.deepEqual(demoResult.summary, { total: 0, gold: 0, silver: 0, bronze: 0 });
  } finally {
    if (previousDemoSetting === undefined) {
      delete process.env.VITE_DEMO_DATA;
    } else {
      process.env.VITE_DEMO_DATA = previousDemoSetting;
    }
  }
});

test('Sanda demo achievements use Sanda imagery', () => {
  const sandaAchievements = DEMO_ACHIEVEMENTS.filter(
    (achievement) => achievement.discipline === 'Sanda' && achievement.photo
  );
  assert.ok(sandaAchievements.length > 0);
  assert.ok(
    sandaAchievements.every((achievement) =>
      achievement.photo.endsWith('/images/sanda-practice-illustration.jpg')
    )
  );
});

test('achievements URL filters normalize case-insensitively and flag invalid query values', () => {
  assert.deepEqual(normalizeDisciplineFilter('taolu'), { value: 'Taolu', isInvalid: false });
  assert.deepEqual(normalizeDisciplineFilter('bogus'), { value: 'All', isInvalid: true });
  assert.deepEqual(normalizeLevelFilter('national'), { value: 'National', isInvalid: false });
  assert.deepEqual(normalizeLevelFilter('bogus'), { value: 'All', isInvalid: true });

  const stateTaolu = filterAchievementItems(FIXTURE_ACHIEVEMENTS, {
    discipline: 'Taolu',
    level: 'State',
  });
  assert.equal(stateTaolu.length, 1);
  assert.equal(stateTaolu[0].achievementId, 'ACH-001');
});

test('recognitions require Verified AND isPublished, suppress documentFile, and reject invalid enums', () => {
  const normalized = normalizeRecognitionRecord(FIXTURE_RECOGNITIONS[0]);
  assert.equal(normalized.recordId, 'REC-001');
  assert.equal('documentFile' in normalized, false);
  assert.equal('document_file' in normalized, false);

  assert.equal(isValidPublicRecognition(normalizeRecognitionRecord(FIXTURE_RECOGNITIONS[0])), true);
  assert.equal(
    isValidPublicRecognition(normalizeRecognitionRecord(FIXTURE_RECOGNITIONS[1])),
    false
  );
  assert.equal(
    isValidPublicRecognition(normalizeRecognitionRecord(FIXTURE_RECOGNITIONS[2])),
    false
  );
  assert.equal(
    isValidPublicRecognition(normalizeRecognitionRecord(FIXTURE_RECOGNITIONS[3])),
    false
  );

  const filtered = filterRecognitionItems(FIXTURE_RECOGNITIONS, { recordType: 'Affiliation' });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].recordId, 'REC-001');

  assert.deepEqual(normalizeRecordTypeFilter('certificate'), {
    value: 'Certificate',
    isInvalid: false,
  });
  assert.deepEqual(normalizeRecordTypeFilter('partner'), { value: 'All', isInvalid: true });
});

test('AchievementCard, RecognitionCard, and RecognitionsPage keep proofDocument, documentFile, athleteName, and Partners hidden', () => {
  const achCard = fs.readFileSync(
    path.join(clientRoot, 'src/components/cards/AchievementCard.jsx'),
    'utf8'
  );
  assert.ok(!achCard.includes('proofDocument'));
  assert.ok(!achCard.includes('athleteName'));

  const recCard = fs.readFileSync(
    path.join(clientRoot, 'src/components/cards/RecognitionCard.jsx'),
    'utf8'
  );
  assert.ok(!recCard.includes('documentFile'));

  const recPage = fs.readFileSync(path.join(clientRoot, 'src/pages/RecognitionsPage.jsx'), 'utf8');
  assert.ok(!recPage.toLowerCase().includes('sponsor'));
  assert.ok(!recPage.toLowerCase().includes('partner'));
});

test('all demo achievements have non-empty photo fields', () => {
  assert.ok(DEMO_ACHIEVEMENTS.length > 0);
  assert.ok(
    DEMO_ACHIEVEMENTS.every(
      (achievement) => typeof achievement.photo === 'string' && achievement.photo.trim() !== ''
    )
  );
});

test('demo achievement photos use discipline-appropriate existing assets', () => {
  const taoluAchievements = DEMO_ACHIEVEMENTS.filter(
    (achievement) => achievement.discipline === 'Taolu' && achievement.photo
  );
  const sandaAchievements = DEMO_ACHIEVEMENTS.filter(
    (achievement) => achievement.discipline === 'Sanda' && achievement.photo
  );

  assert.ok(taoluAchievements.length > 0);
  assert.ok(sandaAchievements.length > 0);

  assert.ok(
    taoluAchievements.every((achievement) =>
      achievement.photo.endsWith('/images/taolu-forms-illustration.jpg')
    )
  );
  assert.ok(
    sandaAchievements.every((achievement) =>
      achievement.photo.endsWith('/images/sanda-practice-illustration.jpg')
    )
  );
});
