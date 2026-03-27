import { useEffect, useMemo, useState } from 'react'

import api from '../../api/client'
import InlineAlert from '../../components/InlineAlert'
import Panel from '../../components/Panel'
import StatCard from '../../components/StatCard'
import { useCatalog } from '../../hooks/useCatalog'
import AppShell from '../../layouts/AppShell'

const inputClass = 'w-full rounded-2xl border border-dusk/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-tide'
const emptyForm = { full_name: '', email: '', password: '', department_id: '', section_id: '', semester: '5', usn: '' }

const roleMeta = {
  hod: { title: 'HOD', endpoint: '/admin/users/hod', headers: ['full_name', 'email', 'password', 'department_id'] },
  faculty: { title: 'Faculty', endpoint: '/admin/users/faculty', headers: ['full_name', 'email', 'password', 'department_id'] },
  student: { title: 'Student', endpoint: '/admin/users/student', headers: ['full_name', 'email', 'password', 'department_id', 'section_id', 'semester', 'usn'] },
}

export default function AdminUsersPage() {
  const { catalog, error: catalogError, refresh } = useCatalog()
  const [selectedRole, setSelectedRole] = useState('hod')
  const [form, setForm] = useState(emptyForm)
  const [seeForm, setSeeForm] = useState({ student_id: '', subject_id: '', see: '' })
  const [uploadFile, setUploadFile] = useState(null)
  const [seeUploadFile, setSeeUploadFile] = useState(null)
  const [auditLogs, setAuditLogs] = useState([])
  const [alert, setAlert] = useState(null)

  const filteredSections = catalog.sections.filter((section) => String(section.department_id) === String(form.department_id || ''))
  const seeStudent = catalog.students.find((student) => String(student.id) === String(seeForm.student_id))
  const seeSubjects = catalog.subjects.filter((subject) => !seeStudent || String(subject.department_id) === String(seeStudent.department_id))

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

  async function refreshAll() {
    await Promise.all([refresh(), loadAudit()])
  }

  async function submitUser(event) {
    event.preventDefault()
    setAlert(null)
    try {
      await api.post(roleMeta[selectedRole].endpoint, {
        ...form,
        department_id: form.department_id ? Number(form.department_id) : null,
        section_id: selectedRole === 'student' && form.section_id ? Number(form.section_id) : null,
        semester: selectedRole === 'student' ? Number(form.semester) : null,
        usn: selectedRole === 'student' ? form.usn || null : null,
      })
      setForm(emptyForm)
      setAlert({ type: 'success', title: `${roleMeta[selectedRole].title} created`, message: 'The user account was created successfully.' })
      await refreshAll()
    } catch (err) {
      setAlert({ type: 'error', title: 'User creation failed', message: err.message })
    }
  }

  async function submitBulkRoleUpload() {
    if (!uploadFile) {
      setAlert({ type: 'error', title: 'No file selected', message: 'Choose an Excel file before uploading.' })
      return
    }
    try {
      const fd = new FormData()
      fd.append('file', uploadFile)
      const { data } = await api.post(`/admin/users/${selectedRole}/upload`, fd)
      setAlert({ type: data.failed.length ? 'info' : 'success', title: 'Bulk upload completed', message: `${data.success} rows succeeded.${data.failed.length ? ` ${data.failed.length} rows failed.` : ''}`, extra: data.failed.length ? <div className="space-y-1">{data.failed.slice(0, 8).map((item) => <div key={item.row}>Row {item.row}: {item.error}</div>)}</div> : null })
      setUploadFile(null)
      await refreshAll()
    } catch (err) {
      setAlert({ type: 'error', title: 'Bulk upload failed', message: err.message })
    }
  }

  async function submitSee(event) {
    event.preventDefault()
    try {
      await api.post('/admin/marks/see', { student_id: Number(seeForm.student_id), subject_id: Number(seeForm.subject_id), see: Number(seeForm.see) })
      setSeeForm({ student_id: '', subject_id: '', see: '' })
      setAlert({ type: 'success', title: 'SEE marks saved', message: 'SEE marks were updated successfully.' })
      await loadAudit()
    } catch (err) {
      setAlert({ type: 'error', title: 'SEE save failed', message: err.message })
    }
  }

  async function submitSeeBulk() {
    if (!seeUploadFile) {
      setAlert({ type: 'error', title: 'No SEE file selected', message: 'Choose an Excel file before uploading SEE marks.' })
      return
    }
    try {
      const fd = new FormData()
      fd.append('file', seeUploadFile)
      const { data } = await api.post('/admin/marks/see/upload', fd)
      setAlert({ type: data.failed.length ? 'info' : 'success', title: 'SEE bulk upload completed', message: `${data.success} rows succeeded.${data.failed.length ? ` ${data.failed.length} rows failed.` : ''}`, extra: data.failed.length ? <div className="space-y-1">{data.failed.slice(0, 8).map((item) => <div key={item.row}>Row {item.row}: {item.error}</div>)}</div> : null })
      setSeeUploadFile(null)
      await loadAudit()
    } catch (err) {
      setAlert({ type: 'error', title: 'SEE bulk upload failed', message: err.message })
    }
  }

  return (
    <AppShell title="Admin Users" subtitle="Create role-specific users, bulk onboard by role, upload SEE marks, and keep admin workflows cleanly separated from HOD assignment logic.">
      <InlineAlert type="error" title="Catalog warning" message={catalogError} />
      <InlineAlert {...alert} />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Departments" value={catalog.departments.length} helper="Branches loaded" />
        <StatCard title="Students" value={catalog.students.length} helper="Seeded + newly created" />
        <StatCard title="Faculty" value={catalog.faculty.length} helper="Available in catalog" />
        <StatCard title="Audit" value={auditLogs.length} helper="Recent admin events" />
      </div>

      <Panel title="Create User" subtitle="Choose the role first, then fill only the fields relevant to that role.">
        <div className="mb-6 flex flex-wrap gap-3">
          {Object.entries(roleMeta).map(([key, value]) => (
            <button key={key} onClick={() => { setSelectedRole(key); setForm(emptyForm) }} className={`rounded-2xl px-4 py-3 font-semibold ${selectedRole === key ? 'bg-dusk text-white' : 'bg-sand text-dusk'}`}>
              {value.title}
            </button>
          ))}
        </div>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={submitUser}>
          <input className={inputClass} placeholder="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          <input className={inputClass} placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className={inputClass} type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <select className={inputClass} value={form.department_id} onChange={(e) => setForm({ ...form, department_id: e.target.value, section_id: '' })}>
            <option value="">Select Department</option>
            {catalog.departments.map((department) => <option key={department.id} value={department.id}>{department.code} - {department.name}</option>)}
          </select>
          {selectedRole === 'student' ? <select className={inputClass} value={form.section_id} onChange={(e) => setForm({ ...form, section_id: e.target.value })}><option value="">Select Section</option>{filteredSections.map((section) => <option key={section.id} value={section.id}>Section {section.name} - Semester {section.semester}</option>)}</select> : null}
          {selectedRole === 'student' ? <input className={inputClass} placeholder="Semester" value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} /> : null}
          {selectedRole === 'student' ? <input className={inputClass} placeholder="USN" value={form.usn} onChange={(e) => setForm({ ...form, usn: e.target.value })} /> : null}
          <button className="rounded-2xl bg-dusk px-4 py-3 font-semibold text-white md:col-span-2">Create {roleMeta[selectedRole].title}</button>
        </form>
        <div className="mt-6 rounded-3xl border border-dusk/10 bg-sand p-5">
          <p className="font-semibold text-ink">Bulk Upload Format</p>
          <p className="mt-2 text-sm text-dusk/75">{roleMeta[selectedRole].headers.join(' | ')}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <input className={inputClass} type="file" accept=".xlsx" onChange={(e) => setUploadFile(e.target.files?.[0] || null)} />
            <button onClick={submitBulkRoleUpload} className="rounded-2xl bg-coral px-4 py-3 font-semibold text-white">Bulk Upload {roleMeta[selectedRole].title}</button>
          </div>
        </div>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="SEE Marks" subtitle="Manual SEE entry remains admin-only and still validates student eligibility.">
          <form className="grid gap-4" onSubmit={submitSee}>
            <select className={inputClass} value={seeForm.student_id} onChange={(e) => setSeeForm({ ...seeForm, student_id: e.target.value, subject_id: '' })}><option value="">Select Student</option>{catalog.students.map((student) => <option key={student.id} value={student.id}>{student.full_name}</option>)}</select>
            <select className={inputClass} value={seeForm.subject_id} onChange={(e) => setSeeForm({ ...seeForm, subject_id: e.target.value })}><option value="">Select Subject</option>{seeSubjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.code} - {subject.name}</option>)}</select>
            <input className={inputClass} placeholder="SEE / 100" value={seeForm.see} onChange={(e) => setSeeForm({ ...seeForm, see: e.target.value })} />
            <button className="rounded-2xl bg-tide px-4 py-3 font-semibold text-white">Save SEE</button>
          </form>
        </Panel>

        <Panel title="SEE Bulk Upload" subtitle="Excel format: student_id | subject_id | see_marks">
          <div className="space-y-4">
            <p className="text-sm text-dusk/75">Rows are validated for eligibility before SEE is written.</p>
            <input className={inputClass} type="file" accept=".xlsx" onChange={(e) => setSeeUploadFile(e.target.files?.[0] || null)} />
            <button className="rounded-2xl bg-dusk px-4 py-3 font-semibold text-white" onClick={submitSeeBulk}>Upload SEE Marks</button>
          </div>
        </Panel>
      </div>
    </AppShell>
  )
}
