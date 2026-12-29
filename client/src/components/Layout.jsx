import { NavLink, Outlet, Link } from 'react-router-dom';
import { useApp } from '../context';

export default function Layout() {
  const { user, signOut, meta } = useApp();
  const role = user?.role;
  const link = (to, label) => <NavLink to={to} end={to === '/'}>{label}</NavLink>;

  return (
    <div className="shell">
      <header className="top">
        <Link to="/" className="brand">
          <span className="logo">KYAU</span>
          <span>
            <strong>CSE Routine</strong>
            <small>{meta?.settings?.semester} · v{meta?.settings?.version}</small>
          </span>
        </Link>
        <nav>
          {link('/', 'Home')}
          {link('/routine', 'Routine')}
          {link('/rooms', 'Free rooms')}
          {link('/notices', 'Notices')}
          {(role === 'teacher' || role === 'admin') && link('/cancellations', 'Cancel class')}
          {role === 'admin' && link('/admin/classes', 'Manage classes')}
          {role === 'admin' && link('/admin/data', 'Data')}
          {role === 'admin' && link('/admin/users', 'Users')}
        </nav>
        <div className="who">
          {user ? (
            <>
              <Link to="/profile" className="chip">{user.name.split(' ')[0]} · {user.role}</Link>
              <button className="btn ghost" onClick={signOut}>Log out</button>
            </>
          ) : (
            <>
              <Link className="btn ghost" to="/login">Log in</Link>
              <Link className="btn" to="/register">Student sign up</Link>
            </>
          )}
        </div>
      </header>
      <main><Outlet /></main>
      <footer>Khwaja Yunus Ali University · Department of Computer Science and Engineering</footer>
    </div>
  );
}
