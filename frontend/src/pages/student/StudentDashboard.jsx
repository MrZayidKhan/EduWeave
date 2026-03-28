import { useEffect, useMemo, useState } from 'react'

import api from '../../api/client'
import InlineAlert from '../../components/InlineAlert'
import Panel from '../../components/Panel'
import StatCard from '../../components/StatCard'
import AppShell from '../../layouts/AppShell'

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

export default function StudentDashboard() {
  const [dashboard, setDashboard] = useState(null)
  const [marks, setMarks] = useState([])
  const [attendance, setAttendance] = useState([])
  const [alert, setAlert] = useState(null)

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
        setAlert({ type: 'error', title: 'Dashboard load failed', message: err.message })
      }
    }
    load()
  }, [])

  const lowAttendanceMessage = useMemo(() => {
    if (!dashboard?.has_low_attendance) return null
    if (dashboard.low_attendance_subjects?.length) {
      return `${dashboard.low_attendance_subjects.map((item) => `${item.subject_name} (${item.attendance_percentage}%)`).join(', ')} need attention.`
    }
    return `Your overall attendance is ${dashboard?.attendance_percentage ?? 0}%, which is below the 75% threshold.`
  }, [dashboard])

  async function downloadReport() {
    try {
      const { data } = await api.get('/student/report', { responseType: 'blob' })
      downloadBlob(data, 'student-report.pdf')
      setAlert({ type: 'success', title: 'Report downloaded', message: 'Your student report PDF was downloaded successfully.' })
    } catch (err) {
      setAlert({ type: 'error', title: 'Report download failed', message: err.message })
    }
  }

  return (
    <AppShell
      title="Student Dashboard"
      subtitle="Track attendance, internal calculations, SEE eligibility, results, GPA metrics, and report downloads from one place."
    >
      <InlineAlert {...alert} />
      {dashboard?.has_low_attendance ? <InlineAlert type="error" title="Low attendance alert" message={lowAttendanceMessage} /> : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Attendance" value={`${dashboard?.attendance_percentage ?? 0}%`} helper="Average across subjects" />
        <StatCard title="Eligible" value={`${dashboard?.eligible_subjects ?? 0}/${dashboard?.total_subjects ?? 0}`} helper="SEE eligibility" />
        <StatCard title="Passed" value={dashboard?.passed_subjects ?? 0} helper="Completed subjects" />
        <StatCard title="SGPA" value={dashboard?.sgpa ?? 0} helper="Current semester" />
        <StatCard title="CGPA" value={dashboard?.cgpa ?? 0} helper="Cumulative" />
      </div>

      <Panel title="Student Report" subtitle="Download a PDF summary with marks, attendance, totals, results, SGPA, and CGPA.">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="rounded-3xl bg-sand/80 px-4 py-3 text-sm text-dusk/75">The report includes subject-wise marks, attendance percentages, totals, pass/fail status, and GPA metrics.</div>
          <button className="rounded-2xl bg-dusk px-4 py-3 font-semibold text-white" onClick={downloadReport}>Download Report</button>
        </div>
      </Panel>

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

      <Panel title="Attendance" subtitle="Session-wise attendance is aggregated by subject, with low-attendance subjects surfaced clearly.">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {attendance.map((item) => (
            <div key={item.subject_code} className={`rounded-3xl border p-5 ${item.attendance_percentage < 75 ? 'border-red-200 bg-red-50/70' : 'border-dusk/10 bg-sand/80'}`}>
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
