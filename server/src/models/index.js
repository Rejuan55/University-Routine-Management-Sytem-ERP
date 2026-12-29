import mongoose from 'mongoose';
import { DAYS } from '../config.js';

const { Schema, model } = mongoose;
const opts = { timestamps: true };

export const User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'teacher', 'student'], default: 'student' },
  studentId: { type: String, trim: true, default: '' },
  batchCode: { type: String, default: '' },
  section: { type: String, default: '' },
  teacherInitial: { type: String, default: '' },
}, opts));

export const Teacher = model('Teacher', new Schema({
  initial: { type: String, required: true, unique: true, uppercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  department: { type: String, default: 'CSE', trim: true },
  designation: { type: String, default: '', trim: true },
  email: { type: String, default: '', trim: true, lowercase: true },
  phone: { type: String, default: '', trim: true },
}, opts));

export const Batch = model('Batch', new Schema({
  code: { type: String, required: true, unique: true, trim: true }, // "CSE 22"
  semester: { type: String, required: true, trim: true },          // "1.1"
  sections: { type: [String], default: [] },                       // ["SA","SB"]
  order: { type: Number, default: 0 },
}, opts));

export const Course = model('Course', new Schema({
  code: { type: String, required: true, unique: true, trim: true },
  title: { type: String, default: '', trim: true },
  credit: { type: Number, default: 0 },
}, opts));

export const Entry = model('Entry', new Schema({
  day: { type: String, enum: DAYS, required: true },
  slot: { type: Number, min: 0, max: 5, required: true },
  span: { type: Number, min: 1, max: 6, default: 1 },
  batchCode: { type: String, required: true },
  section: { type: String, default: '' },     // '' = whole batch
  labGroup: { type: String, default: '' },    // '', 'L1', 'L2'
  courseCode: { type: String, required: true, trim: true },
  teachers: { type: [String], default: [] },  // teacher initials
  room: { type: String, default: '', trim: true },
}, opts));

export const DayEvent = model('DayEvent', new Schema({
  day: { type: String, enum: DAYS, required: true },
  slot: { type: Number, min: 0, max: 5, required: true },
  span: { type: Number, min: 1, max: 6, default: 1 },
  title: { type: String, required: true, trim: true },
}, opts));

export const Notice = model('Notice', new Schema({
  title: { type: String, required: true, trim: true },
  body: { type: String, default: '' },
  batchCode: { type: String, default: '' }, // '' = everyone
  authorName: { type: String, default: '' },
  authorRole: { type: String, default: '' },
  pinned: { type: Boolean, default: false },
}, opts));

export const Cancellation = model('Cancellation', new Schema({
  entry: { type: Schema.Types.ObjectId, ref: 'Entry', required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  reason: { type: String, default: '' },
  makeup: { type: String, default: '' },
  by: { type: String, default: '' },
}, opts));

export const Setting = model('Setting', new Schema({
  key: { type: String, unique: true },
  department: { type: String, default: 'Department of Computer Science and Engineering (CSE)' },
  semester: { type: String, default: 'Summer-2026' },
  version: { type: String, default: '1.5' },
  updatedOn: { type: String, default: '2026-07-08' },
  effectiveFrom: { type: String, default: '2026-07-09' },
}, opts));
