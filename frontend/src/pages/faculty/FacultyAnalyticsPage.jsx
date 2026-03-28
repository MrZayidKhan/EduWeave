import { useEffect, useState } from 'react'

import api from '../../api/client'
import DonutChart from '../../components/DonutChart'
import InlineAlert from '../../components/InlineAlert'
import LeaderboardCard from '../../components/LeaderboardCard'
import LineChart from '../../components/LineChart'
import Panel from '../../components/Panel'
import StatCard from '../../components/StatCard'
import TrendBars from '../../components/TrendBars'
import AppShell from '../../layouts/AppShell'

export default function FacultyAnalyticsPage() {
  const [analytics, setAnalytics] = useState(null)
  const [alert, setAlert] = useState(null)

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get('/faculty/analytics')
        setAnalytics(data)
      } catch (err) {
        setAlert({ type: 'error', title: 'Analytics load failed', message: err.message })
      }
    }
    load()
  }, [])

  return (
    <AppShell title="Faculty Analytics" subtitle="Student performance overview, attendance distribution, and class averages for your assigned class.">
      <InlineAlert {...alert} />
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Students" value={analytics?.total_students ?? 0} helper="Assigned class scope" />
        <StatCard title="Avg Final" value={analytics?.average_final_marks ?? 0} helper="Completed final records" />
        <StatCard title="Avg Internal" value={analytics?.average_internal_total ?? 0} helper="Internal total average" />
        <StatCard title="Attendance" value={`${analytics?.average_attendance_percentage ?? 0}%`} helper="Class attendance average" />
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
            <LeaderboardCard title="Students Needing Support" items={analytics.lowest_performers} />
          </div>
        </>
      ) : <Panel title="Analytics" subtitle="Loading analytics..." />}
    </AppShell>
  )
}
