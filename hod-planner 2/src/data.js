export const PRIORITIES = ['Critical', 'High', 'Medium', 'Low']
export const STATUSES = ['Planned', 'In Progress', 'Review', 'Done']
export const CATEGORIES = ['Academic', 'Administrative', 'Faculty', 'Student Affairs', 'Research', 'Events', 'Finance', 'Infrastructure']
export const FREQUENCY = ['Daily', 'Weekly', 'Monthly', 'Quarterly']

export const STATUS_COLORS = {
  Planned: '#5b6ef5',
  'In Progress': '#f5a623',
  Review: '#3a9cf5',
  Done: '#10c97a',
}
export const PRIORITY_COLORS = {
  Critical: '#f04e52',
  High: '#f5a623',
  Medium: '#3a9cf5',
  Low: '#4a5a7a',
}

export const MEMBERS = [
  { id: 'm1', name: 'Dr. Sharma', role: 'Deputy HoD', avatar: 'DS' },
  { id: 'm2', name: 'Dr. Mehta', role: 'Research Coordinator', avatar: 'DM' },
  { id: 'm3', name: 'Prof. Joshi', role: 'Academic Coordinator', avatar: 'PJ' },
  { id: 'm4', name: 'Ms. Patil', role: 'Admin Officer', avatar: 'MP' },
  { id: 'm5', name: 'Mr. Kulkarni', role: 'Lab In-charge', avatar: 'MK' },
]

export const SAMPLE_TASKS = [
  { id: 't1', title: 'Prepare semester timetable', category: 'Academic', priority: 'Critical', status: 'In Progress', deadline: '2026-04-10', assignedTo: 'm3', notes: 'Coordinate with all faculty for availability', type: 'task', createdAt: new Date().toISOString() },
  { id: 't2', title: 'Faculty appraisal forms collection', category: 'Administrative', priority: 'High', status: 'Planned', deadline: '2026-04-15', assignedTo: 'm4', notes: 'Send reminders every 3 days', type: 'task', createdAt: new Date().toISOString() },
  { id: 't3', title: 'Research grant report submission', category: 'Research', priority: 'High', status: 'Review', deadline: '2026-04-08', assignedTo: 'm2', notes: 'Final review pending from HoD', type: 'task', createdAt: new Date().toISOString() },
  { id: 't4', title: 'Student grievance committee meeting', category: 'Student Affairs', priority: 'Medium', status: 'Done', deadline: '2026-04-03', assignedTo: 'm1', notes: 'Resolved 3 pending cases', type: 'task', actionTaken: 'Met with students, resolved issues, documented resolutions', createdAt: new Date().toISOString() },
]

export const SAMPLE_ROUTINES = [
  { id: 'r1', title: 'Morning attendance check', frequency: 'Daily', assignedTo: 'm4', category: 'Administrative', lastDone: null, nextDue: new Date().toISOString().split('T')[0], notes: 'Check all faculty and staff attendance by 9:30 AM' },
  { id: 'r2', title: 'Weekly progress review meeting', frequency: 'Weekly', assignedTo: 'm1', category: 'Academic', lastDone: null, nextDue: new Date().toISOString().split('T')[0], notes: 'Every Monday 10 AM in conference room' },
  { id: 'r3', title: 'Lab safety inspection', frequency: 'Monthly', assignedTo: 'm5', category: 'Infrastructure', lastDone: null, nextDue: new Date().toISOString().split('T')[0], notes: 'Check all labs, fire extinguishers, first-aid kits' },
  { id: 'r4', title: 'Research publication review', frequency: 'Monthly', assignedTo: 'm2', category: 'Research', lastDone: null, nextDue: new Date().toISOString().split('T')[0], notes: 'Review pending paper submissions and ongoing research' },
]

export const SAMPLE_ACTIONS = [
  { id: 'a1', taskId: 't4', memberId: 'm1', action: 'Conducted grievance meeting, resolved 3 student complaints regarding lab access. Issued memo to lab in-charge.', date: '2026-04-03', outcome: 'Resolved' },
]

export function getMember(id) {
  return MEMBERS.find(m => m.id === id)
}

export function isOverdue(deadline, status) {
  if (!deadline || status === 'Done') return false
  return new Date(deadline) < new Date()
}

export function getDaysLeft(deadline) {
  if (!deadline) return null
  const diff = new Date(deadline) - new Date()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}
