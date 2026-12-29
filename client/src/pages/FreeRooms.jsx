import { useEffect, useState } from 'react';
import api from '../api';
import { useApp } from '../context';
import { dayOfDate, toDateStr } from '../utils';

export default function FreeRooms() {
  const { meta } = useApp();
  const t = dayOfDate(toDateStr());
  const [day, setDay] = useState(meta.days.includes(t) ? t : meta.days[0]);
  const [slot, setSlot] = useState(0);
  const [data, setData] = useState(null);

  useEffect(() => { api.get('/rooms/free', { params: { day, slot } }).then((r) => setData(r.data)); }, [day, slot]);

  return (
    <div className="stack">
      <div className="card toolbar">
        <h2 style={{ margin: 0 }}>Free room finder</h2>
        <select value={day} onChange={(e) => setDay(e.target.value)}>{meta.days.map((d) => <option key={d}>{d}</option>)}</select>
        <select value={slot} onChange={(e) => setSlot(Number(e.target.value))}>
          {meta.slots.map((s, i) => <option key={i} value={i}>{s.start} – {s.end}</option>)}
        </select>
      </div>
      <div className="card">
        {data?.eventBlocks && <p className="notice-inline">A departmental event is scheduled for this slot (no regular classes).</p>}
        <div className="rooms">
          {data?.rooms.map((r) => <span key={r.room} className={`room ${r.free ? 'free' : 'busy'}`}>{r.room}<small>{r.free ? 'Free' : 'In use'}</small></span>)}
        </div>
        <p className="muted small">Based on rooms that appear in the routine; makeup-class bookings are not included.</p>
      </div>
    </div>
  );
}
