import { useState } from 'react'
import { getMember } from '../data.js'

export default function ActionLog({ actions, tasks }) {
  const [filter, setFilter] = useState('All')

  const members = [...new Set(actions.map(a => a.memberId).filter(Boolean))]

  const filtered = actions.filter(a => filter === 'All' || a.memberId === filter)
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  return (
    <div style={{ padding: '28px 32px', animation: 'fadeUp 0.4s ease' }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontFamily: 'DM Serif Display, serif', fontSize: 24, color: 'var(--text)' }}>Action Log</div>
        <div style={{ fontSize: 13, color: 'var(--text3)', marginTop: 2 }}>All responsibility & action records across the department</div>
      </div>

      {/* Filter by member */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {['All', ...members].map(id => {
          const m = id === 'All' ? null : getMember(id)
          return (
            <button key={id} onClick={() => setFilter(id)} style={{ padding: '6px 14px', borderRadius: 20, border: '1px solid var(--border)', cursor: 'pointer', fontSize: 12, fontWeight: 600, background: filter === id ? 'var(--indigo)' : 'var(--surface)', color: filter === id ? '#fff' : 'var(--text2)' }}>
              {id === 'All' ? 'All Members' : m?.name || id}
            </button>
          )
        })}
      </div>

      {/* Timeline */}
      <div style={{ position: 'relative' }}>
        <div style={{ position: 'absolute', left: 20, top: 0, bottom: 0, width: 2, background: 'var(--border)' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filtered.map(a => {
            const task = tasks.find(t => t.id === a.taskId)
            const member = getMember(a.memberId)
            return (
              <div key={a.id} style={{ display: 'flex', gap: 20, paddingLeft: 50, position: 'relative' }}>
                <div style={{ position: 'absolute', left: 12, top: 16, width: 18, height: 18, borderRadius: '50%', background: 'var(--green)', border: '3px solid var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 8 }}>✦</div>
                <div style={{ flex: 1, background: 'var(--surface)', borderRadius: 12, padding: '14px 18px', border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {member && (
                        <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, var(--indigo), var(--purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#fff' }}>{member.avatar}</div>
                      )}
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{member?.name || 'Unknown'}</div>
                        <div style={{ fontSize: 10, color: 'var(--text3)' }}>{member?.role}</div>
                      </div>
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--text3)' }}>📅 {a.date}</span>
                  </div>
                  {task && (
                    <div style={{ fontSize: 11, color: 'var(--indigo2)', marginBottom: 8, background: 'rgba(91,110,245,0.1)', padding: '4px 10px', borderRadius: 6, display: 'inline-block' }}>◈ {task.title}</div>
                  )}
                  <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>{a.action}</div>
                  {a.outcome && (
                    <div style={{ marginTop: 8, fontSize: 11, color: 'var(--green)', background: 'rgba(16,201,122,0.1)', padding: '3px 10px', borderRadius: 6, display: 'inline-block' }}>Outcome: {a.outcome}</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', color: 'var(--text3)', padding: 60 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>✦</div>
          <div>No action logs yet. Log actions from the Task Board.</div>
        </div>
      )}
    </div>
  )
}
