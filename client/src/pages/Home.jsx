import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useApp } from '../context';
import { toDateStr, dayOfDate, prettyDate, batchLabel, courseTitle, timeRange, sortByTime } from '../utils';

export default function Home() {
  const { user, meta } = useApp();
  const [entries, setEntries] = useState([]);
  const [cancels, setCancels] = useState([]);
  const [notices, setNotices] = useState([]);
  const today = toDateStr();
  const day = dayOfDate(today);

  const query = user?.role === 'student' ? { batch: user.batchCode, section: user.section }
    : user?.role === 'teacher' ? { teacher: user.teacherInitial } : null;

  useEffect(() => {
    if (query) api.get('/entries', { params: { ...query, day } }).then((r) => setEntries(r.data));
    api.get('/cancellations', { params: { from: today } }).then((r) => setCancels(r.data));
    api.get('/notices', { params: user?.role === 'student' ? { batch: user.batchCode } : {} }).then((r) => setNotices(r.data.slice(0, 4)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const cancelled = Object.fromEntries(cancels.filter((c) => c.date === today).map((c) => [c.entry._id, c]));
  const events = meta.events.filter((e) => e.day === day);
  const upcoming = cancels.filter((c) => !query || entries.some((e) => e._id === c.entry._id) || c.entry.batchCode === user?.batchCode).slice(0, 5);

  return (
    <div className="stack">
      <section className="hero">
        <h1>{user ? `Hello, ${user.name.split(' ')[0]}` : 'Class routine, always up to date'}</h1>
        <p>{prettyDate(today)} · {meta.settings?.semester} · routine v{meta.settings?.version}</p>
        {!user && <p><Link className="btn" to="/login">Log in</Link> <Link className="btn ghost light" to="/routine">Browse routine</Link></p>}
      </section>

      <section className="card">
        <h2>Today's classes {user?.role === 'student' && <small className="muted">— {batchLabel(meta, user.batchCode, user.section)}</small>}</h2>
        {!query && <p className="muted">Log in to see your own classes today, or <Link to="/routine">browse any batch or teacher</Link>.</p>}
        {query && ['Friday', 'Saturday'].includes(day) && <p className="muted">It's the weekend — no classes.</p>}
        {query && !['Friday', 'Saturday'].includes(day) && (
          <>
            {events.map((e) => <p key={e._id} className="notice-inline">📌 {e.title} · {timeRange(meta, e.slot, e.span)}</p>)}
            {entries.length === 0 && events.length === 0 && <p className="muted">No classes today. 🎉</p>}
            <ul className="today">
              {[...entries].sort(sortByTime).map((e) => (
                <li key={e._id} className={cancelled[e._id] ? 'cancelled' : ''}>
                  <span className="time">{timeRange(meta, e.slot, e.span)}</span>
                  <span>
                    <strong>{e.courseCode}</strong> {courseTitle(meta, e.courseCode)} {e.labGroup && <span className="tag">{e.labGroup}</span>}
                    <br /><small className="muted">
                      {user.role === 'student' ? e.teachers.join(' / ') : batchLabel(meta, e.batchCode, e.section)} · Room {e.room || 'TBA'}
                    </small>
                    {cancelled[e._id] && <div className="badge-cancel">Cancelled{cancelled[e._id].reason && `: ${cancelled[e._id].reason}`}{cancelled[e._id].makeup && ` · Makeup: ${cancelled[e._id].makeup}`}</div>}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {upcoming.length > 0 && (
        <section className="card">
          <h2>Upcoming cancellations</h2>
          <ul className="plain">
            {upcoming.map((c) => (
              <li key={c._id}>
                <strong>{prettyDate(c.date)}</strong> — {c.entry.courseCode} ({batchLabel(meta, c.entry.batchCode, c.entry.section)}, {c.entry.teachers.join('/')})
                {c.reason && ` · ${c.reason}`}{c.makeup && ` · Makeup: ${c.makeup}`}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card">
        <h2>Latest notices <Link className="small" to="/notices">View all</Link></h2>
        {notices.length === 0 && <p className="muted">No notices.</p>}
        {notices.map((n) => (
          <article key={n._id} className="notice">
            <h3>{n.pinned && '📌 '}{n.title}</h3>
            <p>{n.body}</p>
            <small className="muted">{n.authorName} · {new Date(n.createdAt).toLocaleDateString()}{n.batchCode && ` · ${n.batchCode}`}</small>
          </article>
        ))}
      </section>
    </div>
  );
}
