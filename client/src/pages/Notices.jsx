import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useApp } from '../context';

export default function Notices() {
  const { user, meta } = useApp();
  const [list, setList] = useState([]);
  const [f, setF] = useState({ title: '', body: '', batchCode: '', pinned: false });
  const [err, setErr] = useState('');
  const canPost = user && user.role !== 'student';

  const load = () => api.get('/notices', { params: user?.role === 'student' ? { batch: user.batchCode } : {} }).then((r) => setList(r.data));
  useEffect(() => { load(); }, [user]); // eslint-disable-line

  const post = async (e) => {
    e.preventDefault(); setErr('');
    try { await api.post('/notices', f); setF({ title: '', body: '', batchCode: '', pinned: false }); load(); } catch (x) { setErr(errMsg(x)); }
  };
  const del = async (id) => { if (confirm('Delete this notice?')) { await api.delete(`/notices/${id}`).catch((x) => alert(errMsg(x))); load(); } };

  return (
    <div className="stack">
      {canPost && (
        <form className="card" onSubmit={post}>
          <h2>Post a notice</h2>
          <label>Title<input required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
          <label>Details<textarea rows={3} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></label>
          <div className="row">
            <label>Audience
              <select value={f.batchCode} onChange={(e) => setF({ ...f, batchCode: e.target.value })}>
                <option value="">Everyone</option>
                {meta.batches.map((b) => <option key={b.code}>{b.code}</option>)}
              </select>
            </label>
            {user.role === 'admin' && <label className="check"><input type="checkbox" checked={f.pinned} onChange={(e) => setF({ ...f, pinned: e.target.checked })} /> Pin to top</label>}
          </div>
          {err && <p className="error">{err}</p>}
          <button className="btn">Publish</button>
        </form>
      )}
      <div className="card">
        <h2>Notices</h2>
        {list.length === 0 && <p className="muted">No notices yet.</p>}
        {list.map((n) => (
          <article key={n._id} className="notice">
            <h3>{n.pinned && '📌 '}{n.title}</h3>
            <p>{n.body}</p>
            <small className="muted">
              {n.authorName} · {new Date(n.createdAt).toLocaleString()} · {n.batchCode || 'Everyone'}
              {canPost && (user.role === 'admin' || n.authorName === user.name) && <button className="link danger" onClick={() => del(n._id)}>Delete</button>}
            </small>
          </article>
        ))}
      </div>
    </div>
  );
}
