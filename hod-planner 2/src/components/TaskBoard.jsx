import { useState } from 'react'
import toast from 'react-hot-toast'
import { v4 as uuid } from 'uuid'
import { STATUSES, PRIORITIES, CATEGORIES, STATUS_COLORS, PRIORITY_COLORS, MEMBERS, getMember, isOverdue, getDaysLeft } from '../data.js'

const EMPTY = { title: '', category: 'Academic', priority: 'Medium', status: 'Planned', deadline: '', assignedTo: '', notes: '', type: 'task', actionTaken: '' }

export default function TaskBoard({ tasks, setTasks, actions, setActions }) {
  const [filter, setFilter] = useState({ status: 'All', priority: 'All', member: 'All' })
  const [view, setView] = useState('board')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [editId, setEditId] = useState(null)
  const [showAction, setShowAction] = useState(null)
  const [actionText, setActionText] = useState('')
  const [search, setSearch] = useState('')

  const filtered = tasks.filter(t =>
    (filter.status === 'All' || t.status === filter.status) &&
    (filter.priority === 'All' || t.priority === filter.priority) &&
    (filter.member === 'All' || t.assignedTo === filter.member) &&
    (search === '' || t.title.toLowerCase().includes(search.toLowerCase()))
  )

  function openAdd() { setForm(EMPTY); setEditId(null); setShowForm(true) }
  function openEdit(t) { setForm({ ...t }); setEditId(t.id); setShowForm(true) }

  function save() {
    if (!form.title.trim()) return toast.error('Title required')
    if (editId) {
      setTasks(ts => ts.map(t => t.id === editId ? { ...form, id: editId } : t))
      toast.success('Task updated')
    } else {
      setTasks(ts => [...ts, { ...form, id: uuid(), createdAt: new Date().toISOString() }])
      toast.success('Task added')
    }
    setShowForm(false)
  }

  function del(id) {
    setTasks(ts => ts.filter(t => t.id !== id))
    toast('Task deleted', { icon: '🗑' })
  }

  function cycleStatus(id) {
    setTasks(ts => ts.map(t => {
      if (t.id !== id) return t
      const idx = STATUSES.indexOf(t.status)
      const next = STATUSES[(idx + 1) % STATUSES.length]
      toast.success(`→ ${next}`)
      return { ...t, status: next }
    }))
  }

  function logAction(taskId) {
    if (!actionText.trim()) return toast.error('Enter action taken')
    const task = tasks.find(t => t.id === taskId)
    setActions(as => [...as, { id: uuid(), taskId, memberId: task?.assignedTo, action: actionText, date: new Date().toISOString().split('T')[0], outcome: 'In Progress' }])
    setTasks(ts => ts.map(t => t.id === taskId ? { ...t, actionTaken: actionText } : t))
    toast.success('Action logged ✓')
    setShowAction(null)
    setActionText('')
  }

  const F = ({ label, k, opts }) => (
    <select value={filter[k]} onChange={e => setFilter(f => ({ ...f, [k]: e.target.value }))}
      style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text2)', padding: '7px 11px', borderRadius: 8, fontSize: 12 }}>
      <option>All</option>
      {opts.map(o => <option key={o.value || o} value={o.value || o}>{o.label || o}</option>)}
    </select>
  )

  return (
    <div style={{ padding: '28px 32px', animation: 'fadeUp 0.4s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <div style={{ fontFamily: 'DM Serif Display, serif', fontSize: 24, color: 'var(--text)' }}>Task Board</div>
          <div style={{ fontSize: 13, color: 'var(--text3)', marginTop: 2 }}>{tasks.length} total · {tasks.filter(t => t.status === 'Done').length} done</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {['board', 'list'].map(v => (
            <button key={v} onClick={() => setView(v)} style={{ padding: '7px 14px', borderRadius: 8, border: '1px solid var(--border)', cursor: 'pointer', fontSize: 12, fontWeight: 600, textTransform: 'capitalize', background: view === v ? 'var(--indigo)' : 'var(--surface)', color: view === v ? '#fff' : 'var(--text2)' }}>{v === 'board' ? '⊞ Board' : '☰ List'}</button>
          ))}
          <button onClick={openAdd} style={{ background: 'linear-gradient(135deg, var(--indigo), var(--purple))', color: '#fff', border: 'none', padding: '8px 18px', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>+ Add Task</button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search tasks…"
          style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)', padding: '7px 12px', borderRadius: 8, fontSize: 12, width: 200 }} />
        <F label="Status" k="status" opts={STATUSES} />
        <F label="Priority" k="priority" opts={PRIORITIES} />
        <F label="Member" k="member" opts={MEMBERS.map(m => ({ value: m.id, label: m.name }))} />
      </div>

      {/* Board */}
      {view === 'board' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {STATUSES.map(status => {
            const col = filtered.filter(t => t.status === status)
            return (
              <div key={status} style={{ background: 'var(--surface)', borderRadius: 12, padding: 14, border: '1px solid var(--border)', minHeight: 220 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: STATUS_COLORS[status] }} />
                  <span style={{ fontWeight: 700, fontSize: 11, color: 'var(--text2)', letterSpacing: '0.08em' }}>{status.toUpperCase()}</span>
                  <span style={{ marginLeft: 'auto', background: 'var(--bg)', color: 'var(--text3)', borderRadius: 10, padding: '1px 7px', fontSize: 11 }}>{col.length}</span>
                </div>
                {col.map(t => <TaskCard key={t.id} task={t} onEdit={openEdit} onDel={del} onCycle={cycleStatus} onAction={() => { setShowAction(t.id); setActionText(t.actionTaken || '') }} />)}
              </div>
            )
          })}
        </div>
      )}

      {/* List */}
      {view === 'list' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtered.map(t => {
            const m = getMember(t.assignedTo)
            const days = getDaysLeft(t.deadline)
            const overdue = isOverdue(t.deadline, t.status)
            return (
              <div key={t.id} style={{ background: 'var(--surface)', borderRadius: 10, padding: '12px 16px', border: `1px solid ${overdue ? 'rgba(240,78,82,0.4)' : 'var(--border)'}`, display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 3, height: 40, borderRadius: 2, background: PRIORITY_COLORS[t.priority], flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: t.status === 'Done' ? 'var(--text3)' : 'var(--text)', textDecoration: t.status === 'Done' ? 'line-through' : 'none' }}>{t.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{t.category} · {m?.name || 'Unassigned'} · Due {t.deadline || 'TBD'}</div>
                  {t.actionTaken && <div style={{ fontSize: 11, color: 'var(--green)', marginTop: 3 }}>✓ {t.actionTaken.slice(0, 60)}…</div>}
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: overdue ? 'var(--red)' : days === 0 ? 'var(--amber)' : 'var(--text3)' }}>{days === null ? '' : days < 0 ? `${Math.abs(days)}d late` : days === 0 ? 'Today' : `${days}d`}</span>
                  <span style={{ background: STATUS_COLORS[t.status] + '22', color: STATUS_COLORS[t.status], borderRadius: 6, padding: '3px 9px', fontSize: 11, fontWeight: 600 }}>{t.status}</span>
                  <button onClick={() => { setShowAction(t.id); setActionText(t.actionTaken || '') }} style={{ background: 'rgba(16,201,122,0.1)', color: 'var(--green)', border: 'none', borderRadius: 6, padding: '4px 9px', cursor: 'pointer', fontSize: 11 }}>✦ Action</button>
                  <button onClick={() => openEdit(t)} style={{ background: 'var(--surface2)', color: 'var(--text2)', border: 'none', borderRadius: 6, padding: '4px 9px', cursor: 'pointer', fontSize: 11 }}>Edit</button>
                  <button onClick={() => del(t.id)} style={{ background: 'rgba(240,78,82,0.1)', color: 'var(--red)', border: 'none', borderRadius: 6, padding: '4px 9px', cursor: 'pointer', fontSize: 11 }}>✕</button>
                </div>
              </div>
            )
          })}
          {filtered.length === 0 && <div style={{ textAlign: 'center', color: 'var(--text3)', padding: 40, fontSize: 14 }}>No tasks found.</div>}
        </div>
      )}

      {/* Task Form Modal */}
      {showForm && (
        <Modal title={editId ? 'Edit Task' : 'New Task'} onClose={() => setShowForm(false)}>
          <FormGrid>
            <FormField label="Task Title" full>
              <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} style={inputStyle} placeholder="Enter task title…" />
            </FormField>
            <FormField label="Category">
              <Select value={form.category} onChange={v => setForm(f => ({ ...f, category: v }))} opts={CATEGORIES} />
            </FormField>
            <FormField label="Priority">
              <Select value={form.priority} onChange={v => setForm(f => ({ ...f, priority: v }))} opts={PRIORITIES} />
            </FormField>
            <FormField label="Status">
              <Select value={form.status} onChange={v => setForm(f => ({ ...f, status: v }))} opts={STATUSES} />
            </FormField>
            <FormField label="Assigned To">
              <Select value={form.assignedTo} onChange={v => setForm(f => ({ ...f, assignedTo: v }))} opts={[{ value: '', label: 'Unassigned' }, ...MEMBERS.map(m => ({ value: m.id, label: m.name }))]} />
            </FormField>
            <FormField label="Deadline">
              <input type="date" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} style={inputStyle} />
            </FormField>
            <FormField label="Notes" full>
              <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} style={{ ...inputStyle, resize: 'vertical' }} />
            </FormField>
            <FormField label="Action Taken" full>
              <textarea value={form.actionTaken} onChange={e => setForm(f => ({ ...f, actionTaken: e.target.value }))} rows={2} style={{ ...inputStyle, resize: 'vertical' }} placeholder="Describe what has been done…" />
            </FormField>
          </FormGrid>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
            <button onClick={() => setShowForm(false)} style={cancelBtn}>Cancel</button>
            <button onClick={save} style={primaryBtn}>Save Task</button>
          </div>
        </Modal>
      )}

      {/* Action Modal */}
      {showAction && (
        <Modal title="Log Action Taken" onClose={() => setShowAction(null)}>
          <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 10 }}>Task: <strong style={{ color: 'var(--text)' }}>{tasks.find(t => t.id === showAction)?.title}</strong></div>
          <label style={{ fontSize: 12, color: 'var(--text3)', display: 'block', marginBottom: 6 }}>Describe what action was taken / responsibility fulfilled:</label>
          <textarea value={actionText} onChange={e => setActionText(e.target.value)} rows={5} style={{ ...inputStyle, width: '100%', resize: 'vertical' }} placeholder="e.g. Conducted meeting with faculty, issued circular, submitted report to Director…" />
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
            <button onClick={() => setShowAction(null)} style={cancelBtn}>Cancel</button>
            <button onClick={() => logAction(showAction)} style={primaryBtn}>Log Action ✦</button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function TaskCard({ task, onEdit, onDel, onCycle, onAction }) {
  const overdue = isOverdue(task.deadline, task.status)
  const days = getDaysLeft(task.deadline)
  const member = getMember(task.assignedTo)
  return (
    <div style={{ background: 'var(--bg)', borderRadius: 10, padding: '11px 13px', marginBottom: 9, border: `1px solid ${overdue ? 'rgba(240,78,82,0.4)' : 'var(--border)'}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
        <span style={{ fontSize: 10, fontWeight: 700, color: PRIORITY_COLORS[task.priority], letterSpacing: '0.06em' }}>{task.priority.toUpperCase()}</span>
        <span style={{ fontSize: 10, color: 'var(--text3)' }}>{task.category}</span>
      </div>
      <div style={{ fontSize: 12, fontWeight: 600, color: task.status === 'Done' ? 'var(--text3)' : 'var(--text)', lineHeight: 1.4, marginBottom: 6, textDecoration: task.status === 'Done' ? 'line-through' : 'none' }}>{task.title}</div>
      {task.actionTaken && <div style={{ fontSize: 10, color: 'var(--green)', marginBottom: 6, borderLeft: '2px solid var(--green)', paddingLeft: 6 }}>✓ {task.actionTaken.slice(0, 50)}…</div>}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        {member && <span style={{ fontSize: 10, color: 'var(--text3)' }}>👤 {member.name}</span>}
        {task.deadline && <span style={{ fontSize: 10, color: overdue ? 'var(--red)' : days === 0 ? 'var(--amber)' : 'var(--text3)' }}>{days < 0 ? `${Math.abs(days)}d late` : days === 0 ? 'Today' : `${days}d`}</span>}
      </div>
      <div style={{ display: 'flex', gap: 5 }}>
        <button onClick={() => onCycle(task.id)} style={{ flex: 1, background: STATUS_COLORS[task.status] + '20', color: STATUS_COLORS[task.status], border: 'none', borderRadius: 5, padding: '4px 0', cursor: 'pointer', fontSize: 10, fontWeight: 700 }}>→ {task.status}</button>
        <button onClick={onAction} style={{ background: 'rgba(16,201,122,0.1)', color: 'var(--green)', border: 'none', borderRadius: 5, padding: '4px 7px', cursor: 'pointer', fontSize: 10 }}>✦</button>
        <button onClick={() => onEdit(task)} style={{ background: 'var(--surface2)', color: 'var(--text3)', border: 'none', borderRadius: 5, padding: '4px 7px', cursor: 'pointer', fontSize: 10 }}>✎</button>
        <button onClick={() => onDel(task.id)} style={{ background: 'rgba(240,78,82,0.1)', color: 'var(--red)', border: 'none', borderRadius: 5, padding: '4px 7px', cursor: 'pointer', fontSize: 10 }}>✕</button>
      </div>
    </div>
  )
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: 'var(--surface)', borderRadius: 16, padding: 28, width: 520, maxWidth: '95vw', border: '1px solid var(--border)', maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div style={{ fontFamily: 'DM Serif Display, serif', fontSize: 18, color: 'var(--text)' }}>{title}</div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text3)', fontSize: 18, cursor: 'pointer' }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

function FormGrid({ children }) {
  return <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>{children}</div>
}

function FormField({ label, children, full }) {
  return (
    <div style={{ gridColumn: full ? '1 / -1' : 'auto' }}>
      <label style={{ fontSize: 11, color: 'var(--text3)', display: 'block', marginBottom: 5, letterSpacing: '0.05em', textTransform: 'uppercase' }}>{label}</label>
      {children}
    </div>
  )
}

function Select({ value, onChange, opts }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)} style={inputStyle}>
      {opts.map(o => typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  )
}

const inputStyle = { width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '9px 12px', color: 'var(--text)', fontSize: 13 }
const primaryBtn = { background: 'linear-gradient(135deg, var(--indigo), var(--purple))', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 20px', cursor: 'pointer', fontWeight: 700, fontSize: 13 }
const cancelBtn = { background: 'var(--surface2)', color: 'var(--text2)', border: '1px solid var(--border)', borderRadius: 8, padding: '9px 16px', cursor: 'pointer', fontSize: 13 }
