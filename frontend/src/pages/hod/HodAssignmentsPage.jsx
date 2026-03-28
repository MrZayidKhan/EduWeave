import { useMemo, useState } from 'react'

import api from '../../api/client'
import InlineAlert from '../../components/InlineAlert'
import Panel from '../../components/Panel'
import StatCard from '../../components/StatCard'
import { useCatalog } from '../../hooks/useCatalog'
import AppShell from '../../layouts/AppShell'

const inputClass = 'ew-input'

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
    <AppShell title="HOD Assignments" subtitle="Assign one faculty to one subject and one section using only clean, currently unassigned options with enough demo space still available.">
      <InlineAlert type="error" title="Catalog warning" message={catalogError} />
      <InlineAlert {...alert} />
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Unassigned Faculty" value={unassignedFaculty.length} helper="Available to map" />
        <StatCard title="Unassigned Subjects" value={unassignedSubjects.length} helper="Ready for assignment" />
        <StatCard title="Unassigned Sections" value={unassignedSections.length} helper="Waiting for faculty" />
      </div>
      <Panel title="Create Assignment" subtitle="IDs are handled internally, and the extra seeded demo space keeps this form usable during the presentation.">
        <form className="grid gap-4 md:grid-cols-3" onSubmit={assign}>
          <select className={inputClass} value={facultyId} onChange={(e) => setFacultyId(e.target.value)}><option value="">Select Faculty</option>{unassignedFaculty.map((faculty) => <option key={faculty.id} value={faculty.id}>{faculty.full_name}</option>)}</select>
          <select className={inputClass} value={subjectId} onChange={(e) => setSubjectId(e.target.value)}><option value="">Select Subject</option>{unassignedSubjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.code} - {subject.name}</option>)}</select>
          <select className={inputClass} value={sectionId} onChange={(e) => setSectionId(e.target.value)}><option value="">Select Section</option>{unassignedSections.map((section) => <option key={section.id} value={section.id}>Section {section.name} - Semester {section.semester}</option>)}</select>
          <button className="ew-btn-primary md:col-span-3">Assign Faculty</button>
        </form>
      </Panel>
      <Panel title="Current Assignments" subtitle="Assigned mappings stay readable, and remaining open combinations make the feature easy to demo live.">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {catalog.assignments.map((assignment) => <div key={assignment.id} className="rounded-[26px] border border-white/55 bg-[linear-gradient(135deg,rgba(255,255,255,0.82),rgba(223,245,239,0.6))] p-4 shadow-sm"><p className="font-semibold text-ink">{assignment.faculty_name}</p><p className="mt-1 text-sm text-dusk/72">{assignment.subject_name}</p><span className="mt-3 inline-flex rounded-full bg-dusk px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white">Section {assignment.section_name}</span></div>)}
        </div>
      </Panel>
    </AppShell>
  )
}
