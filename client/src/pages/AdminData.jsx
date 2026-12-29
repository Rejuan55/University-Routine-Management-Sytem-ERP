import { useState } from 'react';
import api, { errMsg } from '../api';
import { useApp } from '../context';

// Field types: text | number | list (comma separated) | select(options)
const TABS = {
  teachers: { label: 'Teachers', path: '/teachers', key: 'teachers', fields: [
    { k: 'initial', l: 'Initial', w: 70 }, { k: 'name', l: 'Full name' }, { k: 'department', l: 'Dept', w: 80 }, { k: 'designation', l: 'Designation' }, { k: 'email', l: 'Email' }] },
  courses: { label: 'Courses', path: '/courses', key: 'courses', fields: [
    { k: 'code', l: 'Code', w: 110 }, { k: 'title', l: 'Title' }, { k: 'credit', l: 'Credit', t: 'number', w: 70 }] },
  batches: { label: 'Batches', path: '/batches', key: 'batches', fields: [
    { k: 'code', l: 'Batch', w: 100 }, { k: 'semester', l: 'Semester', w: 90 }, { k: 'sections', l: 'Sections (comma separated)', t: 'list' }, { k: 'order', l: 'Order', t: 'number', w: 70 }] },
  events: { label: 'Tuesday / events', path: '/events', key: 'events', fields: [
    { k: 'day', l: 'Day', t: 'select', opts: 'days' }, { k: 'slot', l: 'Start slot (0–5)', t: 'number', w: 100 }, { k: 'span', l: 'Slots', t: 'number', w: 70 }, { k: 'title', l: 'Title' }] },
};

export default function AdminData() {
  const { meta, loadMeta } = useApp();
  const [tab, setTab] = useState('teachers');
  return (
    <div className="stack">
      <div className="card toolbar">
        <h2 style={{ margin: 0 }}>Routine data</h2>
        <div className="tabs">
          {[...Object.entries(TABS).map(([k, v]) => [k, v.label]), ['info', 'Routine info']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
        </div>
      </div>
      {tab === 'info' ? <Info meta={meta} reload={loadMeta} /> : <Crud key={tab} cfg={TABS[tab]} meta={meta} reload={loadMeta} />}
    </div>
  );
}

function Crud({ cfg, meta, reload }) {
  const [row, setRow] = useState(null);
  const [err, setErr] = useState('');
  const rows = meta[cfg.key];
  const show = (r, f) => (f.t === 'list' ? (r[f.k] || []).join(', ') : r[f.k]);

  const save = async () => {
    setErr('');
    const body = Object.fromEntries(cfg.fields.map((f) => [f.k, f.t === 'number' ? Number(row[f.k] ?? 0) : f.t === 'list' ? (Array.isArray(row[f.k]) ? row[f.k] : String(row[f.k] || '').split(',').map((s) => s.trim()).filter(Boolean)) : row[f.k] ?? '']));
    try {
      if (row._id) await api.put(`${cfg.path}/${row._id}`, body); else await api.post(cfg.path, body);
      setRow(null); reload();
    } catch (x) { setErr(errMsg(x)); }
  };
  const del = async (r) => { if (confirm('Delete?')) { await api.delete(`${cfg.path}/${r._id}`).catch((x) => alert(errMsg(x))); reload(); } };

  return (
    <div className="card">
      <div className="row"><button className="btn" onClick={() => { setErr(''); setRow({}); }}>+ Add</button></div>
      {row && (
        <div className="formgrid inline">
          {cfg.fields.map((f) => (
            <label key={f.k} style={f.w ? { maxWidth: f.w + 80 } : {}}>{f.l}
              {f.t === 'select'
                ? <select value={row[f.k] || ''} onChange={(e) => setRow({ ...row, [f.k]: e.target.value })}><option value="">—</option>{meta[f.opts].map((o) => <option key={o}>{o}</option>)}</select>
                : <input type={f.t === 'number' ? 'number' : 'text'} value={f.t === 'list' && Array.isArray(row[f.k]) ? row[f.k].join(', ') : row[f.k] ?? ''} onChange={(e) => setRow({ ...row, [f.k]: e.target.value })} />}
            </label>
          ))}
          <div className="row"><button className="btn" onClick={save}>Save</button><button className="btn ghost" onClick={() => setRow(null)}>Cancel</button></div>
          {err && <p className="error">{err}</p>}
        </div>
      )}
      <div className="table-wrap">
        <table className="data">
          <thead><tr>{cfg.fields.map((f) => <th key={f.k}>{f.l}</th>)}<th /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r._id}>
                {cfg.fields.map((f) => <td key={f.k}>{show(r, f)}</td>)}
                <td className="actions"><button className="link" onClick={() => { setErr(''); setRow(r); }}>Edit</button><button className="link danger" onClick={() => del(r)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Info({ meta, reload }) {
  const [f, setF] = useState({ ...meta.settings });
  const [msg, setMsg] = useState('');
  const save = async (e) => {
    e.preventDefault();
    try { await api.put('/settings', f); await reload(); setMsg('Saved'); } catch (x) { setMsg(errMsg(x)); }
  };
  return (
    <form className="card narrow" onSubmit={save}>
      {[['department', 'Department'], ['semester', 'Semester'], ['version', 'Routine version'], ['updatedOn', 'Updated on (YYYY-MM-DD)'], ['effectiveFrom', 'Effective from (YYYY-MM-DD)']].map(([k, l]) => (
        <label key={k}>{l}<input value={f[k] || ''} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>
      ))}
      <button className="btn">Save</button>{msg && <p className="muted">{msg}</p>}
    </form>
  );
}
