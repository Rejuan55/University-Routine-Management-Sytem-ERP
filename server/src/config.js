import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/kyau_routine',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  adminEmail: (process.env.ADMIN_EMAIL || 'admin@kyau.edu.bd').toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin@123',
  teacherPassword: process.env.TEACHER_DEFAULT_PASSWORD || 'Teacher@123',
  seedOnStart: process.env.SEED_ON_START !== 'false',
};

export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
export const SLOTS = [
  { start: '08:30 AM', end: '09:50 AM' },
  { start: '09:50 AM', end: '11:10 AM' },
  { start: '11:10 AM', end: '12:30 PM' },
  { start: '12:30 PM', end: '01:50 PM' },
  { start: '01:50 PM', end: '03:10 PM' },
  { start: '03:10 PM', end: '04:30 PM' },
];
