import { useState } from 'react';
import api, { errMsg } from '../api';
import { useApp } from '../context';

export default function Profile() {
  const { user, setUser, meta } = useApp();
  const [f, setF] = useState({ name: user.name, studentId: user.studentId, batchCode: user.batchCode, section: user.section });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [m1, setM1] = useState(''); const [m2, setM2] = useState('');
  const batch = meta.batches.find((b) => b.code === f.batchCode);

  const saveProfile = async (e) => {
    e.preventDefault();
    try { setUser((await api.put('/auth/me', f)).data.user); setM1('Profile saved'); } catch (x) { setM1(errMsg(x)); }
  };
  const savePw = async (e) => {
    e.preventDefault();
    try { await api.put('/auth/password', pw); setPw({ currentPassword: '', newPassword: '' }); setM2('Password updated'); } catch (x) { setM2(errMsg(x)); }
  };

  return (
    <div className="stack">
      <form className="card narrow" onSubmit={saveProfile}>
        <h2>My profile</h2>
        <p className="muted">{user.email} · {user.role}{user.teacherInitial && ` · ${user.teacherInitial}`}</p>
        <label>Name<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        {user.role === 'student' && (
          <>
            <label>Student ID<input value={f.studentId} onChange={(e) => setF({ ...f, studentId: e.target.value })} /></label>
            <label>Batch<select value={f.batchCode} onChange={(e) => setF({ ...f, batchCode: e.target.value, section: '' })}>{meta.batches.map((b) => <option key={b.code}>{b.code}</option>)}</select></label>
            {batch?.sections.length > 0 && <label>Section<select required value={f.section} onChange={(e) => setF({ ...f, section: e.target.value })}><option value="">Select</option>{batch.sections.map((s) => <option key={s}>{s}</option>)}</select></label>}
          </>
        )}
        <button className="btn">Save</button>{m1 && <p className="muted">{m1}</p>}
      </form>
      <form className="card narrow" onSubmit={savePw}>
        <h2>Change password</h2>
        <label>Current password<input type="password" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></label>
        <label>New password<input type="password" minLength={6} required value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></label>
        <button className="btn">Update password</button>{m2 && <p className="muted">{m2}</p>}
      </form>
    </div>
  );
}
