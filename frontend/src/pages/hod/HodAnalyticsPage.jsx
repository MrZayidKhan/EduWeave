import { useEffect, useMemo, useState } from 'react'

import api from '../../api/client'
import InlineAlert from '../../components/InlineAlert'
import Panel from '../../components/Panel'
import StatCard from '../../components/StatCard'
import TrendBars from '../../components/TrendBars'
import { useCatalog } from '../../hooks/useCatalog'
import AppShell from '../../layouts/AppShell'

const inputClass = 'w-full rounded-2xl border border-dusk/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-tide'

export default function HodAnalyticsPage() {
  const { catalog } = useCatalog()
  const [sectionId, setSectionId] = useState('')
  const [analytics, setAnalytics] = useState(null)
  const [alert, setAlert] = useState(null)

  useEffect(() => {
    if (catalog.sections.length && !sectionId) setSectionId(String(catalog.sections[0].id))
  }, [catalog.sections, sectionId])

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get('/hod/analytics', { params: { section_id: sectionId || undefined } })
        setAnalytics(data)
      } catch (err) {
        setAlert({ type: 'error', title: 'Analytics load failed', message: err.message })
      }
    }
    if (sectionId) load()
  }, [sectionId])

  return (
    <AppShell title="HOD Analytics" subtitle="Section-wise analytics for pass/fail, average marks, and attendance trends.">
      <InlineAlert {...alert} />
      <Panel title="Select Section" subtitle="Default view loads the first section in your department.">
        <select className={inputClass} value={sectionId} onChange={(e) => setSectionId(e.target.value)}>{catalog.sections.map((section) => <option key={section.id} value={section.id}>Section {section.name}</option>)}</select>
      </Panel>
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Students" value={analytics?.total_students ?? 0} helper="In this section" />
        <StatCard title="Pass" value={analytics?.pass_count ?? 0} helper="Completed subjects" />
        <StatCard title="Fail" value={analytics?.fail_count ?? 0} helper="Completed subjects" />
        <StatCard title="Attendance" value={`${analytics?.average_attendance_percentage ?? 0}%`} helper="Average attendance" />
      </div>
      {analytics ? <div className="grid gap-6 xl:grid-cols-3"><TrendBars title="Pass / Fail" items={analytics.pass_fail_distribution} colorClass="bg-coral" /><TrendBars title="Attendance Trend" items={analytics.attendance_trend} colorClass="bg-tide" /><TrendBars title="Subject Average Marks" items={analytics.subject_average_marks} colorClass="bg-dusk" /></div> : null}
    </AppShell>
  )
}
