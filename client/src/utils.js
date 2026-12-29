export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const pad = (n) => String(n).padStart(2, '0');
export const toDateStr = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const dayOfDate = (s) => DAY_NAMES[new Date(s + 'T00:00:00').getDay()];
export const prettyDate = (s) => new Date(s + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

export const batchLabel = (meta, code, section = '') => {
  const b = meta?.batches.find((x) => x.code === code);
  return `${code}${b ? ` (${b.semester})` : ''}${section ? ' ' + section : ''}`;
};
export const courseTitle = (meta, code) => meta?.courses.find((c) => c.code === code)?.title || '';
export const teacherName = (meta, ini) => meta?.teachers.find((t) => t.initial === ini)?.name || ini;
export const timeRange = (meta, slot, span = 1) => `${meta.slots[slot].start} – ${meta.slots[slot + span - 1].end}`;

export const isLab = (e) => !!e.labGroup;

// Pack entries for one day into non-overlapping lanes. Entries with identical slot+span share a cell.
export function packDay(items) {
  const groups = new Map();
  items.forEach((it) => {
    const k = `${it.slot}-${it.span}`;
    if (!groups.has(k)) groups.set(k, { slot: it.slot, span: it.span, items: [] });
    groups.get(k).items.push(it);
  });
  const lanes = [];
  [...groups.values()].sort((a, b) => a.slot - b.slot || b.span - a.span).forEach((g) => {
    const lane = lanes.find((l) => l.every((x) => g.slot >= x.slot + x.span || x.slot >= g.slot + g.span));
    if (lane) lane.push(g); else lanes.push([g]);
  });
  return lanes.length ? lanes : [[]];
}

export const sortByTime = (a, b) => a.slot - b.slot;
