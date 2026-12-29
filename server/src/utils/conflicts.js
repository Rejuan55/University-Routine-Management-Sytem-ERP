// Conflict detection for routine entries.
export const overlaps = (a, b) => a.slot < b.slot + b.span && b.slot < a.slot + a.span;

const sameSet = (a = [], b = []) => a.length === b.length && a.every((x) => b.includes(x));

/**
 * @param c         candidate entry (plain object)
 * @param entries   existing entries on the same day (plain objects)
 * @param events    existing day events on the same day
 * @param ignoreId  id of the entry being edited
 * @returns string[] human readable conflicts
 */
export function findConflicts(c, entries, events = [], ignoreId = null) {
  const out = [];
  for (const ev of events) {
    if (overlaps(c, ev)) out.push(`Clashes with "${ev.title}" (department event for all batches)`);
  }
  for (const e of entries) {
    if (ignoreId && String(e._id) === String(ignoreId)) continue;
    if (!overlaps(c, e)) continue;
    // Same course, room and teachers at the same time = one combined class for several sections
    if (e.courseCode === c.courseCode && e.room === c.room && sameSet(e.teachers, c.teachers)) continue;

    const where = `${e.courseCode} (${e.batchCode}${e.section ? ' ' + e.section : ''}${e.labGroup ? ' ' + e.labGroup : ''})`;
    const shared = c.teachers.filter((t) => e.teachers.includes(t));
    if (shared.length) out.push(`Teacher ${shared.join(', ')} is already teaching ${where} at this time`);
    if (c.room && e.room === c.room) out.push(`Room ${c.room} is already used by ${where}`);
    const secClash = !c.section || !e.section || c.section === e.section;
    const labClash = !c.labGroup || !e.labGroup || c.labGroup === e.labGroup;
    if (e.batchCode === c.batchCode && secClash && labClash) out.push(`Batch ${c.batchCode} already has ${where} at this time`);
  }
  return [...new Set(out)];
}
