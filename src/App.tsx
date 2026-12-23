import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from 'react-router-dom'
import type Lenis from 'lenis'
import { FilmGrainCanvas } from './components/FilmGrainCanvas'
import { FixedHeader } from './components/Header'
import { Footer } from './components/Footer'
import { MusicPlayerPanel } from './components/MusicPlayerPanel'
import { SeoMeta } from './components/SeoMeta'
import { PreloaderGate } from './components/preloader/PreloaderGate'
import { HomePage } from './pages/HomePage'
import { AboutPage } from './pages/AboutPage'
import { ServicesPage } from './pages/ServicesPage'
import { WorkPage } from './pages/WorkPage'
import { ProcessPage } from './pages/ProcessPage'
import { BlogPage } from './pages/BlogPage'
import { ContactPage } from './pages/ContactPage'
import { PrivacyPage } from './pages/PrivacyPage'
import { TermsPage } from './pages/TermsPage'
import { NotFoundPage } from './pages/NotFoundPage'

const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })))

export function AppShell() {
  const location = useLocation()
  const navType = useNavigationType()
  const stageRef = useRef<HTMLDivElement | null>(null)
  const lenisRef = useRef<Lenis | null>(null)

  const [headerVisible, setHeaderVisible] = useState(true)
  const [headerDark, setHeaderDark] = useState(location.pathname === '/process')
  const [activeSection, setActiveSection] = useState(location.pathname === '/' ? 'hero' : '')
  const [playerOpen, setPlayerOpen] = useState(false)
  // Render the intro in the initial SSR markup so it covers the homepage from
  // the first paint, rather than appearing after hydration.
  const [showPreloader, setShowPreloader] = useState(location.pathname === '/')

  // Show the intro again whenever the user navigates back to the homepage.
  useEffect(() => {
    setShowPreloader(location.pathname === '/')
  }, [location.pathname])

  // Lazy-load Lenis smooth scroll on native document scroll after idle
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    let cancelled = false
    let rafId = 0

    const initLenis = async () => {
      const { default: LenisCtor } = await import('lenis')
      if (cancelled) return

      const lenis = new LenisCtor({
        duration: 1.05,
        smoothWheel: true,
        autoResize: true,
      })
      lenisRef.current = lenis

      const raf = (time: number) => {
        lenis.raf(time)
        rafId = requestAnimationFrame(raf)
      }
      rafId = requestAnimationFrame(raf)
    }

    const hasIdle = typeof window.requestIdleCallback === 'function'
    const idleId = hasIdle
      ? window.requestIdleCallback(() => void initLenis(), { timeout: 800 })
      : globalThis.setTimeout(() => void initLenis(), 150)

    return () => {
      cancelled = true
      if (hasIdle && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId as number)
      } else {
        globalThis.clearTimeout(idleId as number)
      }
      cancelAnimationFrame(rafId)
      lenisRef.current?.destroy()
      lenisRef.current = null
    }
  }, [])

  // Native scroll restoration, route reset, and #hash anchor scrolling
  useEffect(() => {
    if (location.hash) {
      const id = decodeURIComponent(location.hash.slice(1))
      const timer = window.setTimeout(() => {
        const target =
          document.getElementById(id) || document.getElementById(`mobile-${id}`)
        if (target) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(target, { offset: -96 })
          } else {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
        }
      }, 60)
      return () => window.clearTimeout(timer)
    }

    if (navType !== 'POP') {
      window.scrollTo({ top: 0, behavior: 'auto' })
      lenisRef.current?.scrollTo(0, { immediate: true })
    }
  }, [location.pathname, location.hash, navType])

  // Global 'm' and 'Escape' keyboard shortcuts for Music Player
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
      if (e.key === 'Escape') {
        setPlayerOpen(false)
      } else if (!isTyping && (e.key === 'm' || e.key === 'M')) {
        setPlayerOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const scrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 0.9 })
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [])

  const handleHeaderState = useCallback((visible: boolean, isDark: boolean, section = '') => {
    setHeaderVisible(visible)
    setHeaderDark(isDark)
    setActiveSection(section)
  }, [])

  const handlePreloaderComplete = useCallback(() => {
    setShowPreloader(false)
  }, [])

  return (
    <>
      <SeoMeta />
      {showPreloader && (
        <PreloaderGate stageRef={stageRef} onComplete={handlePreloaderComplete} />
      )}

      <div ref={stageRef} className="min-h-dvh w-full">
        <FilmGrainCanvas />

        <FixedHeader
          visible={headerVisible}
          isDarkSurface={headerDark}
          activeSection={activeSection}
          onOpenPlayer={() => setPlayerOpen(true)}
        />

        <MusicPlayerPanel isOpen={playerOpen} onClose={() => setPlayerOpen(false)} />

        <main id="swup" className="min-h-dvh w-full">
          <Routes>
            <Route path="/" element={<HomePage onHeaderStateChange={handleHeaderState} />} />
            <Route path="/about" element={<AboutPage onHeaderStateChange={handleHeaderState} />} />
            <Route
              path="/services"
              element={<ServicesPage onHeaderStateChange={handleHeaderState} />}
            />
            <Route path="/work" element={<WorkPage onHeaderStateChange={handleHeaderState} />} />
            <Route
              path="/process"
              element={<ProcessPage onHeaderStateChange={handleHeaderState} />}
            />
            <Route path="/blogs" element={<BlogPage onHeaderStateChange={handleHeaderState} />} />
            <Route
              path="/blogs/:slug"
              element={<BlogPage onHeaderStateChange={handleHeaderState} />}
            />
            <Route path="/insights" element={<Navigate to="/blogs" replace />} />
            <Route path="/blog" element={<Navigate to="/blogs" replace />} />
            <Route
              path="/contact"
              element={<ContactPage onHeaderStateChange={handleHeaderState} />}
            />
            <Route
              path="/privacy"
              element={<PrivacyPage onHeaderStateChange={handleHeaderState} />}
            />
            <Route path="/terms" element={<TermsPage onHeaderStateChange={handleHeaderState} />} />
            <Route
              path="/admin"
              element={
                <Suspense fallback={<div className="min-h-dvh bg-[#FFFFFF]" aria-busy="true" />}>
                  <AdminPage onHeaderStateChange={handleHeaderState} />
                </Suspense>
              }
            />
            <Route path="*" element={<NotFoundPage onHeaderStateChange={handleHeaderState} />} />
          </Routes>

          {location.pathname !== '/admin' && <Footer onBackToTop={scrollToTop} />}
        </main>
      </div>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}
