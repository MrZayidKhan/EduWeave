import { useMemo, useState } from 'react'

import api from '../../api/client'
import InlineAlert from '../../components/InlineAlert'
import Panel from '../../components/Panel'
import StatCard from '../../components/StatCard'
import { useCatalog } from '../../hooks/useCatalog'
import AppShell from '../../layouts/AppShell'

const inputClass = 'w-full rounded-2xl border border-dusk/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-tide'

export default function HodAssignmentsPage() {
  const { catalog, error: catalogError, refresh } = useCatalog()
  const [alert, setAlert] = useState(null)
  const [facultyId, setFacultyId] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [sectionId, setSectionId] = useState('')
  const unassignedFaculty = useMemo(() => catalog.faculty.filter((faculty) => !catalog.assignments.some((assignment) => assignment.faculty_id === faculty.id)), [catalog])
  const unassignedSubjects = useMemo(() => catalog.subjects.filter((subject) => !catalog.assignments.some((assignment) => assignment.subject_id === subject.id)), [catalog])
  const unassignedSections = useMemo(() => catalog.sections.filter((section) => !catalog.assignments.some((assignment) => assignment.section_id === section.id)), [catalog])

  async function assign(event) {
    event.preventDefault()
    if (!facultyId || !subjectId || !sectionId) {
      setAlert({ type: 'error', title: 'Missing assignment data', message: 'Select an unassigned faculty, subject, and section.' })
      return
    }
    try {
      await api.post('/hod/assign', { faculty_id: Number(facultyId), subject_id: Number(subjectId), section_id: Number(sectionId) })
      setAlert({ type: 'success', title: 'Assignment saved', message: 'One faculty was assigned to one subject and one section.' })
      setFacultyId(''); setSubjectId(''); setSectionId('')
      await refresh()
    } catch (err) {
      setAlert({ type: 'error', title: 'Assignment failed', message: err.message })
    }
  }

  return (
    <AppShell title="HOD Assignments" subtitle="Assign one faculty to one subject and one section using only currently unassigned options.">
      <InlineAlert type="error" title="Catalog warning" message={catalogError} />
      <InlineAlert {...alert} />
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Unassigned Faculty" value={unassignedFaculty.length} helper="Available to map" />
        <StatCard title="Unassigned Subjects" value={unassignedSubjects.length} helper="Ready for assignment" />
        <StatCard title="Unassigned Sections" value={unassignedSections.length} helper="Waiting for faculty" />
      </div>
      <Panel title="Create Assignment" subtitle="IDs are handled internally; you only choose clean labels.">
        <form className="grid gap-4 md:grid-cols-3" onSubmit={assign}>
          <select className={inputClass} value={facultyId} onChange={(e) => setFacultyId(e.target.value)}><option value="">Select Faculty</option>{unassignedFaculty.map((faculty) => <option key={faculty.id} value={faculty.id}>{faculty.full_name}</option>)}</select>
          <select className={inputClass} value={subjectId} onChange={(e) => setSubjectId(e.target.value)}><option value="">Select Subject</option>{unassignedSubjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.code} - {subject.name}</option>)}</select>
          <select className={inputClass} value={sectionId} onChange={(e) => setSectionId(e.target.value)}><option value="">Select Section</option>{unassignedSections.map((section) => <option key={section.id} value={section.id}>Section {section.name} - Semester {section.semester}</option>)}</select>
          <button className="rounded-2xl bg-dusk px-4 py-3 font-semibold text-white md:col-span-3">Assign Faculty</button>
        </form>
      </Panel>
      <Panel title="Current Assignments" subtitle="Clean subject names only, with no symbol artifacts.">
        <div className="space-y-3">
          {catalog.assignments.map((assignment) => <div key={assignment.id} className="rounded-3xl border border-dusk/10 bg-sand p-4"><p className="font-semibold text-ink">{assignment.faculty_name}</p><p className="text-sm text-dusk/70">{assignment.subject_name} - Section {assignment.section_name}</p></div>)}
        </div>
      </Panel>
    </AppShell>
  )
}
