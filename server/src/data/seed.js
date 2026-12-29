import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { config } from '../config.js';
import { connectDB, disconnectDB } from '../db.js';
import { User, Teacher, Batch, Course, Entry, DayEvent, Setting, Notice, Cancellation } from '../models/index.js';
import { BATCHES, TEACHERS, COURSES, EVENTS, ENTRIES } from './routineData.js';

export async function seedDatabase({ reset = false } = {}) {
  if (reset) {
    await Promise.all([Teacher, Batch, Course, Entry, DayEvent, Setting, Notice, Cancellation].map((m) => m.deleteMany({})));
    await User.deleteMany({ role: { $ne: 'student' } });
  }
  await Setting.updateOne({ key: 'routine' }, { $setOnInsert: { key: 'routine' } }, { upsert: true });
  for (const b of BATCHES) await Batch.updateOne({ code: b.code }, { $setOnInsert: b }, { upsert: true });
  for (const t of TEACHERS) await Teacher.updateOne({ initial: t.initial }, { $setOnInsert: t }, { upsert: true });

  const codes = new Set([...COURSES.map((c) => c.code), ...ENTRIES.map((e) => e.courseCode)]);
  for (const code of codes) {
    const known = COURSES.find((c) => c.code === code);
    await Course.updateOne({ code }, { $setOnInsert: { code, title: known?.title || '' } }, { upsert: true });
  }

  if ((await Entry.countDocuments()) === 0) await Entry.insertMany(ENTRIES);
  if ((await DayEvent.countDocuments()) === 0) await DayEvent.insertMany(EVENTS);

  // Accounts
  const hash = (p) => bcrypt.hash(p, 10);
  if (!(await User.findOne({ email: config.adminEmail }))) {
    await User.create({ name: 'Routine Admin', email: config.adminEmail, password: await hash(config.adminPassword), role: 'admin' });
  }
  const teacherHash = await hash(config.teacherPassword);
  for (const t of TEACHERS.filter((x) => x.department === 'CSE')) {
    const email = `${t.initial.toLowerCase()}@kyau.edu.bd`;
    await User.updateOne(
      { email },
      { $setOnInsert: { name: t.name, email, password: teacherHash, role: 'teacher', teacherInitial: t.initial } },
      { upsert: true },
    );
  }
  if ((await Notice.countDocuments()) === 0) {
    await Notice.create({
      title: 'Summer-2026 routine published (v1.5)',
      body: 'The class routine is effective from 09/07/2026. Tuesdays are reserved for the departmental meeting, makeup classes and IQAC & club activities.',
      pinned: true, authorName: 'Department of CSE', authorRole: 'admin',
    });
  }
  console.log(`Seed complete: ${await Entry.countDocuments()} classes, ${await Teacher.countDocuments()} teachers, ${await Batch.countDocuments()} batches`);
}

// CLI: node src/data/seed.js [--reset]
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await connectDB();
  await seedDatabase({ reset: process.argv.includes('--reset') });
  console.log(`Admin login: ${config.adminEmail} / ${config.adminPassword}`);
  console.log(`Teacher login: <initial>@kyau.edu.bd (e.g. jms@kyau.edu.bd) / ${config.teacherPassword}`);
  await disconnectDB();
}
