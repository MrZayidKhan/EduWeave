import { useEffect, useState } from 'react'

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
    <AppShell title="HOD Analytics" subtitle="Section-level analytics for attendance, performance, pass/fail distribution, and students who need support.">
      <InlineAlert {...alert} />
      <Panel title="Select Section" subtitle="Default view loads the first section in your department.">
        <select className={inputClass} value={sectionId} onChange={(e) => setSectionId(e.target.value)}>{catalog.sections.map((section) => <option key={section.id} value={section.id}>Section {section.name} - Semester {section.semester}</option>)}</select>
      </Panel>
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Students" value={analytics?.total_students ?? 0} helper="In this section" />
        <StatCard title="Pass" value={analytics?.pass_count ?? 0} helper="Completed records" />
        <StatCard title="Fail" value={analytics?.fail_count ?? 0} helper="Completed records" />
        <StatCard title="Attendance" value={`${analytics?.average_attendance_percentage ?? 0}%`} helper="Average attendance" />
      </div>
      {analytics ? (
        <>
          <div className="grid gap-6 xl:grid-cols-3">
            <DonutChart title="Pass / Fail" items={analytics.pass_fail_distribution} />
            <TrendBars title="Attendance Distribution" items={analytics.attendance_distribution} colorClass="bg-coral" />
            <TrendBars title="Subject Average Marks" items={analytics.subject_average_marks} colorClass="bg-dusk" />
          </div>
          <div className="grid gap-6 xl:grid-cols-3">
            <LineChart title="Attendance Trend" items={analytics.attendance_trend} stroke="#0f766e" />
            <LeaderboardCard title="Top Performers" items={analytics.top_performers} />
            <LeaderboardCard title="Lowest Performers" items={analytics.lowest_performers} />
          </div>
        </>
      ) : null}
    </AppShell>
  )
}
