import { motion } from 'framer-motion'

const styles = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  error: 'border-red-200 bg-red-50 text-red-700',
  info: 'border-sky-200 bg-sky-50 text-sky-800',
}

export default function InlineAlert({ type = 'info', title, message, extra }) {
  if (!message && !extra) return null
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-3xl border px-5 py-4 ${styles[type]}`}
    >
      {title ? <p className="font-semibold">{title}</p> : null}
      {message ? <p className="mt-1 text-sm leading-6">{message}</p> : null}
      {extra ? <div className="mt-3 text-sm">{extra}</div> : null}
    </motion.div>
  )
}
