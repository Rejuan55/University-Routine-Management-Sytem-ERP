import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User, Batch } from '../models/index.js';
import { signToken, publicUser, requireAuth } from '../middleware/auth.js';

const r = Router();
const emailOk = (e) => /^\S+@\S+\.\S+$/.test(e || '');

// Students self-register. Teachers/admins are created by the seed or by an admin.
r.post('/register', async (req, res) => {
  const { name, email, password, studentId = '', batchCode, section = '' } = req.body;
  if (!name?.trim() || !emailOk(email)) return res.status(400).json({ message: 'Valid name and email are required' });
  if (!password || password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
  const batch = await Batch.findOne({ code: batchCode });
  if (!batch) return res.status(400).json({ message: 'Please choose your batch' });
  if (batch.sections.length && !batch.sections.includes(section)) return res.status(400).json({ message: 'Please choose your section' });
  if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: 'This email is already registered' });
  const user = await User.create({
    name: name.trim(), email, password: await bcrypt.hash(password, 10), role: 'student',
    studentId: studentId.trim(), batchCode, section: batch.sections.length ? section : '',
  });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

r.post('/login', async (req, res) => {
  const { email = '', password = '' } = req.body;
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Incorrect email or password' });
  res.json({ token: signToken(user), user: publicUser(user) });
});

r.get('/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

r.put('/me', requireAuth, async (req, res) => {
  const { name, studentId, batchCode, section } = req.body;
  if (name?.trim()) req.user.name = name.trim();
  if (req.user.role === 'student') {
    if (studentId !== undefined) req.user.studentId = studentId;
    if (batchCode) {
      const b = await Batch.findOne({ code: batchCode });
      if (!b) return res.status(400).json({ message: 'Unknown batch' });
      if (b.sections.length && !b.sections.includes(section)) return res.status(400).json({ message: 'Please choose your section' });
      req.user.batchCode = batchCode;
      req.user.section = b.sections.length ? section : '';
    }
  }
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

r.put('/password', requireAuth, async (req, res) => {
  const { currentPassword = '', newPassword = '' } = req.body;
  if (newPassword.length < 6) return res.status(400).json({ message: 'New password must be at least 6 characters' });
  if (!(await bcrypt.compare(currentPassword, req.user.password))) return res.status(400).json({ message: 'Current password is incorrect' });
  req.user.password = await bcrypt.hash(newPassword, 10);
  await req.user.save();
  res.json({ message: 'Password updated' });
});

export default r;
