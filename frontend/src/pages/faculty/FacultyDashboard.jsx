import { useMemo, useState } from 'react'

import api from '../../api/client'
import InlineAlert from '../../components/InlineAlert'
import Panel from '../../components/Panel'
import StatCard from '../../components/StatCard'
import { useCatalog } from '../../hooks/useCatalog'
import AppShell from '../../layouts/AppShell'

const inputClass = 'w-full rounded-2xl border border-dusk/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-tide'

export default function FacultyDashboard() {
  const { catalog, error: catalogError, refresh } = useCatalog()
  const [alert, setAlert] = useState(null)
  const [attendanceSession, setAttendanceSession] = useState({ assignment_id: '', date: '' })
  const [attendanceMark, setAttendanceMark] = useState({ session_id: '', student_id: '', status: 'present' })
  const [markForm, setMarkForm] = useState({ assignment_id: '', student_id: '', internal1: '', internal2: '', internal3: '', aba: '' })
  const [marksFile, setMarksFile] = useState(null)
  const [attendanceFile, setAttendanceFile] = useState(null)

  const markAssignment = catalog.assignments.find((assignment) => String(assignment.id) === String(markForm.assignment_id))
  const attendanceAssignment = catalog.assignments.find((assignment) => String(assignment.id) === String(attendanceSession.assignment_id))
  const selectedSession = catalog.attendance_sessions.find((session) => String(session.id) === String(attendanceMark.session_id))
  const markStudents = useMemo(
    () => catalog.students.filter((student) => String(student.section_id) === String(markAssignment?.section_id || '')),
    [catalog.students, markAssignment],
  )
  const attendanceStudents = useMemo(
    () => catalog.students.filter((student) => String(student.section_id) === String(selectedSession?.section_id || '')),
    [catalog.students, selectedSession],
  )

  async function handleAttendanceSession(event) {
    event.preventDefault()
    setAlert(null)
    if (!attendanceAssignment || !attendanceSession.date) {
      setAlert({ type: 'error', title: 'Missing attendance data', message: 'Select an assignment and a date before creating a session.' })
      return
    }
    try {
      await api.post('/faculty/attendance/session', {
        subject_id: attendanceAssignment.subject_id,
        section_id: attendanceAssignment.section_id,
        date: attendanceSession.date,
      })
      setAttendanceSession({ assignment_id: '', date: '' })
      setAlert({ type: 'success', title: 'Attendance session ready', message: 'The session was created or reused without creating duplicates.' })
      await refresh()
    } catch (err) {
      setAlert({ type: 'error', title: 'Attendance session failed', message: err.message })
    }
  }

  async function handleAttendanceMark(event) {
    event.preventDefault()
    setAlert(null)
    if (!attendanceMark.session_id || !attendanceMark.student_id) {
      setAlert({ type: 'error', title: 'Missing attendance data', message: 'Choose both a session and a student before saving attendance.' })
      return
    }
    try {
      await api.post('/faculty/attendance/mark', {
        session_id: Number(attendanceMark.session_id),
        items: [{ student_id: Number(attendanceMark.student_id), status: attendanceMark.status }],
      })
      setAlert({ type: 'success', title: 'Attendance saved', message: 'Attendance was updated successfully.' })
      await refresh()
    } catch (err) {
      setAlert({ type: 'error', title: 'Attendance save failed', message: err.message })
    }
  }

  async function handleMarks(event) {
    event.preventDefault()
    setAlert(null)
    if (!markAssignment || !markForm.student_id) {
      setAlert({ type: 'error', title: 'Missing marks data', message: 'Choose an assignment and a student before saving internal marks.' })
      return
    }
    try {
      await api.post('/faculty/marks/internal', {
        student_id: Number(markForm.student_id),
        subject_id: markAssignment.subject_id,
        section_id: markAssignment.section_id,
        internal1: Number(markForm.internal1),
        internal2: Number(markForm.internal2),
        internal3: Number(markForm.internal3),
        aba: Number(markForm.aba),
      })
      setMarkForm({ assignment_id: '', student_id: '', internal1: '', internal2: '', internal3: '', aba: '' })
      setAlert({ type: 'success', title: 'Internal marks saved', message: 'Internal totals and eligibility were recalculated.' })
      await refresh()
    } catch (err) {
      setAlert({ type: 'error', title: 'Marks save failed', message: err.message })
    }
  }

  async function uploadFile(url, file, title) {
    if (!file) {
      setAlert({ type: 'error', title: `${title} failed`, message: 'Choose an .xlsx file before uploading.' })
      return
    }
    try {
      const formData = new FormData()
      formData.append('file', file)
      const { data } = await api.post(url, formData)
      setAlert({
        type: data.failed.length ? 'info' : 'success',
        title,
        message: `${data.success} rows succeeded.${data.failed.length ? ` ${data.failed.length} rows failed.` : ''}`,
        extra: data.failed.length ? (
          <div className="space-y-1">{data.failed.slice(0, 8).map((item) => <div key={item.row}>Row {item.row}: {item.error}</div>)}</div>
        ) : null,
      })
      await refresh()
    } catch (err) {
      setAlert({ type: 'error', title: `${title} failed`, message: err.message })
    }
  }

  return (
    <AppShell
      title="Faculty Dashboard"
      subtitle="Manual entry and Excel upload now use assignment-aware dropdowns, better feedback, and backend-safe validation without changing your core rules."
    >
      <InlineAlert type="error" title="Catalog warning" message={catalogError} />
      <InlineAlert {...alert} />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Assignments" value={catalog.assignments.length} helper="Subject-section ownership" />
        <StatCard title="Students" value={catalog.students.length} helper="Visible through your sections" />
        <StatCard title="Sessions" value={catalog.attendance_sessions.length} helper="Recent attendance sessions" />
        <StatCard title="Bulk uploads" value="Ready" helper="Marks and attendance via Excel" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Create Attendance Session" subtitle="Creates a session for the selected assignment and reuses existing sessions on the same date.">
          <form className="grid gap-4" onSubmit={handleAttendanceSession}>
            <select className={inputClass} value={attendanceSession.assignment_id} onChange={(e) => setAttendanceSession({ ...attendanceSession, assignment_id: e.target.value })}>
              <option value="">Select Assignment</option>
              {catalog.assignments.map((assignment) => <option key={assignment.id} value={assignment.id}>{assignment.subject_name} • Section {assignment.section_name}</option>)}
            </select>
            <input className={inputClass} type="date" value={attendanceSession.date} onChange={(e) => setAttendanceSession({ ...attendanceSession, date: e.target.value })} />
            <button className="rounded-2xl bg-dusk px-4 py-3 font-semibold text-white">Create session</button>
          </form>
        </Panel>

        <Panel title="Mark Attendance" subtitle="Pick a session and student from loaded metadata instead of typing raw IDs.">
          <form className="grid gap-4" onSubmit={handleAttendanceMark}>
            <select className={inputClass} value={attendanceMark.session_id} onChange={(e) => setAttendanceMark({ ...attendanceMark, session_id: e.target.value, student_id: '' })}>
              <option value="">Select Session</option>
              {catalog.attendance_sessions.map((session) => <option key={session.id} value={session.id}>{session.date} • {session.subject_name} • Section {session.section_name}</option>)}
            </select>
            <select className={inputClass} value={attendanceMark.student_id} onChange={(e) => setAttendanceMark({ ...attendanceMark, student_id: e.target.value })}>
              <option value="">Select Student</option>
              {attendanceStudents.map((student) => <option key={student.id} value={student.id}>{student.full_name} ({student.usn})</option>)}
            </select>
            <select className={inputClass} value={attendanceMark.status} onChange={(e) => setAttendanceMark({ ...attendanceMark, status: e.target.value })}>
              <option value="present">Present</option>
              <option value="absent">Absent</option>
            </select>
            <button className="rounded-2xl bg-tide px-4 py-3 font-semibold text-white">Save attendance</button>
          </form>
        </Panel>
      </div>

      <Panel title="Internal Marks Entry" subtitle="Assignment-aware manual entry with strict ownership and deadline enforcement in the backend.">
        <form className="grid gap-4 md:grid-cols-2 xl:grid-cols-4" onSubmit={handleMarks}>
          <select className={inputClass} value={markForm.assignment_id} onChange={(e) => setMarkForm({ ...markForm, assignment_id: e.target.value, student_id: '' })}>
            <option value="">Select Assignment</option>
            {catalog.assignments.map((assignment) => <option key={assignment.id} value={assignment.id}>{assignment.subject_name} • Section {assignment.section_name}</option>)}
          </select>
          <select className={inputClass} value={markForm.student_id} onChange={(e) => setMarkForm({ ...markForm, student_id: e.target.value })}>
            <option value="">Select Student</option>
            {markStudents.map((student) => <option key={student.id} value={student.id}>{student.full_name}</option>)}
          </select>
          <input className={inputClass} placeholder="Internal 1 / 15" value={markForm.internal1} onChange={(e) => setMarkForm({ ...markForm, internal1: e.target.value })} />
          <input className={inputClass} placeholder="Internal 2 / 30" value={markForm.internal2} onChange={(e) => setMarkForm({ ...markForm, internal2: e.target.value })} />
          <input className={inputClass} placeholder="Internal 3 / 30" value={markForm.internal3} onChange={(e) => setMarkForm({ ...markForm, internal3: e.target.value })} />
          <input className={inputClass} placeholder="ABA / 10" value={markForm.aba} onChange={(e) => setMarkForm({ ...markForm, aba: e.target.value })} />
          <button className="rounded-2xl bg-coral px-4 py-3 font-semibold text-white xl:col-span-2">Save internals</button>
        </form>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Bulk Marks Upload" subtitle="Excel columns: student_id, subject_id, internal1, internal2, internal3, aba">
          <div className="space-y-4">
            <input className={inputClass} type="file" accept=".xlsx" onChange={(e) => setMarksFile(e.target.files?.[0] || null)} />
            <button className="rounded-2xl bg-dusk px-4 py-3 font-semibold text-white" onClick={() => uploadFile('/faculty/marks/internal/upload', marksFile, 'Bulk marks upload')}>
              Upload marks
            </button>
          </div>
        </Panel>

        <Panel title="Bulk Attendance Upload" subtitle="Excel columns: student_id, subject_id, date, status. Duplicate sessions are prevented automatically.">
          <div className="space-y-4">
            <input className={inputClass} type="file" accept=".xlsx" onChange={(e) => setAttendanceFile(e.target.files?.[0] || null)} />
            <button className="rounded-2xl bg-tide px-4 py-3 font-semibold text-white" onClick={() => uploadFile('/faculty/attendance/upload', attendanceFile, 'Bulk attendance upload')}>
              Upload attendance
            </button>
          </div>
        </Panel>
      </div>
    </AppShell>
  )
}
