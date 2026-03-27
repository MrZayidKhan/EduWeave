import { motion } from 'framer-motion'

export default function Panel({ title, subtitle, children }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-[28px] border border-white/60 bg-white/85 p-6 shadow-panel backdrop-blur"
    >
      <div className="mb-5 flex flex-col gap-1">
        <h2 className="font-display text-2xl font-semibold text-ink">{title}</h2>
        {subtitle ? <p className="text-sm text-dusk/70">{subtitle}</p> : null}
      </div>
      {children}
    </motion.section>
  )
}
