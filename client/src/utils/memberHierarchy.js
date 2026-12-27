const normalizeDesignation = (designation) =>
  String(designation ?? '')
    .trim()
    .toLowerCase();

const matches = (designation, names) => names.includes(normalizeDesignation(designation));

/** Group published member records by their existing designation text. */
export function groupMembersByHierarchy(members) {
  const remaining = [...members];
  const take = (predicate) => {
    const selected = [];
    for (let index = remaining.length - 1; index >= 0; index -= 1) {
      if (predicate(remaining[index])) selected.unshift(...remaining.splice(index, 1));
    }
    return selected;
  };

  const president = take((member) => matches(member.designation, ['president']));
  const leadership = take((member) =>
    matches(member.designation, ['vice president', 'general secretary', 'secretary', 'treasurer'])
  );
  const jointSecretaries = take((member) => matches(member.designation, ['joint secretary']));
  const executives = take((member) =>
    matches(member.designation, ['executive member', 'executive committee member'])
  );
  const coachesAndOfficials = take((member) =>
    /(^|\b)(coach|technical)(\b|$)/i.test(String(member.designation ?? ''))
  );

  return {
    president,
    leadership,
    jointSecretaries,
    executives,
    coachesAndOfficials,
    otherMembers: remaining,
  };
}
