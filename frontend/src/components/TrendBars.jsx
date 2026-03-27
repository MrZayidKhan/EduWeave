import { motion } from 'framer-motion'

export default function TrendBars({ title, items, colorClass = 'bg-dusk' }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-dusk/10 bg-sand p-5">
      <h3 className="font-display text-xl font-semibold text-ink">{title}</h3>
      <div className="mt-5 space-y-4">
        {items.map((item) => (
          <div key={item.label}>
            <div className="mb-1 flex items-center justify-between text-sm text-dusk/75">
              <span>{item.label}</span>
              <span>{item.value}</span>
            </div>
            <div className="h-3 rounded-full bg-white">
              <div className={`h-3 rounded-full ${colorClass}`} style={{ width: `${Math.min(100, Number(item.value) || 0)}%` }} />
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}
