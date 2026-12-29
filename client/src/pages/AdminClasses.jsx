import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useApp } from '../context';
import { batchLabel, courseTitle, timeRange } from '../utils';

const blank = (meta) => ({ day: 'Sunday', slot: 0, span: 1, batchCode: meta.batches[0].code, section: '', labGroup: '', courseCode: '', teachers: [], room: '' });

export default function AdminClasses() {
  const { meta, loadMeta } = useApp();
  const [filter, setFilter] = useState({ batch: '', day: '' });
  const [list, setList] = useState([]);
  const [form, setForm] = useState(null); // entry being edited / created
  const [errors, setErrors] = useState({ message: '', conflicts: [] });

  const load = () => api.get('/entries', { params: { ...(filter.batch && { batch: filter.batch.split('|')[0] }), ...(filter.day && { day: filter.day }) } }).then((r) => {
    const b = filter.batch.split('|')[1];
    setList(b ? r.data.filter((e) => e.section === b || e.section === '') : r.data);
  });
  useEffect(() => { load(); }, [filter]); // eslint-disable-line

  const batch = form && meta.batches.find((b) => b.code === form.batchCode);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v, ...(k === 'batchCode' ? { section: '' } : {}), ...(k === 'slot' ? { span: Math.min(f.span, 6 - Number(v)) } : {}) }));

  const save = async (force = false) => {
    setErrors({ message: '', conflicts: [] });
    try {
      const body = { ...form, slot: Number(form.slot), span: Number(form.span), force };
      if (form._id) await api.put(`/entries/${form._id}`, body); else await api.post('/entries', body);
      setForm(null); load(); loadMeta();
    } catch (x) { setErrors({ message: errMsg(x), conflicts: x.response?.data?.conflicts || [] }); }
  };
  const del = async (id) => { if (confirm('Delete this class from the routine?')) { await api.delete(`/entries/${id}`).catch((x) => alert(errMsg(x))); load(); } };
  const toggleTeacher = (ini) => set('teachers', form.teachers.includes(ini) ? form.teachers.filter((t) => t !== ini) : [...form.teachers, ini]);

  return (
    <div className="stack">
      <div className="card toolbar">
        <h2 style={{ margin: 0 }}>Manage classes</h2>
        <select value={filter.batch} onChange={(e) => setFilter({ ...filter, batch: e.target.value })}>
          <option value="">All batches</option>
          {meta.batches.flatMap((b) => b.sections.length ? b.sections.map((s) => <option key={b.code + s} value={`${b.code}|${s}`}>{b.code} {s}</option>) : [<option key={b.code} value={b.code}>{b.code}</option>])}
        </select>
        <select value={filter.day} onChange={(e) => setFilter({ ...filter, day: e.target.value })}>
          <option value="">All days</option>{meta.days.map((d) => <option key={d}>{d}</option>)}
        </select>
        <button className="btn" onClick={() => { setErrors({ message: '', conflicts: [] }); setForm(blank(meta)); }}>+ Add class</button>
      </div>

      {form && (
        <div className="card">
          <h2>{form._id ? 'Edit class' : 'Add class'}</h2>
          <div className="formgrid">
            <label>Day<select value={form.day} onChange={(e) => set('day', e.target.value)}>{meta.days.map((d) => <option key={d}>{d}</option>)}</select></label>
            <label>Start slot<select value={form.slot} onChange={(e) => set('slot', Number(e.target.value))}>{meta.slots.map((s, i) => <option key={i} value={i}>{s.start}</option>)}</select></label>
            <label>Length (slots)<select value={form.span} onChange={(e) => set('span', Number(e.target.value))}>
              {Array.from({ length: 6 - form.slot }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n} — until {meta.slots[form.slot + n - 1].end}</option>)}
            </select></label>
            <label>Batch<select value={form.batchCode} onChange={(e) => set('batchCode', e.target.value)}>{meta.batches.map((b) => <option key={b.code}>{b.code}</option>)}</select></label>
            {batch?.sections.length > 0 && <label>Section<select value={form.section} onChange={(e) => set('section', e.target.value)}><option value="">Both sections</option>{batch.sections.map((s) => <option key={s}>{s}</option>)}</select></label>}
            <label>Lab group<select value={form.labGroup} onChange={(e) => set('labGroup', e.target.value)}><option value="">Not a lab group</option><option>L1</option><option>L2</option></select></label>
            <label>Course code<input list="courses" value={form.courseCode} onChange={(e) => set('courseCode', e.target.value)} placeholder="0613-1109" />
              <datalist id="courses">{meta.courses.map((c) => <option key={c.code} value={c.code}>{c.title}</option>)}</datalist></label>
            <label>Room<input value={form.room} onChange={(e) => set('room', e.target.value)} placeholder="305 or 216-Ac" /></label>
          </div>
          <fieldset><legend>Teachers</legend>
            <div className="chips">
              {meta.teachers.map((t) => (
                <label key={t.initial} className={`pick ${form.teachers.includes(t.initial) ? 'on' : ''}`} title={t.name}>
                  <input type="checkbox" checked={form.teachers.includes(t.initial)} onChange={() => toggleTeacher(t.initial)} />{t.initial}
                </label>
              ))}
            </div>
          </fieldset>
          {errors.message && <p className="error">{errors.message}</p>}
          {errors.conflicts.length > 0 && <ul className="conflicts">{errors.conflicts.map((c) => <li key={c}>{c}</li>)}</ul>}
          <div className="row">
            <button className="btn" onClick={() => save(false)}>Save</button>
            {errors.conflicts.length > 0 && <button className="btn warn" onClick={() => save(true)}>Save anyway</button>}
            <button className="btn ghost" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="card table-wrap">
        <table className="data">
          <thead><tr><th>Day</th><th>Time</th><th>Batch</th><th>Course</th><th>Teacher(s)</th><th>Room</th><th /></tr></thead>
          <tbody>
            {list.sort((a, b) => meta.days.indexOf(a.day) - meta.days.indexOf(b.day) || a.slot - b.slot).map((e) => (
              <tr key={e._id}>
                <td>{e.day}</td><td>{timeRange(meta, e.slot, e.span)}</td>
                <td>{batchLabel(meta, e.batchCode, e.section)}</td>
                <td>{e.courseCode} {e.labGroup && <span className="tag">{e.labGroup}</span>}<br /><small className="muted">{courseTitle(meta, e.courseCode)}</small></td>
                <td>{e.teachers.join(' / ')}</td><td>{e.room}</td>
                <td className="actions"><button className="link" onClick={() => { setErrors({ message: '', conflicts: [] }); setForm(e); window.scrollTo(0, 0); }}>Edit</button><button className="link danger" onClick={() => del(e._id)}>Delete</button></td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={7} className="muted">No classes found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
