import assert from 'node:assert/strict';
import test from 'node:test';
import { groupMembersByHierarchy } from '../utils/memberHierarchy.js';
import { DEMO_MEMBERS } from '../api/demo/members.js';

test('member hierarchy groups existing designations and retains multiple members per role', () => {
  const people = [
    { fullName: 'P', designation: 'President' },
    { fullName: 'VP', designation: 'Vice President' },
    { fullName: 'GS', designation: 'General Secretary' },
    { fullName: 'T1', designation: 'Treasurer' },
    { fullName: 'T2', designation: 'Treasurer' },
    { fullName: 'JS', designation: 'Joint Secretary' },
    { fullName: 'E', designation: 'Executive Member' },
    { fullName: 'C', designation: 'Head Coach' },
    { fullName: 'TD', designation: 'Technical Director' },
    { fullName: 'X', designation: 'Events Coordinator' },
  ];

  const groups = groupMembersByHierarchy(people);
  assert.deepEqual(
    groups.president.map(({ fullName }) => fullName),
    ['P']
  );
  assert.deepEqual(
    groups.leadership.map(({ fullName }) => fullName),
    ['VP', 'GS', 'T1', 'T2']
  );
  assert.deepEqual(
    groups.jointSecretaries.map(({ fullName }) => fullName),
    ['JS']
  );
  assert.deepEqual(
    groups.executives.map(({ fullName }) => fullName),
    ['E']
  );
  assert.deepEqual(
    groups.coachesAndOfficials.map(({ fullName }) => fullName),
    ['C', 'TD']
  );
  assert.deepEqual(
    groups.otherMembers.map(({ fullName }) => fullName),
    ['X']
  );
});

test('demo member designations group into correct hierarchy categories', () => {
  const groups = groupMembersByHierarchy(DEMO_MEMBERS);

  const president = groups.president.map(({ fullName }) => fullName);
  const leadership = groups.leadership.map(({ fullName }) => fullName);
  const jointSecretaries = groups.jointSecretaries.map(({ fullName }) => fullName);
  const executives = groups.executives.map(({ fullName }) => fullName);
  const coachesAndOfficials = groups.coachesAndOfficials.map(({ fullName }) => fullName);
  const otherMembers = groups.otherMembers.map(({ fullName }) => fullName);

  assert.deepEqual(president, []);
  assert.deepEqual(leadership, ['Ms. Sita Fictionala']);
  assert.deepEqual(jointSecretaries, []);
  assert.deepEqual(executives, []);
  assert.deepEqual(
    coachesAndOfficials.sort(),
    ['Dr. Aarav Fictionalson', 'Mr. Rohan Fictionalkar'].sort()
  );
  assert.deepEqual(
    otherMembers.sort(),
    ['Kiran Imaginary', 'Dev Example', 'Mira Fictional', 'Ms. Neha Fictionalme'].sort()
  );
});
