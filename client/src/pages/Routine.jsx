import { useEffect, useState } from 'react';
import api from '../api';
import { useApp } from '../context';
import RoutineGrid from '../components/RoutineGrid';
import { batchLabel } from '../utils';

export default function Routine() {
  const { meta, user } = useApp();
  const initialMode = user?.role === 'teacher' ? 'teacher' : 'batch';
  const [mode, setMode] = useState(initialMode);
  const [batch, setBatch] = useState(user?.batchCode || meta.batches[0].code);
  const [section, setSection] = useState(user?.section || '');
  const [teacher, setTeacher] = useState(user?.teacherInitial || meta.teachers[0].initial);
  const [rooms, setRooms] = useState([]);
  const [room, setRoom] = useState('');
  const [entries, setEntries] = useState([]);

  const b = meta.batches.find((x) => x.code === batch);
  useEffect(() => { api.get('/rooms').then((r) => { setRooms(r.data); setRoom((cur) => cur || r.data[0] || ''); }); }, []);
  useEffect(() => { if (b && b.sections.length && !b.sections.includes(section)) setSection(b.sections[0]); if (b && !b.sections.length) setSection(''); }, [batch]); // eslint-disable-line

  useEffect(() => {
    const params = mode === 'batch' ? { batch, section } : mode === 'teacher' ? { teacher } : { room };
    if ((mode === 'room' && !room)) return;
    api.get('/entries', { params }).then((r) => setEntries(r.data));
  }, [mode, batch, section, teacher, room]);

  const title = mode === 'batch' ? batchLabel(meta, batch, section)
    : mode === 'teacher' ? `${meta.teachers.find((t) => t.initial === teacher)?.name} (${teacher})` : `Room ${room}`;

  return (
    <div className="stack">
      <div className="card toolbar no-print">
        <div className="tabs">
          {[['batch', 'By batch'], ['teacher', 'By teacher'], ['room', 'By room']].map(([k, l]) => (
            <button key={k} className={mode === k ? 'on' : ''} onClick={() => setMode(k)}>{l}</button>
          ))}
        </div>
        {mode === 'batch' && (
          <>
            <select value={batch} onChange={(e) => setBatch(e.target.value)}>
              {meta.batches.map((x) => <option key={x.code} value={x.code}>{x.code} ({x.semester})</option>)}
            </select>
            {b?.sections.length > 0 && (
              <select value={section} onChange={(e) => setSection(e.target.value)}>
                {b.sections.map((s) => <option key={s}>{s}</option>)}
              </select>
            )}
          </>
        )}
        {mode === 'teacher' && (
          <select value={teacher} onChange={(e) => setTeacher(e.target.value)}>
            {meta.teachers.map((t) => <option key={t.initial} value={t.initial}>{t.initial} — {t.name}</option>)}
          </select>
        )}
        {mode === 'room' && (
          <select value={room} onChange={(e) => setRoom(e.target.value)}>
            {rooms.map((r) => <option key={r}>{r}</option>)}
          </select>
        )}
        <button className="btn ghost" onClick={() => window.print()}>🖨 Print / save PDF</button>
      </div>
      <div className="card">
        <h2 className="print-title">{title} <small className="muted">· {meta.settings?.semester} · v{meta.settings?.version}</small></h2>
        <RoutineGrid entries={entries} events={meta.events} mode={mode} />
        <p className="muted small">L1 / L2 = Lab group. Cells shaded green are labs. Tuesday is reserved for meetings, makeup classes and IQAC & club activities.</p>
      </div>
    </div>
  );
}
