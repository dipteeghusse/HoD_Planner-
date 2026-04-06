import { useState } from 'react'
import toast from 'react-hot-toast'
import { v4 as uuid } from 'uuid'
import { CATEGORIES, FREQUENCY, MEMBERS, getMember } from '../data.js'

const EMPTY = { title: '', frequency: 'Daily', assignedTo: '', category: 'Administrative', notes: '', nextDue: new Date().toISOString().split('T')[0], lastDone: null }

const FREQ_COLORS = { Daily: '#10c97a', Weekly: '#5b6ef5', Monthly: '#f5a623', Quarterly: '#a855f7' }

export default function Routines({ routines, setRoutines }) {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [editId, setEditId] = useState(null)

  function openAdd() { setForm(EMPTY); setEditId(null); setShowForm(true) }
  function openEdit(r) { setForm({ ...r }); setEditId(r.id); setShowForm(true) }

  function save() {
    if (!form.title.trim()) return toast.error('Title required')
    if (editId) {
      setRoutines(rs => rs.map(r => r.id === editId ? { ...form, id: editId } : r))
      toast.success('Routine updated')
    } else {
      setRoutines(rs => [...rs, { ...form, id: uuid() }])
      toast.success('Routine added')
    }
    setShowForm(false)
  }

  function markDone(id) {
    const today = new Date().toISOString().split('T')[0]
    setRoutines(rs => rs.map(r => {
      if (r.id !== id) return r
      const next = getNextDue(r.frequency)
      return { ...r, lastDone: today, nextDue: next }
    }))
    toast.success('Marked as done ✓')
  }

  function del(id) { setRoutines(rs => rs.filter(r => r.id !== id)); toast('Routine removed', { icon: '🗑' }) }

  const today = new Date().toISOString().split('T')[0]
  const dueToday = routines.filter(r => r.nextDue === today)
  const upcoming = routines.filter(r => r.nextDue > today)
  const overdue = routines.filter(r => r.nextDue < today && r.lastDone !== today)

  return (
    <div style={{ padding: '28px 32px', animation: 'fadeUp 0.4s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <div style={{ fontFamily: 'DM Serif Display, serif', fontSize: 24, color: 'var(--text)' }}>Routine Tasks</div>
          <div style={{ fontSize: 13, color: 'var(--text3)', marginTop: 2 }}>Recurring departmental responsibilities</div>
        </div>
        <button onClick={openAdd} style={{ background: 'linear-gradient(135deg, var(--indigo), var(--purple))', color: '#fff', border: 'none', padding: '8px 18px', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>+ Add Routine</button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 28 }}>
        {[
          { label: 'Due Today', value: dueToday.length, color: 'var(--amber)' },
          { label: 'Overdue', value: overdue.length, color: 'var(--red)' },
          { label: 'Total Routines', value: routines.length, color: 'var(--indigo)' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--surface)', borderRadius: 12, padding: '16px 20px', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: s.color, fontFamily: 'DM Serif Display, serif' }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Groups */}
      {[['🔴 Overdue', overdue], ['🟡 Due Today', dueToday], ['🔵 Upcoming', upcoming]].map(([label, group]) => (
        group.length > 0 && (
          <div key={label} style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text2)', marginBottom: 12, letterSpacing: '0.05em' }}>{label}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12 }}>
              {group.map(r => <RoutineCard key={r.id} routine={r} onEdit={openEdit} onDel={del} onDone={markDone} />)}
            </div>
          </div>
        )
      ))}

      {routines.length === 0 && (
        <div style={{ textAlign: 'center', color: 'var(--text3)', padding: 60 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>↻</div>
          <div>No routines yet. Add recurring tasks to track them.</div>
        </div>
      )}

      {showForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }} onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div style={{ background: 'var(--surface)', borderRadius: 16, padding: 28, width: 480, border: '1px solid var(--border)' }}>
            <div style={{ fontFamily: 'DM Serif Display, serif', fontSize: 18, marginBottom: 20, color: 'var(--text)' }}>{editId ? 'Edit Routine' : 'New Routine'}</div>
            <div style={{ display: 'grid', gap: 14 }}>
              {[['Title', 'title', 'text'], ['Next Due', 'nextDue', 'date']].map(([label, key, type]) => (
                <div key={key}>
                  <label style={labelStyle}>{label}</label>
                  <input type={type} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} style={inputStyle} />
                </div>
              ))}
              {[['Frequency', 'frequency', FREQUENCY], ['Category', 'category', CATEGORIES]].map(([label, key, opts]) => (
                <div key={key}>
                  <label style={labelStyle}>{label}</label>
                  <select value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} style={inputStyle}>
                    {opts.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              ))}
              <div>
                <label style={labelStyle}>Assigned To</label>
                <select value={form.assignedTo} onChange={e => setForm(f => ({ ...f, assignedTo: e.target.value }))} style={inputStyle}>
                  <option value="">Unassigned</option>
                  {MEMBERS.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Notes / Instructions</label>
                <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} style={{ ...inputStyle, resize: 'vertical' }} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => setShowForm(false)} style={cancelBtn}>Cancel</button>
              <button onClick={save} style={primaryBtn}>Save Routine</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function RoutineCard({ routine, onEdit, onDel, onDone }) {
  const m = getMember(routine.assignedTo)
  const today = new Date().toISOString().split('T')[0]
  const donToday = routine.lastDone === today
  const FREQ_COLORS = { Daily: '#10c97a', Weekly: '#5b6ef5', Monthly: '#f5a623', Quarterly: '#a855f7' }

  return (
    <div style={{ background: 'var(--surface)', borderRadius: 12, padding: 16, border: '1px solid var(--border)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: FREQ_COLORS[routine.frequency], background: FREQ_COLORS[routine.frequency] + '20', padding: '2px 9px', borderRadius: 10 }}>↻ {routine.frequency}</span>
        <span style={{ fontSize: 11, color: 'var(--text3)' }}>{routine.category}</span>
      </div>
      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 5 }}>{routine.title}</div>
      {routine.notes && <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 8, lineHeight: 1.5 }}>{routine.notes}</div>}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        {m && <span style={{ fontSize: 11, color: 'var(--text2)' }}>👤 {m.name}</span>}
        <span style={{ fontSize: 11, color: routine.nextDue < today ? 'var(--red)' : 'var(--text3)' }}>📅 Due {routine.nextDue}</span>
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <button onClick={() => onDone(routine.id)} disabled={donToday} style={{ flex: 1, background: donToday ? 'rgba(16,201,122,0.2)' : 'var(--surface2)', color: donToday ? 'var(--green)' : 'var(--text2)', border: 'none', borderRadius: 7, padding: '6px 0', cursor: donToday ? 'default' : 'pointer', fontSize: 12, fontWeight: 600 }}>{donToday ? '✓ Done' : 'Mark Done'}</button>
        <button onClick={() => onEdit(routine)} style={{ background: 'var(--surface2)', color: 'var(--text3)', border: 'none', borderRadius: 7, padding: '6px 10px', cursor: 'pointer', fontSize: 11 }}>✎</button>
        <button onClick={() => onDel(routine.id)} style={{ background: 'rgba(240,78,82,0.1)', color: 'var(--red)', border: 'none', borderRadius: 7, padding: '6px 10px', cursor: 'pointer', fontSize: 11 }}>✕</button>
      </div>
    </div>
  )
}

function getNextDue(frequency) {
  const d = new Date()
  if (frequency === 'Daily') d.setDate(d.getDate() + 1)
  else if (frequency === 'Weekly') d.setDate(d.getDate() + 7)
  else if (frequency === 'Monthly') d.setMonth(d.getMonth() + 1)
  else d.setMonth(d.getMonth() + 3)
  return d.toISOString().split('T')[0]
}

const inputStyle = { width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '9px 12px', color: 'var(--text)', fontSize: 13 }
const labelStyle = { fontSize: 11, color: 'var(--text3)', display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.05em' }
const primaryBtn = { background: 'linear-gradient(135deg, var(--indigo), var(--purple))', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 20px', cursor: 'pointer', fontWeight: 700, fontSize: 13 }
const cancelBtn = { background: 'var(--surface2)', color: 'var(--text2)', border: '1px solid var(--border)', borderRadius: 8, padding: '9px 16px', cursor: 'pointer', fontSize: 13 }
