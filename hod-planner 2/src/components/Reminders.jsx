import { useState } from 'react'
import toast from 'react-hot-toast'
import { v4 as uuid } from 'uuid'
import { MEMBERS, getMember, isOverdue } from '../data.js'

export default function Reminders({ reminders, setReminders, tasks, routines }) {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ to: '', subject: '', message: '', priority: 'Normal', taskId: '' })
  const [tab, setTab] = useState('send') // send | inbox | smart

  function send() {
    if (!form.to || !form.message.trim()) return toast.error('Select member and write message')
    const reminder = { id: uuid(), ...form, from: 'HoD', date: new Date().toISOString(), read: false }
    setReminders(rs => [reminder, ...rs])
    toast.success(`Reminder sent to ${getMember(form.to)?.name} ✓`)
    setForm({ to: '', subject: '', message: '', priority: 'Normal', taskId: '' })
    setShowForm(false)
  }

  function markRead(id) { setReminders(rs => rs.map(r => r.id === id ? { ...r, read: true } : r)) }
  function del(id) { setReminders(rs => rs.filter(r => r.id !== id)) }

  // Smart reminders from overdue tasks
  const smartReminders = tasks
    .filter(t => isOverdue(t.deadline, t.status) && t.assignedTo)
    .map(t => ({ id: 'smart-' + t.id, task: t, member: getMember(t.assignedTo) }))

  function sendSmart(item) {
    const msg = `This is a reminder that the task "${item.task.title}" was due on ${item.task.deadline} and is still pending. Please update the status or log the action taken at your earliest convenience.`
    const reminder = { id: uuid(), to: item.task.assignedTo, subject: `Overdue Task Reminder: ${item.task.title}`, message: msg, priority: 'High', taskId: item.task.id, from: 'HoD', date: new Date().toISOString(), read: false }
    setReminders(rs => [reminder, ...rs])
    toast.success(`Auto-reminder sent to ${item.member?.name} ✓`)
  }

  const unread = reminders.filter(r => !r.read).length

  return (
    <div style={{ padding: '28px 32px', animation: 'fadeUp 0.4s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <div style={{ fontFamily: 'DM Serif Display, serif', fontSize: 24, color: 'var(--text)' }}>Reminders</div>
          <div style={{ fontSize: 13, color: 'var(--text3)', marginTop: 2 }}>Send responsibility reminders to department members</div>
        </div>
        <button onClick={() => setShowForm(true)} style={{ background: 'linear-gradient(135deg, var(--indigo), var(--purple))', color: '#fff', border: 'none', padding: '8px 18px', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>+ Send Reminder</button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
        {[['send', '📤 Sent'], ['inbox', `📥 All ${unread ? `(${unread} new)` : ''}`], ['smart', `🤖 Smart (${smartReminders.length})`]].map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} style={{ padding: '8px 16px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 13, fontWeight: tab === id ? 700 : 400, color: tab === id ? 'var(--indigo2)' : 'var(--text3)', borderBottom: tab === id ? '2px solid var(--indigo)' : '2px solid transparent', marginBottom: -1 }}>{label}</button>
        ))}
      </div>

      {/* Sent/All reminders */}
      {(tab === 'send' || tab === 'inbox') && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {reminders.length === 0 && <div style={{ textAlign: 'center', color: 'var(--text3)', padding: 60 }}>No reminders sent yet.</div>}
          {reminders.map(r => {
            const toMember = getMember(r.to)
            return (
              <div key={r.id} style={{ background: 'var(--surface)', borderRadius: 12, padding: '16px 18px', border: `1px solid ${r.read ? 'var(--border)' : 'rgba(91,110,245,0.4)'}`, opacity: r.read ? 0.7 : 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, var(--indigo), var(--purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff' }}>{toMember?.avatar || '?'}</div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>To: {toMember?.name || r.to}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)' }}>{toMember?.role} · {new Date(r.date).toLocaleString()}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    {!r.read && <span style={{ fontSize: 10, background: 'var(--indigo)', color: '#fff', padding: '2px 8px', borderRadius: 10, fontWeight: 700 }}>NEW</span>}
                    <span style={{ fontSize: 11, color: r.priority === 'High' ? 'var(--red)' : r.priority === 'Urgent' ? 'var(--amber)' : 'var(--text3)', fontWeight: 600 }}>{r.priority}</span>
                  </div>
                </div>
                {r.subject && <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>{r.subject}</div>}
                <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>{r.message}</div>
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  {!r.read && <button onClick={() => markRead(r.id)} style={{ background: 'rgba(16,201,122,0.1)', color: 'var(--green)', border: 'none', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 11 }}>✓ Mark Read</button>}
                  <button onClick={() => del(r.id)} style={{ background: 'rgba(240,78,82,0.1)', color: 'var(--red)', border: 'none', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 11 }}>Delete</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Smart reminders */}
      {tab === 'smart' && (
        <div>
          <div style={{ background: 'rgba(245,166,35,0.08)', border: '1px solid rgba(245,166,35,0.3)', borderRadius: 10, padding: '12px 16px', marginBottom: 20, fontSize: 13, color: 'var(--amber)' }}>
            ⚡ These are auto-detected overdue tasks. Click "Send Reminder" to notify the assigned member instantly.
          </div>
          {smartReminders.length === 0 && <div style={{ textAlign: 'center', color: 'var(--text3)', padding: 40 }}>🎉 No overdue tasks — all responsibilities are on track!</div>}
          {smartReminders.map(item => (
            <div key={item.id} style={{ background: 'var(--surface)', borderRadius: 12, padding: 16, border: '1px solid rgba(240,78,82,0.3)', marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{item.task.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 3 }}>👤 {item.member?.name} · Was due {item.task.deadline}</div>
                </div>
                <button onClick={() => sendSmart(item)} style={{ background: 'linear-gradient(135deg, var(--amber), var(--red))', color: '#fff', border: 'none', borderRadius: 8, padding: '7px 14px', cursor: 'pointer', fontWeight: 700, fontSize: 12 }}>Send Reminder ⚡</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Send Form Modal */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }} onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div style={{ background: 'var(--surface)', borderRadius: 16, padding: 28, width: 500, border: '1px solid var(--border)' }}>
            <div style={{ fontFamily: 'DM Serif Display, serif', fontSize: 18, marginBottom: 20, color: 'var(--text)' }}>Send Reminder</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={lbl}>Send To</label>
                <select value={form.to} onChange={e => setForm(f => ({ ...f, to: e.target.value }))} style={inp}>
                  <option value="">Select member…</option>
                  {MEMBERS.map(m => <option key={m.id} value={m.id}>{m.name} — {m.role}</option>)}
                </select>
              </div>
              <div>
                <label style={lbl}>Subject</label>
                <input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} style={inp} placeholder="e.g. Action required: Lab safety report" />
              </div>
              <div>
                <label style={lbl}>Priority</label>
                <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))} style={inp}>
                  {['Normal', 'High', 'Urgent'].map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label style={lbl}>Related Task (optional)</label>
                <select value={form.taskId} onChange={e => setForm(f => ({ ...f, taskId: e.target.value }))} style={inp}>
                  <option value="">None</option>
                  {tasks.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
                </select>
              </div>
              <div>
                <label style={lbl}>Message</label>
                <textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} rows={4} style={{ ...inp, resize: 'vertical' }} placeholder="Write your reminder message here…" />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => setShowForm(false)} style={cancelBtn}>Cancel</button>
              <button onClick={send} style={primaryBtn}>Send Reminder 📤</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const lbl = { fontSize: 11, color: 'var(--text3)', display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.05em' }
const inp = { width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '9px 12px', color: 'var(--text)', fontSize: 13 }
const primaryBtn = { background: 'linear-gradient(135deg, var(--indigo), var(--purple))', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 20px', cursor: 'pointer', fontWeight: 700, fontSize: 13 }
const cancelBtn = { background: 'var(--surface2)', color: 'var(--text2)', border: '1px solid var(--border)', borderRadius: 8, padding: '9px 16px', cursor: 'pointer', fontSize: 13 }
