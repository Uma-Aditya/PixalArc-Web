import { useCallback, useEffect, useRef, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import { FilmGrainCanvas } from './components/FilmGrainCanvas'
import { FixedHeader } from './components/Header'
import { Footer } from './components/Footer'
import { MusicPlayerPanel } from './components/MusicPlayerPanel'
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
import { AdminPage } from './pages/AdminPage'

function AppShell() {
  const location = useLocation()
  const stageRef = useRef<HTMLDivElement | null>(null)
  const mainRef = useRef<HTMLElement | null>(null)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const lenisRef = useRef<Lenis | null>(null)

  const [headerVisible, setHeaderVisible] = useState(true)
  const [headerDark, setHeaderDark] = useState(false)
  const [activeSection, setActiveSection] = useState('hero')
  const [playerOpen, setPlayerOpen] = useState(false)
  const [showPreloader, setShowPreloader] = useState(() => location.pathname === '/')

  useEffect(() => {
    const wrapper = mainRef.current
    const content = contentRef.current
    if (!wrapper || !content) return

    const lenis = new Lenis({
      wrapper,
      content,
      duration: 1.15,
      smoothWheel: true,
    })
    lenisRef.current = lenis

    let rafId = 0
    const raf = (time: number) => {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  // Reset scroll to top on every route change
  useEffect(() => {
    const wrapper = mainRef.current
    if (!wrapper) return
    wrapper.scrollTop = 0
    lenisRef.current?.scrollTo(0, { immediate: true })
  }, [location.pathname])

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
      lenisRef.current.scrollTo(0, { duration: 1.1 })
    } else if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [])

  const handleHeaderState = useCallback((visible: boolean, isDark: boolean, section = '') => {
    setHeaderVisible(visible)
    setHeaderDark(isDark)
    setActiveSection(section)
  }, [])

  const handlePreloaderComplete = useCallback(() => {
    setShowPreloader(false)
    if (mainRef.current) {
      mainRef.current.scrollTop = 0
    }
  }, [])

  return (
    <>
      {showPreloader && (
        <PreloaderGate stageRef={stageRef} onComplete={handlePreloaderComplete} />
      )}

      <div ref={stageRef} className="h-dvh w-full">
        <FilmGrainCanvas />

        <FixedHeader
          visible={headerVisible}
          isDarkSurface={headerDark}
          activeSection={activeSection}
          onOpenPlayer={() => setPlayerOpen(true)}
        />

        <MusicPlayerPanel isOpen={playerOpen} onClose={() => setPlayerOpen(false)} />

        <main
          id="swup"
          ref={mainRef}
          className="transition-swup hide-scrollbar lenis h-dvh w-full overflow-y-auto overflow-x-hidden"
        >
          <div ref={contentRef}>
            <Routes>
              <Route
                path="/"
                element={
                  <HomePage
                    scrollContainerRef={mainRef}
                    onHeaderStateChange={handleHeaderState}
                  />
                }
              />
              <Route
                path="/about"
                element={<AboutPage onHeaderStateChange={handleHeaderState} />}
              />
              <Route
                path="/services"
                element={
                  <ServicesPage
                    scrollContainerRef={mainRef}
                    onHeaderStateChange={handleHeaderState}
                  />
                }
              />
              <Route
                path="/work"
                element={
                  <WorkPage
                    scrollContainerRef={mainRef}
                    onHeaderStateChange={handleHeaderState}
                  />
                }
              />
              <Route
                path="/process"
                element={
                  <ProcessPage
                    scrollContainerRef={mainRef}
                    onHeaderStateChange={handleHeaderState}
                  />
                }
              />
              <Route
                path="/blogs"
                element={<BlogPage onHeaderStateChange={handleHeaderState} />}
              />
              <Route
                path="/insights"
                element={<BlogPage onHeaderStateChange={handleHeaderState} />}
              />
              <Route
                path="/blog"
                element={<BlogPage onHeaderStateChange={handleHeaderState} />}
              />
              <Route
                path="/contact"
                element={<ContactPage onHeaderStateChange={handleHeaderState} />}
              />
              <Route
                path="/privacy"
                element={<PrivacyPage onHeaderStateChange={handleHeaderState} />}
              />
              <Route
                path="/terms"
                element={<TermsPage onHeaderStateChange={handleHeaderState} />}
              />
              <Route
                path="/admin"
                element={<AdminPage onHeaderStateChange={handleHeaderState} />}
              />
              <Route
                path="*"
                element={
                  <HomePage
                    scrollContainerRef={mainRef}
                    onHeaderStateChange={handleHeaderState}
                  />
                }
              />
            </Routes>

            {location.pathname !== '/admin' && <Footer onBackToTop={scrollToTop} />}
          </div>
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
