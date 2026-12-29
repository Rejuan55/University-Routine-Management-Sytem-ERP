import { useEffect, useMemo, useState } from 'react';
import api, { errMsg } from '../api';
import { useApp } from '../context';
import { toDateStr, dayOfDate, prettyDate, batchLabel, courseTitle, timeRange } from '../utils';

export default function Cancellations() {
  const { user, meta } = useApp();
  const [teacher, setTeacher] = useState(user.teacherInitial || meta.teachers[0].initial);
  const [mine, setMine] = useState([]);
  const [list, setList] = useState([]);
  const [f, setF] = useState({ entryId: '', date: toDateStr(), reason: '', makeup: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () => api.get('/cancellations').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);
  useEffect(() => { api.get('/entries', { params: { teacher } }).then((r) => { setMine(r.data); setF((x) => ({ ...x, entryId: '' })); }); }, [teacher]);

  const chosen = mine.find((e) => e._id === f.entryId);
  const dateOk = !chosen || dayOfDate(f.date) === chosen.day;
  const visible = useMemo(() => (user.role === 'admin' ? list : list.filter((c) => c.entry.teachers.includes(user.teacherInitial))), [list, user]);

  const submit = async (e) => {
    e.preventDefault(); setMsg({});
    try { await api.post('/cancellations', f); setMsg({ type: 'ok', text: 'Class marked as cancelled. Students will see it on their home page.' }); setF({ ...f, reason: '', makeup: '' }); load(); }
    catch (x) { setMsg({ type: 'error', text: errMsg(x) }); }
  };
  const undo = async (id) => { await api.delete(`/cancellations/${id}`).catch((x) => alert(errMsg(x))); load(); };

  return (
    <div className="stack">
      <form className="card" onSubmit={submit}>
        <h2>Cancel a class for a date</h2>
        {user.role === 'admin' && (
          <label>Teacher
            <select value={teacher} onChange={(e) => setTeacher(e.target.value)}>
              {meta.teachers.map((t) => <option key={t.initial} value={t.initial}>{t.initial} — {t.name}</option>)}
            </select>
          </label>
        )}
        <label>Class
          <select required value={f.entryId} onChange={(e) => setF({ ...f, entryId: e.target.value })}>
            <option value="">Select a class</option>
            {mine.map((e) => (
              <option key={e._id} value={e._id}>
                {e.day} {timeRange(meta, e.slot, e.span)} · {e.courseCode} {courseTitle(meta, e.courseCode)} · {batchLabel(meta, e.batchCode, e.section)}
              </option>
            ))}
          </select>
        </label>
        <label>Date<input type="date" required min={toDateStr()} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
        {!dateOk && <p className="error">That date is a {dayOfDate(f.date)}, but this class is held on {chosen.day}s.</p>}
        <label>Reason (optional)<input value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} /></label>
        <label>Makeup class info (optional)<input placeholder="e.g. Tuesday 11:10 AM, Room 305" value={f.makeup} onChange={(e) => setF({ ...f, makeup: e.target.value })} /></label>
        {msg.text && <p className={msg.type === 'ok' ? 'success' : 'error'}>{msg.text}</p>}
        <button className="btn" disabled={!f.entryId || !dateOk}>Mark as cancelled</button>
      </form>

      <div className="card">
        <h2>Upcoming cancellations</h2>
        {visible.length === 0 && <p className="muted">None.</p>}
        <ul className="plain">
          {visible.map((c) => (
            <li key={c._id}>
              <strong>{prettyDate(c.date)}</strong> — {c.entry.courseCode} · {batchLabel(meta, c.entry.batchCode, c.entry.section)} ({c.entry.teachers.join('/')})
              {c.reason && ` · ${c.reason}`}{c.makeup && ` · Makeup: ${c.makeup}`}
              <button className="link danger" onClick={() => undo(c._id)}>Undo</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
