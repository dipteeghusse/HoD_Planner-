import { MEMBERS, getMember, isOverdue } from '../data.js'
import { PRIORITY_COLORS, STATUS_COLORS } from '../data.js'

export default function Members({ tasks, actions, setPage }) {
  return (
    <div style={{ padding: '28px 32px', animation: 'fadeUp 0.4s ease' }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontFamily: 'DM Serif Display, serif', fontSize: 24, color: 'var(--text)' }}>Department Members</div>
        <div style={{ fontSize: 13, color: 'var(--text3)', marginTop: 2 }}>Individual workload and responsibility overview</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 20 }}>
        {MEMBERS.map(m => {
          const myTasks = tasks.filter(t => t.assignedTo === m.id)
          const done = myTasks.filter(t => t.status === 'Done').length
          const overdue = myTasks.filter(t => isOverdue(t.deadline, t.status)).length
          const myActions = actions.filter(a => a.memberId === m.id)
          const pct = myTasks.length ? Math.round((done / myTasks.length) * 100) : 0

          return (
            <div key={m.id} style={{ background: 'var(--surface)', borderRadius: 16, padding: 22, border: '1px solid var(--border)' }}>
              {/* Header */}
              <div style={{ display: 'flex', gap: 14, marginBottom: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg, var(--indigo), var(--purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: '#fff', flexShrink: 0 }}>{m.avatar}</div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>{m.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text3)' }}>{m.role}</div>
                  <div style={{ display: 'flex', gap: 10, marginTop: 5 }}>
                    <span style={{ fontSize: 11, color: 'var(--text2)' }}>{myTasks.length} tasks</span>
                    {overdue > 0 && <span style={{ fontSize: 11, color: 'var(--red)' }}>⚠ {overdue} overdue</span>}
                    <span style={{ fontSize: 11, color: 'var(--green)' }}>✓ {done} done</span>
                  </div>
                </div>
              </div>

              {/* Progress */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, fontSize: 11, color: 'var(--text3)' }}>
                  <span>Completion</span><span style={{ color: 'var(--text2)', fontWeight: 600 }}>{pct}%</span>
                </div>
                <div style={{ height: 5, background: 'var(--border)', borderRadius: 3 }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: overdue > 0 ? 'var(--amber)' : 'var(--green)', borderRadius: 3, transition: 'width 0.8s' }} />
                </div>
              </div>

              {/* Current tasks */}
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 7, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Active Tasks</div>
                {myTasks.filter(t => t.status !== 'Done').slice(0, 3).map(t => (
                  <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: PRIORITY_COLORS[t.priority], flexShrink: 0 }} />
                    <div style={{ flex: 1, fontSize: 12, color: 'var(--text2)' }}>{t.title}</div>
                    <span style={{ fontSize: 10, color: STATUS_COLORS[t.status], fontWeight: 600 }}>{t.status}</span>
                  </div>
                ))}
                {myTasks.filter(t => t.status !== 'Done').length === 0 && <div style={{ fontSize: 12, color: 'var(--green)' }}>All tasks completed ✓</div>}
              </div>

              {/* Last action */}
              {myActions.length > 0 && (
                <div style={{ background: 'rgba(16,201,122,0.06)', borderRadius: 8, padding: '8px 12px', fontSize: 11, color: 'var(--text3)' }}>
                  <span style={{ color: 'var(--green)', fontWeight: 600 }}>Last action: </span>
                  {myActions[myActions.length - 1].action.slice(0, 80)}…
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
