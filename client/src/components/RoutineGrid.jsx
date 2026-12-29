import { useApp } from '../context';
import { packDay, batchLabel, courseTitle } from '../utils';

// mode: 'batch' | 'teacher' | 'room' decides which secondary line is shown in each cell
export default function RoutineGrid({ entries, events = [], mode = 'batch', cancelled = {} }) {
  const { meta } = useApp();
  if (!meta) return null;

  return (
    <div className="grid-wrap">
      <table className="routine">
        <thead>
          <tr>
            <th className="day-col">Day</th>
            {meta.slots.map((s, i) => (
              <th key={i}>{s.start}<br /><span className="muted">– {s.end}</span></th>
            ))}
          </tr>
        </thead>
        <tbody>
          {meta.days.map((day) => {
            const items = [
              ...entries.filter((e) => e.day === day).map((e) => ({ ...e, kind: 'class' })),
              ...(mode === 'room' ? [] : events.filter((e) => e.day === day).map((e) => ({ ...e, kind: 'event' }))),
            ];
            const lanes = packDay(items);
            return lanes.map((lane, li) => {
              const cells = [];
              let slot = 0;
              [...lane].sort((a, b) => a.slot - b.slot).forEach((g) => {
                while (slot < g.slot) { cells.push(<td key={`e${slot}`} className="empty" />); slot += 1; }
                cells.push(
                  <td key={`g${g.slot}`} colSpan={g.span} className={g.items[0].kind === 'event' ? 'event' : ''}>
                    {g.items.map((it) => <Cell key={it._id} it={it} mode={mode} meta={meta} cancelled={cancelled[it._id]} />)}
                  </td>,
                );
                slot = g.slot + g.span;
              });
              while (slot < 6) { cells.push(<td key={`e${slot}`} className="empty" />); slot += 1; }
              return (
                <tr key={day + li}>
                  {li === 0 && <th className="day-col" rowSpan={lanes.length}>{day}</th>}
                  {cells}
                </tr>
              );
            });
          })}
        </tbody>
      </table>
    </div>
  );
}

function Cell({ it, mode, meta, cancelled }) {
  if (it.kind === 'event') return <div className="cell-event">{it.title}</div>;
  const title = courseTitle(meta, it.courseCode);
  return (
    <div className={`cell ${it.labGroup ? 'lab' : ''} ${cancelled ? 'cancelled' : ''}`}>
      <div className="code">{it.courseCode}{it.labGroup && <span className="tag">{it.labGroup}</span>}</div>
      {title && <div className="title">{title}</div>}
      <div className="sub">
        {mode !== 'batch' && <span>{batchLabel(meta, it.batchCode, it.section)}</span>}
        {mode !== 'teacher' && <span>{it.teachers.join(' / ')}</span>}
        {mode !== 'room' && it.room && <span>Room {it.room}</span>}
      </div>
      {cancelled && <div className="badge-cancel">Cancelled{cancelled.reason ? `: ${cancelled.reason}` : ''}</div>}
    </div>
  );
}
