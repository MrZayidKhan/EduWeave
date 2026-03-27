import { useMemo, useState } from 'react'

import api from '../../api/client'
import InlineAlert from '../../components/InlineAlert'
import Panel from '../../components/Panel'
import StatCard from '../../components/StatCard'
import { useCatalog } from '../../hooks/useCatalog'
import AppShell from '../../layouts/AppShell'

const inputClass = 'w-full rounded-2xl border border-dusk/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-tide'

export default function FacultyAttendancePage() {
  const { catalog, refresh } = useCatalog()
  const [assignmentId, setAssignmentId] = useState('')
  const [date, setDate] = useState('')
  const [sessionId, setSessionId] = useState('')
  const [alert, setAlert] = useState(null)
  const [statuses, setStatuses] = useState({})
  const assignment = catalog.assignments.find((item) => String(item.id) === String(assignmentId))
  const session = catalog.attendance_sessions.find((item) => String(item.id) === String(sessionId))
  const students = useMemo(() => catalog.students.filter((student) => String(student.section_id) === String((session?.section_id || assignment?.section_id || ''))), [catalog.students, session, assignment])

  async function createSession(event) {
    event.preventDefault()
    if (!assignment || !date) {
      setAlert({ type: 'error', title: 'Missing attendance data', message: 'Select your assignment and session date first.' })
      return
    }
    try {
      const { data } = await api.post('/faculty/attendance/session', { subject_id: assignment.subject_id, section_id: assignment.section_id, date })
      setSessionId(String(data.session_id))
      setAlert({ type: 'success', title: 'Session ready', message: 'Session created. Now load students and mark attendance.' })
      await refresh()
    } catch (err) {
      setAlert({ type: 'error', title: 'Session creation failed', message: err.message })
    }
  }

  async function saveAttendance() {
    if (!sessionId) return
    try {
      await api.post('/faculty/attendance/mark', { session_id: Number(sessionId), items: students.map((student) => ({ student_id: student.id, status: statuses[student.id] || 'present' })) })
      setAlert({ type: 'success', title: 'Attendance saved', message: 'Session attendance was saved successfully.' })
      await refresh()
    } catch (err) {
      setAlert({ type: 'error', title: 'Attendance save failed', message: err.message })
    }
  }

  async function finalizeSession() {
    try {
      await api.post('/faculty/attendance/finalize', { session_id: Number(sessionId) })
      setAlert({ type: 'success', title: 'Session finalized', message: 'This attendance session is now locked from edits.' })
      await refresh()
    } catch (err) {
      setAlert({ type: 'error', title: 'Finalize failed', message: err.message })
    }
  }

  return (
    <AppShell title="Faculty Attendance" subtitle="Create a session, load the assigned class, mark attendance, and finalize the session when complete.">
      <InlineAlert {...alert} />
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Assignments" value={catalog.assignments.length} helper="Your available class mappings" />
        <StatCard title="Sessions" value={catalog.attendance_sessions.length} helper="Recent sessions" />
        <StatCard title="Students" value={students.length} helper="Loaded from assigned class" />
      </div>
      <Panel title="Step 1: Create Session" subtitle="Choose your assignment and the class date.">
        <form className="grid gap-4 md:grid-cols-3" onSubmit={createSession}>
          <select className={inputClass} value={assignmentId} onChange={(e) => setAssignmentId(e.target.value)}><option value="">Select Assignment</option>{catalog.assignments.map((item) => <option key={item.id} value={item.id}>{item.subject_name} - Section {item.section_name}</option>)}</select>
          <input className={inputClass} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <button className="rounded-2xl bg-dusk px-4 py-3 font-semibold text-white">Create Session</button>
        </form>
      </Panel>
      <Panel title="Step 2 and 3: Load Students and Mark Attendance" subtitle="Choose a session and mark each student present or absent.">
        <div className="space-y-4">
          <select className={inputClass} value={sessionId} onChange={(e) => setSessionId(e.target.value)}><option value="">Select Session</option>{catalog.attendance_sessions.map((item) => <option key={item.id} value={item.id}>{item.date} - {item.subject_name} - Section {item.section_name}{item.is_finalized ? ' - Finalized' : ''}</option>)}</select>
          <div className="space-y-3">{students.map((student) => <div key={student.id} className="flex items-center justify-between rounded-2xl border border-dusk/10 bg-sand px-4 py-3"><span className="font-medium text-ink">{student.full_name}</span><select className="rounded-xl border border-dusk/10 bg-white px-3 py-2" value={statuses[student.id] || 'present'} onChange={(e) => setStatuses({ ...statuses, [student.id]: e.target.value })} disabled={session?.is_finalized}><option value="present">Present</option><option value="absent">Absent</option></select></div>)}</div>
          <div className="flex flex-wrap gap-3"><button className="rounded-2xl bg-tide px-4 py-3 font-semibold text-white" onClick={saveAttendance} disabled={session?.is_finalized}>Save Attendance</button><button className="rounded-2xl bg-coral px-4 py-3 font-semibold text-white" onClick={finalizeSession} disabled={!sessionId || session?.is_finalized}>Finalize Session</button></div>
        </div>
      </Panel>
    </AppShell>
  )
}
