import { useEffect, useState } from 'react'

import api from '../../api/client'
import InlineAlert from '../../components/InlineAlert'
import Panel from '../../components/Panel'
import StatCard from '../../components/StatCard'
import { useCatalog } from '../../hooks/useCatalog'
import AppShell from '../../layouts/AppShell'

const inputClass = 'w-full rounded-2xl border border-dusk/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-tide'
const initialUser = { full_name: '', email: '', password: '', role: 'student', department_id: '', section_id: '', semester: '5', usn: '' }
const initialSee = { student_id: '', subject_id: '', see: '' }

export default function AdminPanel() {
  const [auditLogs, setAuditLogs] = useState([])
  const [userForm, setUserForm] = useState(initialUser)
  const [seeForm, setSeeForm] = useState(initialSee)
  const [alert, setAlert] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [bulkFile, setBulkFile] = useState(null)
  const { catalog, error: catalogError, refresh } = useCatalog()

  async function loadAudit() {
    try {
      const { data } = await api.get('/admin/audit')
      setAuditLogs(data)
    } catch (err) {
      setAlert({ type: 'error', title: 'Audit load failed', message: err.message })
    }
  }

  useEffect(() => {
    loadAudit()
  }, [])

  const filteredSections = catalog.sections.filter((section) => String(section.department_id) === String(userForm.department_id || ''))
  const seeStudent = catalog.students.find((student) => String(student.id) === String(seeForm.student_id))
  const seeSubjects = catalog.subjects.filter((subject) => !seeStudent || String(subject.department_id) === String(seeStudent.department_id))

  async function refreshAll() {
    await Promise.all([refresh(), loadAudit()])
  }

  async function handleUser(event) {
    event.preventDefault()
    setAlert(null)
    try {
      await api.post('/admin/users', {
        ...userForm,
        department_id: userForm.department_id ? Number(userForm.department_id) : null,
        section_id: userForm.section_id ? Number(userForm.section_id) : null,
        semester: userForm.semester ? Number(userForm.semester) : null,
        usn: userForm.usn || null,
      })
      setUserForm(initialUser)
      setAlert({ type: 'success', title: 'User created', message: 'The account was created successfully.' })
      await refreshAll()
    } catch (err) {
      setAlert({ type: 'error', title: 'User creation failed', message: err.message })
    }
  }

  async function handleSee(event) {
    event.preventDefault()
    setAlert(null)
    try {
      await api.post('/admin/marks/see', {
        student_id: Number(seeForm.student_id),
        subject_id: Number(seeForm.subject_id),
        see: Number(seeForm.see),
      })
      setSeeForm(initialSee)
      setAlert({ type: 'success', title: 'SEE marks updated', message: 'SEE marks were saved and final result recalculated.' })
      await loadAudit()
    } catch (err) {
      setAlert({ type: 'error', title: 'SEE save failed', message: err.message })
    }
  }

  async function handleBulkUsers(event) {
    event.preventDefault()
    if (!bulkFile) {
      setAlert({ type: 'error', title: 'No file selected', message: 'Choose an .xlsx file before uploading.' })
      return
    }
    setUploading(true)
    setAlert(null)
    try {
      const formData = new FormData()
      formData.append('file', bulkFile)
      const { data } = await api.post('/admin/users/upload', formData)
      setAlert({
        type: data.failed.length ? 'info' : 'success',
        title: 'Bulk user upload finished',
        message: `${data.success} rows succeeded.${data.failed.length ? ` ${data.failed.length} rows failed.` : ''}`,
        extra: data.failed.length ? (
          <div className="space-y-1">{data.failed.slice(0, 8).map((item) => <div key={item.row}>Row {item.row}: {item.error}</div>)}</div>
        ) : null,
      })
      setBulkFile(null)
      await refreshAll()
    } catch (err) {
      setAlert({ type: 'error', title: 'Bulk user upload failed', message: err.message })
    } finally {
      setUploading(false)
    }
  }

  return (
    <AppShell
      title="Admin Panel"
      subtitle="Create users, handle bulk onboarding, enter SEE marks for eligible students, and review the complete audit trail from one control center."
    >
      <InlineAlert type="error" title="Catalog warning" message={catalogError} />
      <InlineAlert {...alert} />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Departments" value={catalog.departments.length} helper="Active branches in seed data" />
        <StatCard title="Users" value={catalog.faculty.length + catalog.students.length} helper="Faculty and students loaded" />
        <StatCard title="SEE entry" value="Guarded" helper="Blocked below internal eligibility" />
        <StatCard title="Audit trail" value={auditLogs.length} helper="Recorded changes" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Create User" subtitle="Use guided inputs instead of raw IDs to avoid request mismatches.">
          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleUser}>
            <input className={inputClass} placeholder="Full name" value={userForm.full_name} onChange={(e) => setUserForm({ ...userForm, full_name: e.target.value })} />
            <input className={inputClass} placeholder="Email" value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} />
            <input className={inputClass} placeholder="Password" type="password" value={userForm.password} onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} />
            <select className={inputClass} value={userForm.role} onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}>
              <option value="student">Student</option>
              <option value="faculty">Faculty</option>
              <option value="hod">HOD</option>
              <option value="admin">Admin</option>
            </select>
            <select className={inputClass} value={userForm.department_id} onChange={(e) => setUserForm({ ...userForm, department_id: e.target.value, section_id: '' })}>
              <option value="">Select Department / Branch</option>
              {catalog.departments.map((department) => <option key={department.id} value={department.id}>{department.branch} • {department.name}</option>)}
            </select>
            <select className={inputClass} value={userForm.section_id} onChange={(e) => setUserForm({ ...userForm, section_id: e.target.value })} disabled={userForm.role !== 'student'}>
              <option value="">Select Section</option>
              {filteredSections.map((section) => <option key={section.id} value={section.id}>Semester {section.semester} • Section {section.name}</option>)}
            </select>
            <input className={inputClass} placeholder="Semester" value={userForm.semester} onChange={(e) => setUserForm({ ...userForm, semester: e.target.value })} disabled={userForm.role !== 'student'} />
            <input className={inputClass} placeholder="USN" value={userForm.usn} onChange={(e) => setUserForm({ ...userForm, usn: e.target.value })} disabled={userForm.role !== 'student'} />
            <button className="rounded-2xl bg-dusk px-4 py-3 font-semibold text-white md:col-span-2">Create user</button>
          </form>
        </Panel>

        <Panel title="Bulk User Upload" subtitle="Excel columns: full_name, email, password, role, department_id">
          <form className="space-y-4" onSubmit={handleBulkUsers}>
            <input className={inputClass} type="file" accept=".xlsx" onChange={(e) => setBulkFile(e.target.files?.[0] || null)} />
            <p className="text-sm text-dusk/70">Use this for bulk onboarding. Duplicate emails or invalid roles are reported row by row.</p>
            <button disabled={uploading} className="rounded-2xl bg-coral px-4 py-3 font-semibold text-white disabled:opacity-70">
              {uploading ? 'Uploading...' : 'Upload users'}
            </button>
          </form>
        </Panel>
      </div>

      <Panel title="Enter SEE Marks" subtitle="Student eligibility is enforced by the backend before SEE can be saved.">
        <form className="grid gap-4 md:grid-cols-3" onSubmit={handleSee}>
          <select className={inputClass} value={seeForm.student_id} onChange={(e) => setSeeForm({ ...seeForm, student_id: e.target.value, subject_id: '' })}>
            <option value="">Select Student</option>
            {catalog.students.map((student) => <option key={student.id} value={student.id}>{student.full_name} ({student.usn})</option>)}
          </select>
          <select className={inputClass} value={seeForm.subject_id} onChange={(e) => setSeeForm({ ...seeForm, subject_id: e.target.value })}>
            <option value="">Select Subject</option>
            {seeSubjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.code} • {subject.name}</option>)}
          </select>
          <input className={inputClass} placeholder="SEE / 100" value={seeForm.see} onChange={(e) => setSeeForm({ ...seeForm, see: e.target.value })} />
          <button className="rounded-2xl bg-tide px-4 py-3 font-semibold text-white md:col-span-3">Save SEE marks</button>
        </form>
      </Panel>

      <Panel title="Audit Log" subtitle="Every important mutation is recorded with old and new values.">
        <div className="space-y-3">
          {auditLogs.slice(0, 18).map((log) => (
            <div key={log.id} className="rounded-3xl border border-dusk/10 bg-sand p-4">
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-semibold text-ink">{log.action} • {log.entity}</p>
                  <p className="text-sm text-dusk/65">User #{log.user_id}</p>
                </div>
                <p className="text-sm text-dusk/65">{new Date(log.timestamp).toLocaleString()}</p>
              </div>
              <p className="mt-3 text-xs text-dusk/70">Old: {log.old_value || 'n/a'}</p>
              <p className="mt-1 text-xs text-dusk/70">New: {log.new_value || 'n/a'}</p>
            </div>
          ))}
        </div>
      </Panel>
    </AppShell>
  )
}
