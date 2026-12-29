// Offline sanity test: checks the seed data and conflict engine (no database needed).
import assert from 'node:assert';
import { ENTRIES, TEACHERS, BATCHES } from '../data/routineData.js';
import { findConflicts } from './conflicts.js';

const initials = new Set(TEACHERS.map((t) => t.initial));
const batches = new Set(BATCHES.map((b) => b.code));
for (const e of ENTRIES) {
  assert(e.slot >= 0 && e.slot + e.span <= 6, `bad slot ${JSON.stringify(e)}`);
  assert(batches.has(e.batchCode), `bad batch ${e.batchCode}`);
  e.teachers.forEach((t) => assert(initials.has(t), `unknown teacher ${t}`));
}
let seedConflicts = 0;
ENTRIES.forEach((e, i) => {
  const others = ENTRIES.filter((x, j) => j !== i && x.day === e.day).map((x, j) => ({ ...x, _id: 'o' + j }));
  const c = findConflicts(e, others);
  if (c.length) { seedConflicts++; console.log(`  note: ${e.day} ${e.batchCode} ${e.section} ${e.courseCode}: ${c[0]}`); }
});
console.log(`${ENTRIES.length} classes OK; ${seedConflicts} clash(es) inherited from the original routine`);

const base = { day: 'Sunday', slot: 0, span: 1, batchCode: 'CSE 20', section: '', labGroup: '', courseCode: 'X', teachers: ['JMS'], room: '999' };
assert.equal(findConflicts(base, ENTRIES.filter((e) => e.day === 'Sunday')).length, 0);
assert(findConflicts({ ...base, teachers: ['SAH'] }, ENTRIES.filter((e) => e.day === 'Sunday')).length > 0, 'teacher clash expected');
assert(findConflicts({ ...base, day: 'Tuesday' }, [], [{ slot: 0, span: 1, title: 'Meeting' }]).length > 0, 'event clash expected');
console.log('conflict engine OK');
