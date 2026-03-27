import { useEffect, useMemo, useState } from 'react'

import api from '../../api/client'
import InlineAlert from '../../components/InlineAlert'
import Panel from '../../components/Panel'
import StatCard from '../../components/StatCard'
import TrendBars from '../../components/TrendBars'
import { useCatalog } from '../../hooks/useCatalog'
import AppShell from '../../layouts/AppShell'

const inputClass = 'w-full rounded-2xl border border-dusk/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-tide'

export default function AdminAnalyticsPage() {
  const { catalog } = useCatalog()
  const [departmentId, setDepartmentId] = useState('')
  const [sectionId, setSectionId] = useState('')
  const [analytics, setAnalytics] = useState(null)
  const [alert, setAlert] = useState(null)

  useEffect(() => {
    if (catalog.departments.length && !departmentId) setDepartmentId(String(catalog.departments[0].id))
  }, [catalog.departments, departmentId])

  const sections = useMemo(() => catalog.sections.filter((section) => String(section.department_id) === String(departmentId || '')), [catalog.sections, departmentId])

  useEffect(() => {
    if (sections.length && !sectionId) setSectionId(String(sections[0].id))
  }, [sections, sectionId])

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get('/admin/analytics', { params: { department_id: departmentId || undefined, section_id: sectionId || undefined } })
        setAnalytics(data)
      } catch (err) {
        setAlert({ type: 'error', title: 'Analytics load failed', message: err.message })
      }
    }
    if (departmentId) load()
  }, [departmentId, sectionId])

  return (
    <AppShell title="Admin Analytics" subtitle="Department-wise and section-wise reports for pass/fail distribution, average marks, and attendance trends.">
      <InlineAlert {...alert} />
      <Panel title="Filters" subtitle="Default view loads the first department and first section.">
        <div className="grid gap-4 md:grid-cols-2">
          <select className={inputClass} value={departmentId} onChange={(e) => { setDepartmentId(e.target.value); setSectionId('') }}>
            {catalog.departments.map((department) => <option key={department.id} value={department.id}>{department.code} - {department.name}</option>)}
          </select>
          <select className={inputClass} value={sectionId} onChange={(e) => setSectionId(e.target.value)}>
            {sections.map((section) => <option key={section.id} value={section.id}>Section {section.name}</option>)}
          </select>
        </div>
      </Panel>
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Students" value={analytics?.total_students ?? 0} helper="In filtered scope" />
        <StatCard title="Avg Final" value={analytics?.average_final_marks ?? 0} helper="Final marks average" />
        <StatCard title="Avg Internal" value={analytics?.average_internal_total ?? 0} helper="Internal total average" />
        <StatCard title="Attendance" value={`${analytics?.average_attendance_percentage ?? 0}%`} helper="Average attendance" />
      </div>
      {analytics ? <div className="grid gap-6 xl:grid-cols-3"><TrendBars title="Pass / Fail" items={analytics.pass_fail_distribution} colorClass="bg-coral" /><TrendBars title="Attendance Trend" items={analytics.attendance_trend} colorClass="bg-tide" /><TrendBars title="Average Marks by Subject" items={analytics.subject_average_marks} colorClass="bg-dusk" /></div> : null}
    </AppShell>
  )
}
