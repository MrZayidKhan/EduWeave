import { motion } from 'framer-motion'
import { NavLink } from 'react-router-dom'

import { useAuth } from '../hooks/useAuth'

const navByRole = {
  student: [{ to: '/student', label: 'Dashboard' }],
  faculty: [
    { to: '/faculty/attendance', label: 'Attendance' },
    { to: '/faculty/marks', label: 'Marks' },
    { to: '/faculty/analytics', label: 'Analytics' },
  ],
  hod: [
    { to: '/hod', label: 'Assignments' },
    { to: '/hod/analytics', label: 'Analytics' },
  ],
  admin: [
    { to: '/admin', label: 'Users' },
    { to: '/admin/analytics', label: 'Analytics' },
  ],
}

export default function AppShell({ title, subtitle, children }) {
  const { user, logout } = useAuth()
  const navItems = navByRole[user?.role] || []

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(15,118,110,0.18),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(249,115,22,0.14),transparent_28%),linear-gradient(160deg,#f7f3ea_0%,#fbfaf6_52%,#eef6f1_100%)] px-4 py-6 md:px-8">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[300px_1fr]">
        <motion.aside initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="rounded-[32px] border border-white/70 bg-gradient-to-br from-dusk via-[#15344d] to-[#0b1f31] px-6 py-8 text-white shadow-panel">
          <p className="text-sm uppercase tracking-[0.32em] text-white/60">EduWeave</p>
          <h1 className="mt-3 font-display text-3xl font-bold leading-tight">Academic flow, woven together.</h1>
          <p className="mt-4 text-sm leading-6 text-white/72">Sharper workflows, stronger feedback, and cleaner academic operations.</p>
          <div className="mt-8 rounded-3xl border border-white/10 bg-white/10 p-4">
            <p className="text-sm text-white/70">Signed in as</p>
            <p className="mt-1 text-xl font-semibold">{user?.full_name}</p>
            <p className="text-sm capitalize text-white/70">{user?.role}</p>
          </div>
          <nav className="mt-8 space-y-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `block rounded-2xl px-4 py-3 text-sm font-semibold transition ${isActive ? 'bg-white text-dusk shadow-sm' : 'bg-white/5 text-white/82 hover:bg-white/12'}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <button onClick={logout} className="mt-8 w-full rounded-2xl bg-coral px-4 py-3 font-semibold text-white transition hover:bg-orange-500">Log out</button>
        </motion.aside>
        <main className="space-y-6">
          <motion.header initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-[32px] border border-white/70 bg-white/82 px-6 py-7 shadow-panel backdrop-blur">
            <p className="text-sm uppercase tracking-[0.25em] text-dusk/60">Role workspace</p>
            <h2 className="mt-2 font-display text-4xl font-bold text-ink">{title}</h2>
            <p className="mt-3 max-w-3xl text-dusk/75">{subtitle}</p>
          </motion.header>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="space-y-6">
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  )
}
