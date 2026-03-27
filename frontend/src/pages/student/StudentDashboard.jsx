import { useEffect, useState } from 'react'

import api from '../../api/client'
import Panel from '../../components/Panel'
import StatCard from '../../components/StatCard'
import AppShell from '../../layouts/AppShell'

export default function StudentDashboard() {
  const [dashboard, setDashboard] = useState(null)
  const [marks, setMarks] = useState([])
  const [attendance, setAttendance] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const [dashboardRes, marksRes, attendanceRes] = await Promise.all([
          api.get('/student/dashboard'),
          api.get('/student/marks'),
          api.get('/student/attendance'),
        ])
        setDashboard(dashboardRes.data)
        setMarks(marksRes.data)
        setAttendance(attendanceRes.data)
      } catch (err) {
        setError(err.message)
      }
    }
    load()
  }, [])

  return (
    <AppShell
      title="Student Dashboard"
      subtitle="Track attendance, internal calculations, SEE eligibility, final results, and GPA metrics without needing to ask the department office."
    >
      {error ? <div className="rounded-3xl bg-red-50 px-4 py-3 text-red-600">{error}</div> : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Attendance" value={`${dashboard?.attendance_percentage ?? 0}%`} helper="Average across subjects" />
        <StatCard title="Eligible" value={`${dashboard?.eligible_subjects ?? 0}/${dashboard?.total_subjects ?? 0}`} helper="SEE eligibility" />
        <StatCard title="Passed" value={dashboard?.passed_subjects ?? 0} helper="Completed subjects" />
        <StatCard title="SGPA" value={dashboard?.sgpa ?? 0} helper="Current semester" />
        <StatCard title="CGPA" value={dashboard?.cgpa ?? 0} helper="Cumulative" />
      </div>

      <Panel title="Marks Overview" subtitle="Internal 1 is out of 15, Internal 2 and 3 are out of 30, ABA is out of 10, SEE is out of 100. Scaling is reflected below.">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-dusk/10 text-dusk/65">
                <th className="px-3 py-3">Subject</th>
                <th className="px-3 py-3">Internal Total / 50</th>
                <th className="px-3 py-3">Eligibility</th>
                <th className="px-3 py-3">SEE</th>
                <th className="px-3 py-3">Final / 100</th>
                <th className="px-3 py-3">Result</th>
              </tr>
            </thead>
            <tbody>
              {marks.map((mark) => (
                <tr key={mark.subject_code} className="border-b border-dusk/10 last:border-b-0">
                  <td className="px-3 py-4">
                    <p className="font-semibold text-ink">{mark.subject_name}</p>
                    <p className="text-dusk/60">{mark.subject_code}</p>
                  </td>
                  <td className="px-3 py-4 text-ink">{mark.internal_total}</td>
                  <td className="px-3 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${mark.eligible_for_see ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                      {mark.eligible_for_see ? 'Eligible' : 'Not eligible'}
                    </span>
                  </td>
                  <td className="px-3 py-4 text-ink">{mark.see ?? 'Blocked/Pending'}</td>
                  <td className="px-3 py-4 text-ink">{mark.final_total}</td>
                  <td className="px-3 py-4 font-semibold text-dusk">{mark.result}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Attendance" subtitle="Session-wise attendance is aggregated by subject.">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {attendance.map((item) => (
            <div key={item.subject_code} className="rounded-3xl border border-dusk/10 bg-sand p-5">
              <p className="font-semibold text-ink">{item.subject_name}</p>
              <p className="text-sm text-dusk/65">{item.subject_code}</p>
              <div className="mt-4 flex items-end justify-between">
                <span className="font-display text-3xl font-bold text-dusk">{item.attendance_percentage}%</span>
                <span className="text-sm text-dusk/70">{item.attended_sessions}/{item.total_sessions} sessions</span>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </AppShell>
  )
}
