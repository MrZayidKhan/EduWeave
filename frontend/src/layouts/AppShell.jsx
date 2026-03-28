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
    <div className="relative min-h-screen overflow-hidden bg-hero px-4 py-6 md:px-8">
      <motion.div animate={{ x: [0, 18, 0], y: [0, -16, 0], scale: [1, 1.08, 1] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }} className="pointer-events-none absolute left-[-5rem] top-[-4rem] h-60 w-60 rounded-full bg-aurora/20 blur-3xl" />
      <motion.div animate={{ x: [0, -22, 0], y: [0, 20, 0], scale: [1, 1.05, 1] }} transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }} className="pointer-events-none absolute bottom-[-2rem] right-[-2rem] h-72 w-72 rounded-full bg-coral/16 blur-3xl" />
      <motion.div animate={{ x: [0, 10, 0], y: [0, 12, 0] }} transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }} className="pointer-events-none absolute right-[30%] top-[8%] h-40 w-40 rounded-full bg-tide/14 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl gap-6 lg:grid-cols-[310px_1fr]">
        <motion.aside initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} className="relative overflow-hidden rounded-[34px] border border-white/45 bg-[linear-gradient(160deg,rgba(18,34,56,0.96)_0%,rgba(21,61,87,0.95)_48%,rgba(8,143,140,0.9)_100%)] px-6 py-8 text-white shadow-panel backdrop-blur-2xl">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/12 to-transparent" />
          <p className="relative text-sm uppercase tracking-[0.32em] text-white/58">EduWeave</p>
          <h1 className="relative mt-3 font-display text-3xl font-bold leading-tight">Academic flow, woven together.</h1>
          <p className="relative mt-4 text-sm leading-6 text-white/75">Reports, analytics, attendance, and marks in one polished workspace that still feels calm during a live demo.</p>
          <div className="relative mt-8 rounded-[28px] border border-white/12 bg-white/10 p-4 shadow-inner backdrop-blur">
            <p className="text-sm text-white/70">Signed in as</p>
            <p className="mt-1 text-xl font-semibold">{user?.full_name}</p>
            <p className="text-sm capitalize text-white/70">{user?.role}</p>
          </div>
          <nav className="relative mt-8 space-y-2.5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `block rounded-[22px] px-4 py-3 text-sm font-semibold transition duration-200 ${isActive ? 'bg-white text-dusk shadow-glass' : 'bg-white/10 text-white/80 hover:bg-white/20'}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <button onClick={logout} className="relative mt-8 w-full rounded-[22px] border border-white/15 bg-coral px-4 py-3 font-semibold text-white shadow-glass hover:bg-[#dc7e23]">Log out</button>
        </motion.aside>
        <main className="space-y-6">
          <motion.header initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="ew-surface relative overflow-hidden px-6 py-7 md:px-8">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-aurora via-tide to-coral" />
            <p className="text-sm uppercase tracking-[0.25em] text-dusk/55">Role workspace</p>
            <h2 className="mt-2 font-display text-4xl font-bold text-ink md:text-[2.6rem]">{title}</h2>
            <p className="mt-3 max-w-3xl text-dusk/76">{subtitle}</p>
          </motion.header>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }} className="space-y-6">
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  )
}
