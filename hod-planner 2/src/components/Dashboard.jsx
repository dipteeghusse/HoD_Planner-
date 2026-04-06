import { MEMBERS, STATUS_COLORS, PRIORITY_COLORS, isOverdue, getDaysLeft, getMember } from '../data.js'

export default function Dashboard({ tasks, routines, reminders, setPage }) {
  const done = tasks.filter(t => t.status === 'Done').length
  const overdue = tasks.filter(t => isOverdue(t.deadline, t.status)).length
  const critical = tasks.filter(t => t.priority === 'Critical' && t.status !== 'Done').length
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0

  const urgent = tasks.filter(t => t.status !== 'Done' && (isOverdue(t.deadline, t.status) || t.priority === 'Critical')).slice(0, 5)
  const today = new Date().toISOString().split('T')[0]
  const todayRoutines = routines.filter(r => r.nextDue === today)

  const byMember = MEMBERS.map(m => ({
    ...m,
    total: tasks.filter(t => t.assignedTo === m.id).length,
    done: tasks.filter(t => t.assignedTo === m.id && t.status === 'Done').length,
    overdue: tasks.filter(t => t.assignedTo === m.id && isOverdue(t.deadline, t.status)).length,
  }))

  return (
    <div style={{ padding: '28px 32px', animation: 'fadeUp 0.4s ease' }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontFamily: 'DM Serif Display, serif', fontSize: 28, color: 'var(--text)' }}>Good {getGreeting()}, HoD 👋</div>
        <div style={{ color: 'var(--text2)', fontSize: 14, marginTop: 4 }}>{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
        {[
          { label: 'Total Tasks', value: tasks.length, icon: '◈', color: 'var(--indigo)', sub: `${pct}% complete` },
          { label: 'Overdue', value: overdue, icon: '⚠', color: 'var(--red)', sub: overdue ? 'Needs attention' : 'All on track' },
          { label: 'Critical', value: critical, icon: '🔴', color: 'var(--amber)', sub: 'Pending critical tasks' },
          { label: 'Routines Today', value: todayRoutines.length, icon: '↻', color: 'var(--green)', sub: 'Due today' },
        ].map(k => (
          <div key={k.label} style={{ background: 'var(--surface)', borderRadius: 14, padding: '20px 22px', border: '1px solid var(--border)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', right: 18, top: 16, fontSize: 24, opacity: 0.2, color: k.color }}>{k.icon}</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: k.color, fontFamily: 'DM Serif Display, serif' }}>{k.value}</div>
            <div style={{ fontSize: 13, color: 'var(--text)', fontWeight: 600, marginTop: 2 }}>{k.label}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{k.sub}</div>
            {k.label === 'Total Tasks' && (
              <div style={{ marginTop: 10, height: 3, background: 'var(--border)', borderRadius: 2 }}>
                <div style={{ height: '100%', width: `${pct}%`, background: 'var(--indigo)', borderRadius: 2, transition: 'width 0.8s' }} />
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Urgent Tasks */}
        <div style={{ background: 'var(--surface)', borderRadius: 14, padding: 20, border: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>🚨 Urgent Attention</div>
            <button onClick={() => setPage('tasks')} style={{ fontSize: 11, color: 'var(--indigo2)', background: 'none', border: 'none', cursor: 'pointer' }}>View all →</button>
          </div>
          {urgent.length === 0 && <div style={{ color: 'var(--text3)', fontSize: 13, textAlign: 'center', padding: 20 }}>All tasks on track ✓</div>}
          {urgent.map(t => {
            const days = getDaysLeft(t.deadline)
            const member = getMember(t.assignedTo)
            return (
              <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ width: 3, height: 36, borderRadius: 2, background: PRIORITY_COLORS[t.priority], flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{t.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>{member?.name} · {t.category}</div>
                </div>
                <div style={{ fontSize: 11, color: days < 0 ? 'var(--red)' : 'var(--amber)', fontWeight: 700, textAlign: 'right' }}>
                  {days === null ? '—' : days < 0 ? `${Math.abs(days)}d overdue` : days === 0 ? 'Due today' : `${days}d left`}
                </div>
              </div>
            )
          })}
        </div>

        {/* Team Workload */}
        <div style={{ background: 'var(--surface)', borderRadius: 14, padding: 20, border: '1px solid var(--border)' }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)', marginBottom: 16 }}>👥 Team Workload</div>
          {byMember.map(m => (
            <div key={m.id} style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, var(--indigo), var(--purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#fff' }}>{m.avatar}</div>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>{m.name}</div>
                    <div style={{ fontSize: 10, color: 'var(--text3)' }}>{m.total} tasks{m.overdue > 0 ? ` · ${m.overdue} overdue` : ''}</div>
                  </div>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text2)' }}>{m.total ? Math.round((m.done / m.total) * 100) : 0}%</div>
              </div>
              <div style={{ height: 4, background: 'var(--border)', borderRadius: 2 }}>
                <div style={{ height: '100%', width: m.total ? `${(m.done / m.total) * 100}%` : '0%', background: m.overdue > 0 ? 'var(--amber)' : 'var(--green)', borderRadius: 2, transition: 'width 0.8s' }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Today's Routines */}
      {todayRoutines.length > 0 && (
        <div style={{ background: 'linear-gradient(135deg, rgba(91,110,245,0.1), rgba(168,85,247,0.05))', borderRadius: 14, padding: 20, border: '1px solid rgba(91,110,245,0.2)' }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)', marginBottom: 14 }}>↻ Today's Routine Tasks</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {todayRoutines.map(r => {
              const m = getMember(r.assignedTo)
              return (
                <div key={r.id} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', minWidth: 200 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{r.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 3 }}>↻ {r.frequency} · {m?.name}</div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Morning'
  if (h < 17) return 'Afternoon'
  return 'Evening'
}
