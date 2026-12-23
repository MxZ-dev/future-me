import { lazy, Suspense } from 'react'
import { NavLink, Route, Routes } from 'react-router-dom'
import { LayoutDashboard, Telescope, Target, LineChart, NotebookPen, Sparkles, Settings } from 'lucide-react'
import { motion } from 'motion/react'
import { PageLoader, cx } from '../components/ui'
import Dashboard from './journey/Dashboard'
import NotFound from './NotFound'

const Vision = lazy(() => import('./journey/Vision'))
const Goals = lazy(() => import('./journey/Goals'))
const Progress = lazy(() => import('./journey/Progress'))
const Reflections = lazy(() => import('./journey/Reflections'))
const AI = lazy(() => import('./journey/AI'))
const SettingsPage = lazy(() => import('./journey/Settings'))

const NAV = [
  { to: '/journey', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/journey/vision', label: 'Vision', icon: Telescope },
  { to: '/journey/goals', label: 'Goals', icon: Target },
  { to: '/journey/progress', label: 'Progress', icon: LineChart },
  { to: '/journey/reflections', label: 'Reflections', icon: NotebookPen },
  { to: '/journey/ai', label: 'AI', icon: Sparkles },
  { to: '/journey/settings', label: 'Settings', icon: Settings },
]

export default function Journey() {
  return (
    <div className="mx-auto max-w-[1440px] lg:grid lg:grid-cols-[200px_1fr] lg:gap-g4 lg:px-10">
      <nav aria-label="My Journey" className="sticky top-[76px] z-20 mx-2 overflow-clip rounded-full bg-bg shadow-[0_10px_24px_-18px_rgb(6_19_31/.5)] mt-2 lg:top-24 lg:mx-0 lg:mt-10 lg:h-fit lg:rounded-none lg:shadow-none">
        <ul className="flex gap-1 overflow-x-auto px-3 py-1.5 [scrollbar-width:none] lg:flex-col lg:p-0">
          {NAV.map((n) => (
            <li key={n.to} className="shrink-0">
              <NavLink to={n.to} end={n.end} className={({ isActive }) => cx('relative flex items-center gap-2.5 min-h-11 rounded-md px-3 font-semibold transition-colors', isActive ? 'text-bg' : 'text-muted hover:bg-soft hover:text-ink')}>
                {({ isActive }) => (<>
                  {isActive && <motion.span layoutId="journey-pill" className="absolute inset-0 rounded-md bg-ink" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                  <n.icon size={17} aria-hidden className="relative" /> <span className="relative">{n.label}</span>
                </>)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="min-w-0">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="vision" element={<Vision />} />
            <Route path="goals" element={<Goals />} />
            <Route path="progress" element={<Progress />} />
            <Route path="roadmap" element={<Progress />} />
            <Route path="reflections" element={<Reflections />} />
            <Route path="ai" element={<AI />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </div>
    </div>
  )
}
