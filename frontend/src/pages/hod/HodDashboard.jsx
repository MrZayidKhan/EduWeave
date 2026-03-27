import { useEffect, useMemo, useState } from 'react'

import api from '../../api/client'
import InlineAlert from '../../components/InlineAlert'
import Panel from '../../components/Panel'
import StatCard from '../../components/StatCard'
import { useCatalog } from '../../hooks/useCatalog'
import { useAuth } from '../../hooks/useAuth'
import AppShell from '../../layouts/AppShell'

const inputClass = 'w-full rounded-2xl border border-dusk/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-tide'

export default function HodDashboard() {
  const { user } = useAuth()
  const { catalog, error: catalogError, refresh } = useCatalog()
  const [reports, setReports] = useState([])
  const [assignForm, setAssignForm] = useState({ faculty_id: '', subject_id: '', section_id: '' })
  const [deadlineForm, setDeadlineForm] = useState({ department_id: '', semester: '5', attendance_deadline: '', internal_marks_deadline: '' })
  const [alert, setAlert] = useState(null)

  useEffect(() => {
    if (user?.department_id) {
      setDeadlineForm((current) => ({ ...current, department_id: String(user.department_id) }))
    }
  }, [user])

  async function loadReports() {
    try {
      const { data } = await api.get('/hod/reports')
      setReports(data)
    } catch (err) {
      setAlert({ type: 'error', title: 'Report load failed', message: err.message })
    }
  }

  useEffect(() => {
    loadReports()
  }, [])

  const departmentSubjects = useMemo(
    () => catalog.subjects.filter((subject) => String(subject.department_id) === String(user?.department_id || '')),
    [catalog.subjects, user],
  )
  const departmentSections = useMemo(
    () => catalog.sections.filter((section) => String(section.department_id) === String(user?.department_id || '')),
    [catalog.sections, user],
  )
  const departmentFaculty = useMemo(
    () => catalog.faculty.filter((faculty) => String(faculty.department_id) === String(user?.department_id || '')),
    [catalog.faculty, user],
  )

  async function handleAssign(event) {
    event.preventDefault()
    setAlert(null)
    if (!assignForm.faculty_id || !assignForm.subject_id || !assignForm.section_id) {
      setAlert({ type: 'error', title: 'Missing assignment data', message: 'Choose faculty, subject, and section before saving the assignment.' })
      return
    }
    try {
      await api.post('/hod/assign', {
        faculty_id: Number(assignForm.faculty_id),
        subject_id: Number(assignForm.subject_id),
        section_id: Number(assignForm.section_id),
      })
      setAlert({ type: 'success', title: 'Faculty assigned', message: 'The subject-section assignment was saved successfully.' })
      setAssignForm({ faculty_id: '', subject_id: '', section_id: '' })
      await Promise.all([refresh(), loadReports()])
    } catch (err) {
      setAlert({ type: 'error', title: 'Assignment failed', message: err.message })
    }
  }

  async function handleDeadline(event) {
    event.preventDefault()
    setAlert(null)
    if (!deadlineForm.attendance_deadline || !deadlineForm.internal_marks_deadline) {
      setAlert({ type: 'error', title: 'Missing deadline data', message: 'Provide both attendance and internal marks deadlines.' })
      return
    }
    try {
      await api.post('/hod/deadlines', {
        department_id: Number(deadlineForm.department_id),
        semester: Number(deadlineForm.semester),
        attendance_deadline: deadlineForm.attendance_deadline,
        internal_marks_deadline: deadlineForm.internal_marks_deadline,
      })
      setAlert({ type: 'success', title: 'Deadlines updated', message: 'Attendance and internal marks deadlines were saved.' })
    } catch (err) {
      setAlert({ type: 'error', title: 'Deadline save failed', message: err.message })
    }
  }

  return (
    <AppShell
      title="HOD Dashboard"
      subtitle="Assign faculty cleanly, lock deadlines safely, and monitor department performance with the backend enforcing ownership and cutoffs."
    >
      <InlineAlert type="error" title="Catalog warning" message={catalogError} />
      <InlineAlert {...alert} />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Branch" value={catalog.departments.find((department) => department.id === user?.department_id)?.branch || 'N/A'} helper="Current HOD department" />
        <StatCard title="Faculty" value={departmentFaculty.length} helper="Available for assignment" />
        <StatCard title="Sections" value={departmentSections.length} helper="Department sections" />
        <StatCard title="Subjects" value={departmentSubjects.length} helper="Department subjects" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Faculty Assignment" subtitle="This uses dropdown-backed metadata to avoid request schema mismatches and network confusion.">
          <form className="grid gap-4" onSubmit={handleAssign}>
            <select className={inputClass} value={assignForm.faculty_id} onChange={(e) => setAssignForm({ ...assignForm, faculty_id: e.target.value })}>
              <option value="">Select Faculty</option>
              {departmentFaculty.map((faculty) => <option key={faculty.id} value={faculty.id}>{faculty.full_name}</option>)}
            </select>
            <select className={inputClass} value={assignForm.subject_id} onChange={(e) => setAssignForm({ ...assignForm, subject_id: e.target.value })}>
              <option value="">Select Subject</option>
              {departmentSubjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.code} • {subject.name}</option>)}
            </select>
            <select className={inputClass} value={assignForm.section_id} onChange={(e) => setAssignForm({ ...assignForm, section_id: e.target.value })}>
              <option value="">Select Section</option>
              {departmentSections.map((section) => <option key={section.id} value={section.id}>Semester {section.semester} • Section {section.name}</option>)}
            </select>
            <button className="rounded-2xl bg-dusk px-4 py-3 font-semibold text-white">Assign faculty</button>
          </form>
        </Panel>

        <Panel title="Set Deadlines" subtitle="Faculty write access is blocked after these timestamps at the API layer.">
          <form className="grid gap-4" onSubmit={handleDeadline}>
            <input className={inputClass} value={catalog.departments.find((department) => department.id === user?.department_id)?.name || ''} disabled />
            <input className={inputClass} value={deadlineForm.semester} onChange={(e) => setDeadlineForm({ ...deadlineForm, semester: e.target.value })} placeholder="Semester" />
            <input className={inputClass} type="datetime-local" value={deadlineForm.attendance_deadline} onChange={(e) => setDeadlineForm({ ...deadlineForm, attendance_deadline: e.target.value })} />
            <input className={inputClass} type="datetime-local" value={deadlineForm.internal_marks_deadline} onChange={(e) => setDeadlineForm({ ...deadlineForm, internal_marks_deadline: e.target.value })} />
            <button className="rounded-2xl bg-tide px-4 py-3 font-semibold text-white">Save deadlines</button>
          </form>
        </Panel>
      </div>

      <Panel title="Department Reports" subtitle="Eligibility, pass count, and average attendance at a glance.">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-dusk/10 text-dusk/65">
                <th className="px-3 py-3">Subject</th>
                <th className="px-3 py-3">Section</th>
                <th className="px-3 py-3">Students</th>
                <th className="px-3 py-3">Eligible</th>
                <th className="px-3 py-3">Passed</th>
                <th className="px-3 py-3">Attendance</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((item, index) => (
                <tr key={`${item.subject_code}-${index}`} className="border-b border-dusk/10 last:border-b-0 hover:bg-sand/80">
                  <td className="px-3 py-4">
                    <p className="font-semibold text-ink">{item.subject_name}</p>
                    <p className="text-dusk/60">{item.subject_code}</p>
                  </td>
                  <td className="px-3 py-4 text-ink">{item.section_name}</td>
                  <td className="px-3 py-4 text-ink">{item.total_students}</td>
                  <td className="px-3 py-4 text-ink">{item.eligible_students}</td>
                  <td className="px-3 py-4 text-ink">{item.passed_students}</td>
                  <td className="px-3 py-4 text-ink">{item.attendance_percentage_average}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </AppShell>
  )
}
