import { lazy, Suspense } from 'react'
import { NavLink, Route, Routes } from 'react-router-dom'
import { LayoutDashboard, Telescope, Target, LineChart, NotebookPen, Sparkles, Settings } from 'lucide-react'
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
    <div className="mx-auto max-w-7xl lg:grid lg:grid-cols-[220px_1fr] lg:gap-8 lg:px-5">
      <nav aria-label="My Journey" className="sticky top-16 z-20 border-b-2 border-ink bg-bg/95 backdrop-blur lg:top-24 lg:h-fit lg:border-0 lg:bg-transparent lg:pt-10">
        <p className="hidden px-3 pb-3 font-mono text-[11px] uppercase tracking-[.2em] text-muted lg:block">My Journey</p>
        <ul className="flex gap-1 overflow-x-auto px-4 py-2 lg:flex-col lg:px-0 lg:py-0">
          {NAV.map((n) => (
            <li key={n.to} className="shrink-0">
              <NavLink to={n.to} end={n.end} className={({ isActive }) => cx('flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors', isActive ? 'bg-ink text-bg' : 'text-muted hover:bg-soft hover:text-ink')}>
                <n.icon size={17} aria-hidden /> {n.label}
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
