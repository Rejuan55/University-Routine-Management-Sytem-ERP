import { Router } from 'express';
import { Entry, DayEvent, Teacher, Course, Batch, Cancellation, Setting } from '../models/index.js';
import { requireRole, requireAuth } from '../middleware/auth.js';
import { findConflicts } from '../utils/conflicts.js';
import { DAYS, SLOTS } from '../config.js';

const r = Router();

// ---------- public metadata ----------
r.get('/meta', async (_req, res) => {
  const [batches, teachers, courses, events, settings] = await Promise.all([
    Batch.find().sort('order').lean(), Teacher.find().sort('initial').lean(), Course.find().sort('code').lean(),
    DayEvent.find().lean(), Setting.findOne({ key: 'routine' }).lean(),
  ]);
  res.json({ days: DAYS, slots: SLOTS, batches, teachers, courses, events, settings });
});

r.put('/settings', requireRole('admin'), async (req, res) => {
  const { department, semester, version, updatedOn, effectiveFrom } = req.body;
  const s = await Setting.findOneAndUpdate({ key: 'routine' }, { department, semester, version, updatedOn, effectiveFrom }, { new: true, upsert: true });
  res.json(s);
});

// ---------- entries ----------
const clean = (b) => ({
  day: b.day, slot: Number(b.slot), span: Number(b.span || 1),
  batchCode: b.batchCode, section: b.section || '', labGroup: b.labGroup || '',
  courseCode: (b.courseCode || '').trim(),
  teachers: (Array.isArray(b.teachers) ? b.teachers : String(b.teachers || '').split(',')).map((t) => t.trim().toUpperCase()).filter(Boolean),
  room: (b.room || '').trim(),
});

async function validate(e) {
  if (!DAYS.includes(e.day)) return 'Choose a valid day (Sunday–Thursday)';
  if (!Number.isInteger(e.slot) || e.slot < 0 || e.slot > 5) return 'Choose a valid time slot';
  if (!Number.isInteger(e.span) || e.span < 1 || e.slot + e.span > 6) return 'Class length goes past the last slot of the day';
  if (!e.courseCode) return 'Course code is required';
  if (!e.teachers.length) return 'Choose at least one teacher';
  const batch = await Batch.findOne({ code: e.batchCode });
  if (!batch) return 'Unknown batch';
  if (e.section && !batch.sections.includes(e.section)) return 'That section does not exist for this batch';
  const known = await Teacher.countDocuments({ initial: { $in: e.teachers } });
  if (known !== new Set(e.teachers).size) return 'One or more teachers do not exist';
  return null;
}

r.get('/entries', async (req, res) => {
  const { batch, section, teacher, room, day } = req.query;
  const q = {};
  if (batch) q.batchCode = batch;
  if (batch && section) q.section = { $in: ['', section] };
  if (teacher) q.teachers = teacher.toUpperCase();
  if (room) q.room = room;
  if (day) q.day = day;
  res.json(await Entry.find(q).sort({ slot: 1 }).lean());
});

r.get('/rooms', async (_req, res) => res.json((await Entry.distinct('room')).filter(Boolean).sort()));

r.get('/rooms/free', async (req, res) => {
  const { day } = req.query; const slot = Number(req.query.slot);
  if (!DAYS.includes(day) || !(slot >= 0 && slot <= 5)) return res.status(400).json({ message: 'day and slot required' });
  const [rooms, entries, events] = await Promise.all([
    Entry.distinct('room'), Entry.find({ day, slot: { $lte: slot } }).lean(), DayEvent.find({ day, slot: { $lte: slot } }).lean(),
  ]);
  const busy = new Set(entries.filter((e) => e.slot + e.span > slot).map((e) => e.room));
  const eventBlocks = events.some((e) => e.slot + e.span > slot);
  res.json({ eventBlocks, rooms: rooms.filter(Boolean).sort().map((room) => ({ room, free: !busy.has(room) })) });
});

async function save(req, res, existing) {
  const data = clean(req.body);
  const err = await validate(data);
  if (err) return res.status(400).json({ message: err });
  if (!req.body.force) {
    const [same, events] = await Promise.all([Entry.find({ day: data.day }).lean(), DayEvent.find({ day: data.day }).lean()]);
    const conflicts = findConflicts(data, same, events, existing?._id);
    if (conflicts.length) return res.status(409).json({ message: 'Scheduling conflict', conflicts });
  }
  await Course.updateOne({ code: data.courseCode }, { $setOnInsert: { code: data.courseCode, title: '' } }, { upsert: true });
  const doc = existing ? Object.assign(existing, data) : new Entry(data);
  await doc.save();
  res.status(existing ? 200 : 201).json(doc);
}

r.post('/entries', requireRole('admin'), (req, res) => save(req, res, null));
r.put('/entries/:id', requireRole('admin'), async (req, res) => {
  const e = await Entry.findById(req.params.id);
  if (!e) return res.status(404).json({ message: 'Class not found' });
  save(req, res, e);
});
r.delete('/entries/:id', requireRole('admin'), async (req, res) => {
  await Entry.findByIdAndDelete(req.params.id);
  await Cancellation.deleteMany({ entry: req.params.id });
  res.json({ ok: true });
});

// ---------- events (Tuesday meetings etc.) ----------
r.post('/events', requireRole('admin'), async (req, res) => res.status(201).json(await DayEvent.create(req.body)));
r.put('/events/:id', requireRole('admin'), async (req, res) => res.json(await DayEvent.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })));
r.delete('/events/:id', requireRole('admin'), async (req, res) => { await DayEvent.findByIdAndDelete(req.params.id); res.json({ ok: true }); });

// ---------- cancellations ----------
const dayOf = (date) => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date(date + 'T00:00:00Z').getUTCDay()];

r.get('/cancellations', async (req, res) => {
  const from = req.query.from || new Date().toISOString().slice(0, 10);
  const list = await Cancellation.find({ date: { $gte: from } }).sort('date').populate('entry').lean();
  res.json(list.filter((c) => c.entry));
});

r.post('/cancellations', requireRole('admin', 'teacher'), async (req, res) => {
  const { entryId, date, reason = '', makeup = '' } = req.body;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return res.status(400).json({ message: 'Choose a valid date' });
  const entry = await Entry.findById(entryId);
  if (!entry) return res.status(404).json({ message: 'Class not found' });
  if (req.user.role === 'teacher' && !entry.teachers.includes(req.user.teacherInitial)) return res.status(403).json({ message: 'You can only cancel your own classes' });
  if (dayOf(date) !== entry.day) return res.status(400).json({ message: `This class is held on ${entry.day}s — pick a ${entry.day}` });
  if (await Cancellation.findOne({ entry: entry._id, date })) return res.status(409).json({ message: 'Already marked as cancelled for that date' });
  res.status(201).json(await Cancellation.create({ entry: entry._id, date, reason, makeup, by: req.user.name }));
});

r.delete('/cancellations/:id', requireAuth, async (req, res) => {
  const c = await Cancellation.findById(req.params.id).populate('entry');
  if (!c) return res.status(404).json({ message: 'Not found' });
  if (req.user.role === 'student') return res.status(403).json({ message: 'Not allowed' });
  if (req.user.role === 'teacher' && !c.entry?.teachers.includes(req.user.teacherInitial)) return res.status(403).json({ message: 'Not allowed' });
  await c.deleteOne();
  res.json({ ok: true });
});

export default r;
