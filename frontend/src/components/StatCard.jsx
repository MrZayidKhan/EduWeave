import { motion } from 'framer-motion'

export default function StatCard({ title, value, helper }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="rounded-3xl border border-white/60 bg-white/80 p-5 shadow-panel backdrop-blur"
    >
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-dusk/60">{title}</p>
      <h3 className="mt-3 font-display text-3xl font-bold text-ink">{value}</h3>
      {helper ? <p className="mt-2 text-sm text-dusk/70">{helper}</p> : null}
    </motion.div>
  )
}
