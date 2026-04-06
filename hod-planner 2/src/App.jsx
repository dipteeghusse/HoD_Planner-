import { useState, useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import Dashboard from './components/Dashboard.jsx'
import TaskBoard from './components/TaskBoard.jsx'
import Routines from './components/Routines.jsx'
import ActionLog from './components/ActionLog.jsx'
import Reminders from './components/Reminders.jsx'
import AIAssistant from './components/AIAssistant.jsx'
import Members from './components/Members.jsx'
import { SAMPLE_TASKS, SAMPLE_ROUTINES, SAMPLE_ACTIONS } from './data.js'

const NAV = [
  { id: 'dashboard', icon: '⊹', label: 'Dashboard' },
  { id: 'tasks', icon: '◈', label: 'Task Board' },
  { id: 'routines', icon: '↻', label: 'Routines' },
  { id: 'actions', icon: '✦', label: 'Action Log' },
  { id: 'reminders', icon: '◉', label: 'Reminders' },
  { id: 'members', icon: '◎', label: 'Members' },
  { id: 'ai', icon: '✧', label: 'AI Assistant' },
]

function useLocalStorage(key, initial) {
  const [val, setVal] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : initial }
    catch { return initial }
  })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(val)) } catch {} }, [key, val])
  return [val, setVal]
}

export default function App() {
  const [page, setPage] = useState('dashboard')
  const [tasks, setTasks] = useLocalStorage('hod_tasks', SAMPLE_TASKS)
  const [routines, setRoutines] = useLocalStorage('hod_routines', SAMPLE_ROUTINES)
  const [actions, setActions] = useLocalStorage('hod_actions', SAMPLE_ACTIONS)
  const [reminders, setReminders] = useLocalStorage('hod_reminders', [])
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const props = { tasks, setTasks, routines, setRoutines, actions, setActions, reminders, setReminders, setPage }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      <Toaster position="top-right" toastOptions={{ style: { background: '#1a2235', color: '#e8edf5', border: '1px solid #1e2d45' } }} />

      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? 220 : 60, flexShrink: 0, background: 'var(--surface)', borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column', transition: 'width 0.25s ease', overflow: 'hidden', position: 'sticky', top: 0, height: '100vh'
      }}>
        {/* Logo */}
        <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg, var(--indigo), var(--purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>📋</div>
          {sidebarOpen && (
            <div>
              <div style={{ fontFamily: 'DM Serif Display, serif', fontSize: 14, color: 'var(--text)', lineHeight: 1.2 }}>HoD Planner</div>
              <div style={{ fontSize: 10, color: 'var(--text3)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Command Centre</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {NAV.map(n => (
            <button key={n.id} onClick={() => setPage(n.id)} style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '9px 10px', borderRadius: 8, border: 'none', cursor: 'pointer',
              background: page === n.id ? 'linear-gradient(135deg, rgba(91,110,245,0.2), rgba(168,85,247,0.1))' : 'transparent',
              color: page === n.id ? 'var(--indigo2)' : 'var(--text2)',
              borderLeft: page === n.id ? '2px solid var(--indigo)' : '2px solid transparent',
              transition: 'all 0.15s', textAlign: 'left', width: '100%', whiteSpace: 'nowrap', overflow: 'hidden'
            }}>
              <span style={{ fontSize: 16, flexShrink: 0, width: 20, textAlign: 'center' }}>{n.icon}</span>
              {sidebarOpen && <span style={{ fontSize: 13, fontWeight: page === n.id ? 600 : 400 }}>{n.label}</span>}
            </button>
          ))}
        </nav>

        {/* Toggle */}
        <button onClick={() => setSidebarOpen(o => !o)} style={{
          margin: '12px 8px', padding: 8, borderRadius: 8, border: '1px solid var(--border)', background: 'transparent',
          color: 'var(--text3)', cursor: 'pointer', fontSize: 12
        }}>{sidebarOpen ? '← Collapse' : '→'}</button>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
        {page === 'dashboard' && <Dashboard {...props} />}
        {page === 'tasks' && <TaskBoard {...props} />}
        {page === 'routines' && <Routines {...props} />}
        {page === 'actions' && <ActionLog {...props} />}
        {page === 'reminders' && <Reminders {...props} />}
        {page === 'members' && <Members {...props} />}
        {page === 'ai' && <AIAssistant {...props} />}
      </main>
    </div>
  )
}
