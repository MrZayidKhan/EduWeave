import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

import { useAuth } from '../hooks/useAuth'

const quickLogins = [
  { role: 'Admin', email: 'admin@eduweave.com', password: 'Admin@123', path: '/admin' },
  { role: 'HOD', email: 'csehod@example.com', password: 'hod@123', path: '/hod' },
  { role: 'Faculty', email: 'arjuncse@example.com', password: 'Faculty@123', path: '/faculty/attendance' },
  { role: 'Student', email: 'studentaaravcse@example.com', password: 'Student@123', path: '/student' },
]

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [selectedRole, setSelectedRole] = useState('Admin')
  const selected = quickLogins.find((item) => item.role === selectedRole) || quickLogins[0]
  const [email, setEmail] = useState(selected.email)
  const [password, setPassword] = useState(selected.password)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const cards = useMemo(() => ['Rule-backed academic workflows', 'Cleaner role-based operations', 'Bulk upload and analytics enabled'], [])

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await login(email, password)
      const match = quickLogins.find((item) => item.email === email) || selected
      navigate(match.path)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-hero px-4 py-8 md:px-10">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <motion.section initial={{ opacity: 0, x: -28 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45 }} className="rounded-[36px] border border-white/50 bg-dusk p-8 text-white shadow-panel md:p-10">
          <p className="text-sm uppercase tracking-[0.4em] text-white/60">EduWeave</p>
          <h1 className="mt-4 max-w-xl font-display text-5xl font-bold leading-tight">College academics with rules enforced, not guessed.</h1>
          <div className="mt-10 grid gap-4 md:grid-cols-3">{cards.map((card) => <div key={card} className="rounded-3xl bg-white/10 p-5 text-sm leading-6 text-white/80 backdrop-blur">{card}</div>)}</div>
        </motion.section>
        <motion.section initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45 }} className="rounded-[36px] border border-white/60 bg-white/80 p-8 shadow-panel backdrop-blur">
          <p className="text-sm uppercase tracking-[0.3em] text-dusk/60">Quick login</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-ink">Choose a role and sign in</h2>
          <div className="mt-6 grid gap-3">
            <select className="ew-input" value={selectedRole} onChange={(e) => { const next = quickLogins.find((item) => item.role === e.target.value); setSelectedRole(e.target.value); setEmail(next.email); setPassword(next.password) }}>
              {quickLogins.map((item) => <option key={item.role} value={item.role}>{item.role}</option>)}
            </select>
          </div>
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="login-email">Email address</label>
            <input id="login-email" autoComplete="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="ew-input" />
            <label className="sr-only" htmlFor="login-password">Password</label>
            <input id="login-password" autoComplete="current-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="ew-input" />
            {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}
            <button disabled={submitting} className="ew-btn-primary w-full">{submitting ? 'Signing in...' : 'Login'}</button>
          </form>
        </motion.section>
      </div>
    </div>
  )
}
