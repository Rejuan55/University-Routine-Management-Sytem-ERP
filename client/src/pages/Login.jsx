import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useApp } from '../context';

export default function Login() {
  const { signIn } = useApp();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { signIn((await api.post('/auth/login', f)).data); nav('/'); }
    catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  };

  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>Log in</h2>
      <label>Email<input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      <label>Password<input type="password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
      {err && <p className="error">{err}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Signing in…' : 'Log in'}</button>
      <p className="muted small">Teachers use <code>initials@kyau.edu.bd</code> (e.g. jms@kyau.edu.bd). New student? <Link to="/register">Sign up</Link></p>
    </form>
  );
}
