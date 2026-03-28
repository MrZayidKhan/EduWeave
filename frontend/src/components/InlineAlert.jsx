import { motion } from 'framer-motion'

const styles = {
  success: 'border-emerald-200/80 bg-emerald-50/85 text-emerald-900',
  error: 'border-rose-200/85 bg-rose-50/88 text-rose-900',
  info: 'border-sky-200/80 bg-sky-50/88 text-sky-900',
}

export default function InlineAlert({ type = 'info', title, message, extra }) {
  if (!message && !extra) return null
  return (
    <motion.div
      initial={{ opacity: 0, y: -8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`relative overflow-hidden rounded-[28px] border px-5 py-4 shadow-glass backdrop-blur ${styles[type]}`}
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-current opacity-45" />
      <div className="pl-3">
        {title ? <p className="font-semibold tracking-[0.02em]">{title}</p> : null}
        {message ? <p className="mt-1 text-sm leading-6 opacity-90">{message}</p> : null}
        {extra ? <div className="mt-3 text-sm">{extra}</div> : null}
      </div>
    </motion.div>
  )
}
