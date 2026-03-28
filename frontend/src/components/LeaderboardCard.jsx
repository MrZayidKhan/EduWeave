export default function LeaderboardCard({ title, items = [] }) {
  return (
    <div className="rounded-[28px] border border-white/70 bg-white/80 p-5 shadow-panel backdrop-blur">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <div className="mt-4 space-y-3">
        {items.length ? items.map((item, index) => (
          <div key={`${item.id}-${item.name}`} className="flex items-center justify-between rounded-2xl bg-sand px-4 py-3">
            <div>
              <p className="font-semibold text-ink">{index + 1}. {item.name}</p>
              <p className="text-xs text-dusk/65">{item.note || 'Avg final / attendance'}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold text-dusk">{item.primary_value}</p>
              <p className="text-xs text-dusk/65">{item.secondary_value ?? 0}% attendance</p>
            </div>
          </div>
        )) : <div className="rounded-2xl bg-sand px-4 py-3 text-sm text-dusk/70">No completed results yet.</div>}
      </div>
    </div>
  )
}
