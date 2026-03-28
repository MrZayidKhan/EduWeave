import { motion } from 'framer-motion'

export default function StatCard({ title, value, helper }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      whileHover={{ y: -4, scale: 1.01 }}
      className="ew-surface relative overflow-hidden p-5"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-aurora via-tide to-coral" />
      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-dusk/55">{title}</p>
      <h3 className="mt-3 font-display text-3xl font-bold text-ink md:text-4xl">{value}</h3>
      {helper ? <p className="mt-2 text-sm text-dusk/70">{helper}</p> : null}
    </motion.div>
  )
}
