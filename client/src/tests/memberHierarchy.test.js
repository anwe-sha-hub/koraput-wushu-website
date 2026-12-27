import assert from 'node:assert/strict';
import test from 'node:test';
import { groupMembersByHierarchy } from '../utils/memberHierarchy.js';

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
