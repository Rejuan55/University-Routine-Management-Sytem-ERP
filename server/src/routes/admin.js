import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { Teacher, Course, Batch, Notice, User, Entry } from '../models/index.js';
import { requireRole } from '../middleware/auth.js';
import { publicUser } from '../middleware/auth.js';
import { config } from '../config.js';

const r = Router();
const admin = requireRole('admin');

// Generic CRUD helper for simple collections
function crud(path, Model, { sort = 'createdAt', after } = {}) {
  r.post(path, admin, async (req, res) => {
    try { res.status(201).json(await Model.create(req.body)); }
    catch (e) { res.status(e.code === 11000 ? 409 : 400).json({ message: e.code === 11000 ? 'Already exists' : e.message }); }
  });
  r.put(`${path}/:id`, admin, async (req, res) => {
    try {
      const doc = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!doc) return res.status(404).json({ message: 'Not found' });
      res.json(doc);
    } catch (e) { res.status(e.code === 11000 ? 409 : 400).json({ message: e.code === 11000 ? 'Already exists' : e.message }); }
  });
  r.delete(`${path}/:id`, admin, async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Not found' });
    if (after) { const msg = await after(doc); if (msg) return res.status(400).json({ message: msg }); }
    await doc.deleteOne();
    res.json({ ok: true });
  });
}

crud('/teachers', Teacher, { after: async (t) => (await Entry.exists({ teachers: t.initial })) ? `${t.initial} still has classes in the routine` : null });
crud('/courses', Course, { after: async (c) => (await Entry.exists({ courseCode: c.code })) ? 'This course is used in the routine' : null });
crud('/batches', Batch, { after: async (b) => (await Entry.exists({ batchCode: b.code })) ? 'This batch has classes in the routine' : null });

// ---------- notices (admin + teacher can post; everyone can read) ----------
r.get('/notices', async (req, res) => {
  const q = req.query.batch ? { batchCode: { $in: ['', req.query.batch] } } : {};
  res.json(await Notice.find(q).sort({ pinned: -1, createdAt: -1 }).limit(100).lean());
});
r.post('/notices', requireRole('admin', 'teacher'), async (req, res) => {
  const { title, body = '', batchCode = '', pinned = false } = req.body;
  if (!title?.trim()) return res.status(400).json({ message: 'Title is required' });
  res.status(201).json(await Notice.create({
    title, body, batchCode, pinned: req.user.role === 'admin' && !!pinned, authorName: req.user.name, authorRole: req.user.role,
  }));
});
r.delete('/notices/:id', requireRole('admin', 'teacher'), async (req, res) => {
  const n = await Notice.findById(req.params.id);
  if (!n) return res.status(404).json({ message: 'Not found' });
  if (req.user.role === 'teacher' && n.authorName !== req.user.name) return res.status(403).json({ message: 'You can only delete your own notices' });
  await n.deleteOne();
  res.json({ ok: true });
});

// ---------- users (admin) ----------
r.get('/users', admin, async (_req, res) => res.json((await User.find().sort({ role: 1, name: 1 }).lean()).map((u) => ({ ...publicUser(u), id: u._id }))));
r.put('/users/:id', admin, async (req, res) => {
  const u = await User.findById(req.params.id);
  if (!u) return res.status(404).json({ message: 'Not found' });
  const { role, teacherInitial, name } = req.body;
  if (String(u._id) === String(req.user._id) && role && role !== 'admin') return res.status(400).json({ message: 'You cannot remove your own admin role' });
  if (name) u.name = name;
  if (role) u.role = role;
  if (teacherInitial !== undefined) u.teacherInitial = teacherInitial.toUpperCase();
  if (u.role === 'teacher' && !(await Teacher.exists({ initial: u.teacherInitial }))) return res.status(400).json({ message: 'Teachers need a valid teacher initial' });
  await u.save();
  res.json(publicUser(u));
});
r.post('/users/:id/reset-password', admin, async (req, res) => {
  const u = await User.findById(req.params.id);
  if (!u) return res.status(404).json({ message: 'Not found' });
  const pw = req.body.password || config.teacherPassword;
  u.password = await bcrypt.hash(pw, 10);
  await u.save();
  res.json({ message: `Password reset to: ${pw}` });
});
r.delete('/users/:id', admin, async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) return res.status(400).json({ message: 'You cannot delete yourself' });
  await User.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default r;
