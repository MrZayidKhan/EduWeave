import { useEffect, useState } from 'react'

import api from '../../api/client'
import InlineAlert from '../../components/InlineAlert'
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
    <AppShell title="Faculty Analytics" subtitle="Assignment-linked section analytics for attendance, results, and average marks.">
      <InlineAlert {...alert} />
      <div className="grid gap-4 md:grid-cols-4"><StatCard title="Students" value={analytics?.total_students ?? 0} helper="Assigned section" /><StatCard title="Pass" value={analytics?.pass_count ?? 0} helper="Completed subjects" /><StatCard title="Fail" value={analytics?.fail_count ?? 0} helper="Completed subjects" /><StatCard title="Attendance" value={`${analytics?.average_attendance_percentage ?? 0}%`} helper="Average attendance" /></div>
      {analytics ? <div className="grid gap-6 xl:grid-cols-3"><TrendBars title="Pass / Fail" items={analytics.pass_fail_distribution} colorClass="bg-coral" /><TrendBars title="Attendance Trend" items={analytics.attendance_trend} colorClass="bg-tide" /><TrendBars title="Subject Average Marks" items={analytics.subject_average_marks} colorClass="bg-dusk" /></div> : <Panel title="Analytics" subtitle="Loading analytics..." />} 
    </AppShell>
  )
}
