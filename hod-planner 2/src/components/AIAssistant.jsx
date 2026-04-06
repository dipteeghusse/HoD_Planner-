import { useState, useRef, useEffect } from 'react'
import { MEMBERS, getMember } from '../data.js'

const SUGGESTIONS = [
  'Summarize today\'s department status',
  'Which tasks are most overdue?',
  'Draft a reminder for pending appraisals',
  'Who has the highest workload?',
  'Create a weekly routine for lab management',
  'Suggest how to prioritize this week',
]

export default function AIAssistant({ tasks, routines, reminders, actions }) {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: '**Welcome, HoD!** I\'m your AI department assistant.\n\nI have full context of your:\n• ' + tasks.length + ' tasks (' + tasks.filter(t => t.status === 'Done').length + ' completed)\n• ' + routines.length + ' routine responsibilities\n• ' + actions.length + ' logged actions\n• ' + reminders.length + ' reminders sent\n\nHow can I help you today?'
  }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('anthropic_key') || '')
  const [showKeyInput, setShowKeyInput] = useState(false)
  const endRef = useRef(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  function saveKey() {
    localStorage.setItem('anthropic_key', apiKey)
    setShowKeyInput(false)
  }

  async function send() {
    if (!input.trim() || loading) return
    if (!apiKey) { setShowKeyInput(true); return }

    const userMsg = input.trim()
    setInput('')
    const history = [...messages, { role: 'user', content: userMsg }]
    setMessages(history)
    setLoading(true)

    const taskSummary = tasks.map(t => {
      const m = getMember(t.assignedTo)
      return `[${t.status}] "${t.title}" — ${t.priority} priority, due ${t.deadline || 'TBD'}, assigned to ${m?.name || 'Unassigned'}${t.actionTaken ? ', Action taken: ' + t.actionTaken : ''}`
    }).join('\n')

    const routineSummary = routines.map(r => {
      const m = getMember(r.assignedTo)
      return `${r.frequency} routine: "${r.title}" — assigned to ${m?.name || 'Unassigned'}, next due ${r.nextDue}`
    }).join('\n')

    const actionSummary = actions.slice(-10).map(a => {
      const m = getMember(a.memberId)
      return `${a.date}: ${m?.name} — ${a.action}`
    }).join('\n')

    const systemPrompt = `You are an intelligent executive assistant for the Head of Department (HoD) at an Indian academic institution. You help manage tasks, plan workloads, write professional communications, analyze department performance, and provide strategic advice.

Be concise, professional, and action-oriented. Use bullet points when listing items. Format important info in bold using **text**.

CURRENT DEPARTMENT DATA:
=== TASKS (${tasks.length} total) ===
${taskSummary || 'No tasks yet.'}

=== ROUTINE RESPONSIBILITIES (${routines.length}) ===
${routineSummary || 'No routines yet.'}

=== RECENT ACTIONS LOGGED ===
${actionSummary || 'No actions logged yet.'}

=== REMINDERS SENT: ${reminders.length} ===

Today's date: ${new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`

    try {
      const resp = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: systemPrompt,
          messages: history.map(m => ({ role: m.role, content: m.content }))
        })
      })
      const data = await resp.json()
      if (data.error) throw new Error(data.error.message)
      const reply = data.content?.map(b => b.text || '').join('') || 'No response.'
      setMessages(h => [...h, { role: 'assistant', content: reply }])
    } catch (err) {
      setMessages(h => [...h, { role: 'assistant', content: `⚠️ Error: ${err.message}. Please check your API key.` }])
    }
    setLoading(false)
  }

  function formatMsg(text) {
    return text.split('\n').map((line, i) => {
      const bold = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      return <div key={i} style={{ marginBottom: line === '' ? 6 : 2 }} dangerouslySetInnerHTML={{ __html: bold }} />
    })
  }

  return (
    <div style={{ padding: '28px 32px', animation: 'fadeUp 0.4s ease', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 64px)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <div style={{ fontFamily: 'DM Serif Display, serif', fontSize: 24, color: 'var(--text)' }}>✧ AI Assistant</div>
          <div style={{ fontSize: 13, color: 'var(--text3)', marginTop: 2 }}>Powered by Claude — knows your full department context</div>
        </div>
        <button onClick={() => setShowKeyInput(s => !s)} style={{ background: apiKey ? 'rgba(16,201,122,0.1)' : 'rgba(240,78,82,0.1)', color: apiKey ? 'var(--green)' : 'var(--red)', border: `1px solid ${apiKey ? 'rgba(16,201,122,0.3)' : 'rgba(240,78,82,0.3)'}`, borderRadius: 8, padding: '7px 14px', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
          {apiKey ? '✓ API Key Set' : '⚠ Set API Key'}
        </button>
      </div>

      {showKeyInput && (
        <div style={{ background: 'var(--surface)', borderRadius: 12, padding: 16, border: '1px solid var(--border)', marginBottom: 16 }}>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 8 }}>Enter your Anthropic API key (get one at console.anthropic.com). Stored only in your browser.</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input type="password" value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="sk-ant-…" style={{ flex: 1, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 12px', color: 'var(--text)', fontSize: 13 }} />
            <button onClick={saveKey} style={{ background: 'var(--indigo)', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>Save</button>
          </div>
        </div>
      )}

      {/* Quick suggestions */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {SUGGESTIONS.slice(0, 4).map(s => (
          <button key={s} onClick={() => setInput(s)} style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text2)', borderRadius: 20, padding: '5px 12px', cursor: 'pointer', fontSize: 11 }}>{s}</button>
        ))}
      </div>

      {/* Chat area */}
      <div style={{ flex: 1, overflowY: 'auto', background: 'var(--surface)', borderRadius: 14, border: '1px solid var(--border)', padding: 20, display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 14 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
            {m.role === 'assistant' && (
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, var(--indigo), var(--purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, marginRight: 10, flexShrink: 0, marginTop: 4 }}>✧</div>
            )}
            <div style={{
              maxWidth: '75%', padding: '12px 16px', borderRadius: m.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
              background: m.role === 'user' ? 'linear-gradient(135deg, var(--indigo), var(--purple))' : 'var(--bg)',
              border: m.role === 'assistant' ? '1px solid var(--border)' : 'none',
              fontSize: 13, lineHeight: 1.7, color: 'var(--text)'
            }}>
              {formatMsg(m.content)}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, var(--indigo), var(--purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>✧</div>
            <div style={{ display: 'flex', gap: 5, padding: '12px 16px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '16px 16px 16px 4px' }}>
              {[0, 1, 2].map(i => <div key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--indigo)', animation: `bounce 1s ${i * 0.2}s infinite` }} />)}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <div style={{ display: 'flex', gap: 10 }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder={apiKey ? 'Ask me anything about your department…' : 'Set your API key to start chatting'}
          style={{ flex: 1, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 16px', color: 'var(--text)', fontSize: 14 }} />
        <button onClick={send} disabled={loading} style={{ background: 'linear-gradient(135deg, var(--indigo), var(--purple))', color: '#fff', border: 'none', borderRadius: 10, padding: '12px 22px', cursor: 'pointer', fontWeight: 700, fontSize: 14, opacity: loading ? 0.5 : 1 }}>Send ✧</button>
      </div>
    </div>
  )
}
