import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useApp } from '../context';

export default function AdminUsers() {
  const { user: me, meta } = useApp();
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');

  const load = () => api.get('/users').then((r) => setUsers(r.data));
  useEffect(() => { load(); }, []);

  const update = async (u, patch) => { try { await api.put(`/users/${u.id}`, patch); load(); } catch (x) { alert(errMsg(x)); } };
  const reset = async (u) => {
    const pw = prompt(`New password for ${u.name} (leave empty for the default teacher password):`);
    if (pw === null) return;
    try { alert((await api.post(`/users/${u.id}/reset-password`, { password: pw || undefined })).data.message); } catch (x) { alert(errMsg(x)); }
  };
  const del = async (u) => { if (confirm(`Delete ${u.name}?`)) { await api.delete(`/users/${u.id}`).catch((x) => alert(errMsg(x))); load(); } };

  const shown = users.filter((u) => (!role || u.role === role) && `${u.name} ${u.email} ${u.studentId}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="stack">
      <div className="card toolbar">
        <h2 style={{ margin: 0 }}>Users ({shown.length})</h2>
        <input placeholder="Search name, email, ID" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={role} onChange={(e) => setRole(e.target.value)}><option value="">All roles</option><option>admin</option><option>teacher</option><option>student</option></select>
      </div>
      <div className="card table-wrap">
        <table className="data">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Details</th><th /></tr></thead>
          <tbody>
            {shown.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td><td>{u.email}</td>
                <td>
                  <select value={u.role} disabled={u.id === me.id} onChange={(e) => update(u, { role: e.target.value, ...(e.target.value === 'teacher' && !u.teacherInitial ? { teacherInitial: prompt('Teacher initial (e.g. JMS)?', '') || '' } : {}) })}>
                    <option>admin</option><option>teacher</option><option>student</option>
                  </select>
                </td>
                <td>{u.role === 'student' ? `${u.batchCode} ${u.section} ${u.studentId && '· ' + u.studentId}` : u.teacherInitial && `Teacher: ${u.teacherInitial} (${meta.teachers.find((t) => t.initial === u.teacherInitial)?.name || '?'})`}</td>
                <td className="actions"><button className="link" onClick={() => reset(u)}>Reset password</button>{u.id !== me.id && <button className="link danger" onClick={() => del(u)}>Delete</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
