import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Wipe, { useWipe } from './components/fx/Wipe'
import Layout from './components/Layout'
import { PageLoader } from './components/ui'
import ErrorBoundary from './components/ErrorBoundary'

const Landing = lazy(() => import('./pages/Landing'))
const Discover = lazy(() => import('./pages/Discover'))
const Profile = lazy(() => import('./pages/Profile'))
const Explorer = lazy(() => import('./pages/Explorer'))
const Category = lazy(() => import('./pages/Category'))
const Career = lazy(() => import('./pages/Career'))
const Compare = lazy(() => import('./pages/Compare'))
const TryHub = lazy(() => import('./pages/TryHub'))
const Mission = lazy(() => import('./pages/Mission'))
const Journey = lazy(() => import('./pages/Journey'))
const Stories = lazy(() => import('./pages/Stories'))
const About = lazy(() => import('./pages/About'))
const Auth = lazy(() => import('./pages/Auth'))
const Legal = lazy(() => import('./pages/Legal'))
const NotFound = lazy(() => import('./pages/NotFound'))

export default function App() {
  const { location, phase } = useWipe()
  const top = location.pathname.split('/')[1] ?? ''
  const key = top === 'journey' ? 'journey' : location.pathname
  return (
    <Layout pathname={location.pathname}>
      <Wipe phase={phase} seed={location.pathname.length} />
      <ErrorBoundary resetKey={location.pathname}>
          <Suspense fallback={<PageLoader />} key={key}>
            <Routes location={location}>
              <Route path="/" element={<Landing />} />
              <Route path="/discover" element={<Discover />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/profile/:id" element={<Profile />} />
              <Route path="/careers" element={<Explorer />} />
              <Route path="/careers/c/:category" element={<Category />} />
              <Route path="/careers/:slug" element={<Career />} />
              <Route path="/compare" element={<Compare />} />
              <Route path="/try" element={<TryHub />} />
              <Route path="/try/:missionId" element={<Mission />} />
              <Route path="/journey/*" element={<Journey />} />
              <Route path="/stories" element={<Stories />} />
              <Route path="/about" element={<About />} />
              <Route path="/signin" element={<Auth mode="signin" />} />
              <Route path="/signup" element={<Auth mode="signup" />} />
              <Route path="/reset" element={<Auth mode="reset" />} />
              <Route path="/update-password" element={<Auth mode="update" />} />
              <Route path="/privacy" element={<Legal kind="privacy" />} />
              <Route path="/terms" element={<Legal kind="terms" />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
      </ErrorBoundary>
    </Layout>
  )
}
