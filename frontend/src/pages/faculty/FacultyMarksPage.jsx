import { useMemo, useState } from 'react'

import api from '../../api/client'
import InlineAlert from '../../components/InlineAlert'
import Panel from '../../components/Panel'
import StatCard from '../../components/StatCard'
import { useCatalog } from '../../hooks/useCatalog'
import AppShell from '../../layouts/AppShell'

const inputClass = 'ew-input'

export default function FacultyMarksPage() {
  const { catalog, refresh } = useCatalog()
  const [assignmentId, setAssignmentId] = useState('')
  const [studentId, setStudentId] = useState('')
  const [internal1, setInternal1] = useState('')
  const [internal2, setInternal2] = useState('')
  const [internal3, setInternal3] = useState('')
  const [aba, setAba] = useState('')
  const [file, setFile] = useState(null)
  const [alert, setAlert] = useState(null)
  const assignment = catalog.assignments.find((item) => String(item.id) === String(assignmentId))
  const students = useMemo(() => catalog.students.filter((student) => String(student.section_id) === String(assignment?.section_id || '')), [catalog.students, assignment])
  const selectedStudent = students.find((student) => String(student.id) === String(studentId))

  async function saveMarks(event) {
    event.preventDefault()
    if (!assignment || !studentId) {
      setAlert({ type: 'error', title: 'Missing marks data', message: 'Choose an assignment and student before saving marks.' })
      return
    }
    try {
      await api.post('/faculty/marks/internal', { student_id: Number(studentId), subject_id: assignment.subject_id, section_id: assignment.section_id, internal1: Number(internal1), internal2: Number(internal2), internal3: Number(internal3), aba: Number(aba) })
      setAlert({ type: 'success', title: 'Marks saved', message: 'Internal totals and SEE eligibility were recalculated.' })
      setStudentId(''); setInternal1(''); setInternal2(''); setInternal3(''); setAba('')
      await refresh()
    } catch (err) {
      setAlert({ type: 'error', title: 'Marks save failed', message: err.message })
    }
  }

  async function uploadBulk() {
    if (!file) {
      setAlert({ type: 'error', title: 'No file selected', message: 'Choose an Excel marks file before uploading.' })
      return
    }
    try {
      const fd = new FormData(); fd.append('file', file)
      const { data } = await api.post('/faculty/marks/internal/upload', fd)
      setAlert({ type: data.failed.length ? 'info' : 'success', title: 'Bulk marks upload complete', message: `${data.success} rows succeeded.${data.failed.length ? ` ${data.failed.length} rows failed.` : ''}` })
      await refresh()
    } catch (err) {
      setAlert({ type: 'error', title: 'Bulk upload failed', message: err.message })
    }
  }

  return (
    <AppShell title="Faculty Marks" subtitle="Enter marks manually or upload them in bulk while preserving internal scaling, eligibility rules, and cleaner subject context.">
      <InlineAlert {...alert} />
      <div className="grid gap-4 md:grid-cols-3"><StatCard title="Assignments" value={catalog.assignments.length} helper="Available subjects" /><StatCard title="Students" value={students.length} helper="In selected section" /><StatCard title="Upload" value="Enabled" helper="Bulk internal marks" /></div>
      <Panel title="Manual Marks Entry" subtitle="Choose assignment, student, and scores for Internal 1, Internal 2, Internal 3, and ABA.">
        <form className="grid gap-4 md:grid-cols-3" onSubmit={saveMarks}>
          <select className={inputClass} value={assignmentId} onChange={(e) => setAssignmentId(e.target.value)}><option value="">Select Assignment</option>{catalog.assignments.map((item) => <option key={item.id} value={item.id}>{item.subject_name} - Section {item.section_name}</option>)}</select>
          <select className={inputClass} value={studentId} onChange={(e) => setStudentId(e.target.value)}><option value="">Select Student</option>{students.map((student) => <option key={student.id} value={student.id}>{student.full_name}</option>)}</select>
          {selectedStudent ? <div className="rounded-[24px] border border-aurora/15 bg-white/74 px-4 py-3 text-sm text-dusk">Selected student: <span className="font-semibold">{selectedStudent.full_name}</span> | USN: <span className="font-semibold">{selectedStudent.usn || 'N/A'}</span></div> : <div className="rounded-[24px] border border-dashed border-dusk/12 px-4 py-3 text-sm text-dusk/60">Select a student to review section context.</div>}
          <input className={inputClass} placeholder="Internal 1" value={internal1} onChange={(e) => setInternal1(e.target.value)} />
          <input className={inputClass} placeholder="Internal 2" value={internal2} onChange={(e) => setInternal2(e.target.value)} />
          <input className={inputClass} placeholder="Internal 3" value={internal3} onChange={(e) => setInternal3(e.target.value)} />
          <input className={inputClass} placeholder="ABA" value={aba} onChange={(e) => setAba(e.target.value)} />
          <button className="ew-btn-primary md:col-span-3">Save Marks</button>
        </form>
      </Panel>
      <Panel title="Bulk Marks Upload" subtitle="Excel format: student_id | subject_id | internal1 | internal2 | internal3 | aba">
        <div className="space-y-4"><input className={inputClass} type="file" accept=".xlsx" onChange={(e) => setFile(e.target.files?.[0] || null)} /><button className="ew-btn-accent" onClick={uploadBulk}>Upload Marks</button></div>
      </Panel>
    </AppShell>
  )
}
