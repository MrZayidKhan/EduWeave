export default function LineChart({ title, items = [], stroke = '#0f766e' }) {
  const width = 360
  const height = 180
  const padding = 24
  const safeItems = items.length ? items : [{ label: 'No data', value: 0 }]
  const maxValue = Math.max(...safeItems.map((item) => Number(item.value || 0)), 1)
  const points = safeItems.map((item, index) => {
    const x = padding + (index * (width - padding * 2)) / Math.max(safeItems.length - 1, 1)
    const y = height - padding - ((Number(item.value || 0) / maxValue) * (height - padding * 2))
    return { ...item, x, y }
  })

  return (
    <div className="rounded-[28px] border border-white/70 bg-white/80 p-5 shadow-panel backdrop-blur">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <svg viewBox={`0 0 ${width} ${height}`} className="mt-4 h-48 w-full">
        <path d={`M ${points.map((point) => `${point.x} ${point.y}`).join(' L ')}`} fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((point) => <circle key={point.label} cx={point.x} cy={point.y} r="4" fill={stroke} />)}
      </svg>
      <div className="mt-3 grid gap-2 text-xs text-dusk/70 md:grid-cols-2">
        {safeItems.map((item) => <div key={item.label} className="rounded-2xl bg-sand px-3 py-2">{item.label}: {item.value}</div>)}
      </div>
    </div>
  )
}
