import { motion } from 'framer-motion'

export default function Panel({ title, subtitle, children }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="ew-surface overflow-hidden p-6 md:p-7"
    >
      <div className="mb-5 flex flex-col gap-2 border-b border-dusk/8 pb-4">
        <span className="ew-badge w-fit">Workspace Block</span>
        <h2 className="font-display text-2xl font-semibold text-ink md:text-[2rem]">{title}</h2>
        {subtitle ? <p className="max-w-3xl text-sm leading-6 text-dusk/72">{subtitle}</p> : null}
      </div>
      {children}
    </motion.section>
  )
}
