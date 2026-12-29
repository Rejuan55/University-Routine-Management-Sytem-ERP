import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useApp } from '../context';

export default function Register() {
  const { signIn, meta } = useApp();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', studentId: '', password: '', batchCode: '', section: '' });
  const [err, setErr] = useState('');
  const batch = meta.batches.find((b) => b.code === f.batchCode);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value, ...(k === 'batchCode' ? { section: '' } : {}) });

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try { signIn((await api.post('/auth/register', f)).data); nav('/'); } catch (x) { setErr(errMsg(x)); }
  };

  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>Student sign up</h2>
      <label>Full name<input required value={f.name} onChange={set('name')} /></label>
      <label>Email<input type="email" required value={f.email} onChange={set('email')} /></label>
      <label>Student ID (optional)<input value={f.studentId} onChange={set('studentId')} /></label>
      <label>Batch
        <select required value={f.batchCode} onChange={set('batchCode')}>
          <option value="">Select your batch</option>
          {meta.batches.map((b) => <option key={b.code} value={b.code}>{b.code} (semester {b.semester})</option>)}
        </select>
      </label>
      {batch?.sections.length > 0 && (
        <label>Section
          <select required value={f.section} onChange={set('section')}>
            <option value="">Select section</option>
            {batch.sections.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
      )}
      <label>Password (min 6 characters)<input type="password" minLength={6} required value={f.password} onChange={set('password')} /></label>
      {err && <p className="error">{err}</p>}
      <button className="btn">Create account</button>
      <p className="muted small">Already registered? <Link to="/login">Log in</Link></p>
    </form>
  );
}
