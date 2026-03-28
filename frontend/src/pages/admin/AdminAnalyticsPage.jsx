import { useEffect, useMemo, useState } from 'react'

import api from '../../api/client'
import DonutChart from '../../components/DonutChart'
import InlineAlert from '../../components/InlineAlert'
import LeaderboardCard from '../../components/LeaderboardCard'
import LineChart from '../../components/LineChart'
import Panel from '../../components/Panel'
import StatCard from '../../components/StatCard'
import TrendBars from '../../components/TrendBars'
import { useCatalog } from '../../hooks/useCatalog'
import AppShell from '../../layouts/AppShell'

const inputClass = 'w-full rounded-2xl border border-white/70 bg-white/80 px-4 py-3 text-sm outline-none transition focus:border-tide'

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

export default function AdminAnalyticsPage() {
  const { catalog } = useCatalog()
  const [departmentId, setDepartmentId] = useState('')
  const [sectionId, setSectionId] = useState('')
  const [facultyId, setFacultyId] = useState('')
  const [analytics, setAnalytics] = useState(null)
  const [alert, setAlert] = useState(null)

  useEffect(() => {
    if (catalog.departments.length && !departmentId) setDepartmentId(String(catalog.departments[0].id))
  }, [catalog.departments, departmentId])

  const sections = useMemo(() => catalog.sections.filter((section) => String(section.department_id) === String(departmentId || '')), [catalog.sections, departmentId])
  const faculty = useMemo(() => catalog.faculty.filter((item) => String(item.department_id) === String(departmentId || '')), [catalog.faculty, departmentId])

  useEffect(() => {
    if (sections.length && !sectionId) setSectionId(String(sections[0].id))
  }, [sections, sectionId])

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get('/admin/analytics', { params: { department_id: departmentId || undefined, section_id: sectionId || undefined, faculty_id: facultyId || undefined } })
        setAnalytics(data)
      } catch (err) {
        setAlert({ type: 'error', title: 'Analytics load failed', message: err.message })
      }
    }
    if (departmentId) load()
  }, [departmentId, sectionId, facultyId])

  async function downloadReport(scope) {
    try {
      const params = scope === 'department'
        ? { scope, department_id: Number(departmentId) }
        : scope === 'section'
          ? { scope, department_id: Number(departmentId), section_id: Number(sectionId) }
          : { scope, department_id: Number(departmentId), faculty_id: Number(facultyId) }
      const { data } = await api.get('/admin/report', { params, responseType: 'blob' })
      downloadBlob(data, `${scope}-report.pdf`)
      setAlert({ type: 'success', title: 'Report generated', message: `Your ${scope} report PDF was downloaded.` })
    } catch (err) {
      setAlert({ type: 'error', title: 'Report generation failed', message: err.message })
    }
  }

  return (
    <AppShell title="Admin Analytics" subtitle="Advanced reporting across departments, sections, and faculty with pass/fail signals, attendance trends, and performance leaders.">
      <InlineAlert {...alert} />
      <Panel title="Filters and Reports" subtitle="The default view loads the first department and first section. Add a faculty filter only when you want a narrower slice.">
        <div className="grid gap-4 xl:grid-cols-4">
          <select className={inputClass} value={departmentId} onChange={(e) => { setDepartmentId(e.target.value); setSectionId(''); setFacultyId('') }}>
            {catalog.departments.map((department) => <option key={department.id} value={department.id}>{department.code} - {department.name}</option>)}
          </select>
          <select className={inputClass} value={sectionId} onChange={(e) => setSectionId(e.target.value)}>
            {sections.map((section) => <option key={section.id} value={section.id}>Section {section.name} - Semester {section.semester}</option>)}
          </select>
          <select className={inputClass} value={facultyId} onChange={(e) => setFacultyId(e.target.value)}>
            <option value="">All Faculty</option>
            {faculty.map((person) => <option key={person.id} value={person.id}>{person.full_name}</option>)}
          </select>
          <div className="flex flex-wrap gap-3">
            <button className="rounded-2xl bg-dusk px-4 py-3 font-semibold text-white" onClick={() => downloadReport('department')}>Department PDF</button>
            <button className="rounded-2xl bg-tide px-4 py-3 font-semibold text-white" onClick={() => downloadReport('section')}>Section PDF</button>
            <button className="rounded-2xl bg-coral px-4 py-3 font-semibold text-white" onClick={() => downloadReport('faculty')} disabled={!facultyId}>Faculty PDF</button>
          </div>
        </div>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Students" value={analytics?.total_students ?? 0} helper="In current filter scope" />
        <StatCard title="Avg Final" value={analytics?.average_final_marks ?? 0} helper="Completed subject records" />
        <StatCard title="Avg Internal" value={analytics?.average_internal_total ?? 0} helper="Internal total average" />
        <StatCard title="Attendance" value={`${analytics?.average_attendance_percentage ?? 0}%`} helper="Average class attendance" />
      </div>

      {analytics ? (
        <>
          <div className="grid gap-6 xl:grid-cols-[1.15fr_1fr_1fr]">
            <DonutChart title="Pass / Fail Distribution" items={analytics.pass_fail_distribution} />
            <TrendBars title="Average Marks by Subject" items={analytics.subject_average_marks} colorClass="bg-dusk" />
            <TrendBars title="Attendance Buckets" items={analytics.attendance_distribution} colorClass="bg-coral" />
          </div>
          <div className="grid gap-6 xl:grid-cols-2">
            <LineChart title="Attendance Trend" items={analytics.attendance_trend} stroke="#0f766e" />
            <TrendBars title="Average Marks by Faculty" items={analytics.faculty_average_marks} colorClass="bg-tide" />
          </div>
          <div className="grid gap-6 xl:grid-cols-3">
            <TrendBars title="Average Marks by Department" items={analytics.department_average_marks} colorClass="bg-coral" />
            <LeaderboardCard title="Top Performers" items={analytics.top_performers} />
            <LeaderboardCard title="Lowest Performers" items={analytics.lowest_performers} />
          </div>
        </>
      ) : null}
    </AppShell>
  )
}
