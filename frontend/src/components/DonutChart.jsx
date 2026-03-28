export default function DonutChart({ title, items = [] }) {
  const total = items.reduce((sum, item) => sum + Number(item.value || 0), 0)
  const safeTotal = total || 1
  let offset = 0
  const colors = ['#0f766e', '#f97316', '#1f3c55', '#84cc16', '#dc2626']

  return (
    <div className="rounded-[28px] border border-white/70 bg-white/75 p-5 shadow-panel backdrop-blur">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <div className="mt-4 flex items-center gap-5">
        <svg viewBox="0 0 120 120" className="h-32 w-32">
          <circle cx="60" cy="60" r="42" fill="none" stroke="#e5e7eb" strokeWidth="16" />
          {items.map((item, index) => {
            const value = Number(item.value || 0)
            const circumference = 2 * Math.PI * 42
            const length = (value / safeTotal) * circumference
            const dashArray = `${length} ${circumference - length}`
            const dashOffset = -offset
            offset += length
            return <circle key={item.label} cx="60" cy="60" r="42" fill="none" stroke={colors[index % colors.length]} strokeWidth="16" strokeDasharray={dashArray} strokeDashoffset={dashOffset} strokeLinecap="round" transform="rotate(-90 60 60)" />
          })}
          <text x="60" y="56" textAnchor="middle" className="fill-[#122033] text-[11px] font-semibold">Total</text>
          <text x="60" y="72" textAnchor="middle" className="fill-[#122033] text-[14px] font-bold">{total}</text>
        </svg>
        <div className="space-y-2 text-sm text-dusk/80">
          {items.map((item, index) => <div key={item.label} className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} /> <span>{item.label}: {item.value}</span></div>)}
        </div>
      </div>
    </div>
  )
}
