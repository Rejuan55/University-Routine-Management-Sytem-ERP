import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { User } from '../models/index.js';

export const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, config.jwtSecret, { expiresIn: '7d' });

export const publicUser = (u) => ({
  id: u._id, name: u.name, email: u.email, role: u.role,
  studentId: u.studentId, batchCode: u.batchCode, section: u.section, teacherInitial: u.teacherInitial,
});

// Attaches req.user when a valid token is present (never rejects)
export async function optionalAuth(req, _res, next) {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) return next();
  try {
    const { id } = jwt.verify(h.slice(7), config.jwtSecret);
    req.user = await User.findById(id);
  } catch { /* ignore invalid token */ }
  next();
}

export function requireAuth(req, res, next) {
  optionalAuth(req, res, () => {
    if (!req.user) return res.status(401).json({ message: 'Please log in' });
    next();
  });
}

export const requireRole = (...roles) => (req, res, next) =>
  requireAuth(req, res, () => {
    if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'You do not have permission' });
    next();
  });
