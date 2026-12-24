import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useLocation, useNavigate, type NavigateOptions, type To } from 'react-router-dom'
import gsap from 'gsap'

export type StripDirection = 'alternating' | 'left' | 'right'
export type StripExitDirection = 'opposite' | 'same' | 'alternating' | 'left' | 'right'

export interface PageTransitionConfig {
  /** Number of equal horizontal strips spanning the viewport (default: 8). */
  stripCount?: number
  /** Single solid color or array of solid colors cycled across strips. */
  colors?: string | string[]
  /** Slide duration (ms) per strip for both enter and exit (default: 360). */
  duration?: number
  /** Optional override for enter slide duration (ms) per strip. */
  inDuration?: number
  /** Optional override for exit slide duration (ms) per strip. */
  outDuration?: number
  /** Stagger delay (ms) between consecutive strips (default: 40). */
  stagger?: number
  /** Brief hold (ms) while the next page renders beneath the strips (default: 100). */
  pauseDuration?: number
  /** Entry direction for strips (default: 'alternating'). */
  direction?: StripDirection
  /** Exit direction relative to entry (default: 'opposite'). */
  exitDirection?: StripExitDirection
  /** GSAP easing string for smooth fluid motion (default: 'power4.inOut'). */
  easing?: string
  /** Stacking layer above all page content (default: 10000). */
  zIndex?: number
  /** Disable transition globally when false (default: true). */
  enabled?: boolean
}

interface PageTransitionContextValue {
  isTransitioning: boolean
  navigateWithTransition: (to: To, options?: NavigateOptions) => void
}

const DEFAULT_CONFIG: Required<Omit<PageTransitionConfig, 'inDuration' | 'outDuration'>> = {
  stripCount: 8,
  // Alternating solid obsidian & matte charcoal keep the 8-strip wave legible on both light and dark sections.
  colors: ['#11110F', '#181815'],
  // Per-strip timing: 360ms slide + (7 * 40ms) stagger = 640ms in + 100ms hold + 640ms out = 1.38s total.
  duration: 360,
  stagger: 40,
  pauseDuration: 100,
  direction: 'alternating',
  exitDirection: 'opposite',
  easing: 'power4.inOut',
  zIndex: 10000,
  enabled: true,
}

const PageTransitionContext = createContext<PageTransitionContextValue | null>(null)

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function getEntryXPercent(index: number, direction: StripDirection): number {
  if (direction === 'left') return -101
  if (direction === 'right') return 101
  return index % 2 === 0 ? -101 : 101
}

function getExitXPercent(
  index: number,
  entryXPercent: number,
  exitDirection: StripExitDirection
): number {
  if (exitDirection === 'left') return -101
  if (exitDirection === 'right') return 101
  if (exitDirection === 'same') return entryXPercent
  if (exitDirection === 'alternating') return index % 2 === 0 ? 101 : -101
  // 'opposite': continue fluidly across the screen
  return entryXPercent < 0 ? 101 : -101
}

function normalizePath(path: string): string {
  if (!path || path === '/') return '/'
  return path.replace(/\/+$/, '') || '/'
}

function resolveToUrl(to: To): { pathname: string; search: string; hash: string } | null {
  try {
    const raw =
      typeof to === 'string'
        ? to
        : `${to.pathname ?? ''}${to.search ?? ''}${to.hash ?? ''}`
    const parsed = new URL(raw, window.location.origin)
    return {
      pathname: normalizePath(parsed.pathname),
      search: parsed.search,
      hash: parsed.hash,
    }
  } catch {
    return null
  }
}

export function PageTransitionProvider({
  children,
  stripCount = DEFAULT_CONFIG.stripCount,
  colors = DEFAULT_CONFIG.colors,
  duration = DEFAULT_CONFIG.duration,
  inDuration,
  outDuration,
  stagger = DEFAULT_CONFIG.stagger,
  pauseDuration = DEFAULT_CONFIG.pauseDuration,
  direction = DEFAULT_CONFIG.direction,
  exitDirection = DEFAULT_CONFIG.exitDirection,
  easing = DEFAULT_CONFIG.easing,
  zIndex = DEFAULT_CONFIG.zIndex,
  enabled = DEFAULT_CONFIG.enabled,
}: PageTransitionConfig & { children: ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()

  const safeStripCount = Math.max(1, Math.round(stripCount))
  const palette = useMemo(
    () => (Array.isArray(colors) && colors.length > 0 ? colors : [typeof colors === 'string' ? colors : '#11110F']),
    [colors]
  )
  const enterSec = Math.max(0.05, (inDuration ?? duration) / 1000)
  const exitSec = Math.max(0.05, (outDuration ?? duration) / 1000)
  const staggerSec = Math.max(0, stagger / 1000)
  const pauseMs = Math.max(0, pauseDuration)

  const overlayRef = useRef<HTMLDivElement | null>(null)
  const stripRefs = useRef<(HTMLDivElement | null)[]>([])
  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  const pauseTimerRef = useRef<number | null>(null)
  const isTransitioningRef = useRef(false)
  const locationRef = useRef(location)
  const [isTransitioning, setIsTransitioning] = useState(false)

  useEffect(() => {
    locationRef.current = location
  }, [location])

  const cleanupOverlay = useCallback(() => {
    if (pauseTimerRef.current !== null) {
      window.clearTimeout(pauseTimerRef.current)
      pauseTimerRef.current = null
    }
    if (timelineRef.current) {
      timelineRef.current.kill()
      timelineRef.current = null
    }
    const overlay = overlayRef.current
    if (overlay) {
      overlay.style.visibility = 'hidden'
      overlay.style.pointerEvents = 'none'
    }
    document.documentElement.removeAttribute('data-page-transitioning')
    isTransitioningRef.current = false
    setIsTransitioning(false)
  }, [])

  useEffect(() => {
    return () => {
      cleanupOverlay()
    }
  }, [cleanupOverlay])

  // Keep stripRefs array bounded and seed initial off-screen positions via GSAP (never overwritten by React re-renders).
  useEffect(() => {
    stripRefs.current = stripRefs.current.slice(0, safeStripCount)
    if (isTransitioningRef.current) return
    stripRefs.current.forEach((strip, idx) => {
      if (!strip) return
      gsap.set(strip, {
        xPercent: getEntryXPercent(idx, direction),
        force3D: true,
      })
    })
  }, [direction, safeStripCount])

  const navigateWithTransition = useCallback(
    (to: To, options?: NavigateOptions) => {
      // Block repeated triggers while a transition is active.
      if (isTransitioningRef.current) return

      const target = resolveToUrl(to)
      const current = locationRef.current
      if (
        target &&
        target.pathname === normalizePath(current.pathname) &&
        target.search === current.search &&
        target.hash === current.hash
      ) {
        return
      }

      if (!enabled || prefersReducedMotion()) {
        navigate(to, options)
        return
      }

      const overlay = overlayRef.current
      const strips = stripRefs.current.slice(0, safeStripCount).filter((el): el is HTMLDivElement => el !== null)
      if (!overlay || strips.length === 0) {
        navigate(to, options)
        return
      }

      isTransitioningRef.current = true
      setIsTransitioning(true)
      document.documentElement.setAttribute('data-page-transitioning', 'true')

      // Lock pointer interaction and show the fixed overlay above all page content.
      overlay.style.visibility = 'visible'
      overlay.style.pointerEvents = 'auto'

      const entryPositions = strips.map((_, idx) => getEntryXPercent(idx, direction))
      const exitPositions = strips.map((__, idx) =>
        getExitXPercent(idx, entryPositions[idx], exitDirection)
      )

      // Reset every strip cleanly off-screen on its entry edge before starting.
      strips.forEach((strip, idx) => {
        gsap.set(strip, {
          xPercent: entryPositions[idx],
          force3D: true,
        })
      })

      const startExit = () => {
        // Wait two animation frames so the newly navigated page has rendered beneath the solid cover.
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (!overlayRef.current) {
              cleanupOverlay()
              return
            }
            const exitTl = gsap.timeline({
              onComplete: cleanupOverlay,
            })
            timelineRef.current = exitTl

            strips.forEach((strip, idx) => {
              exitTl.to(
                strip,
                {
                  xPercent: exitPositions[idx],
                  duration: exitSec,
                  ease: easing,
                  force3D: true,
                },
                idx * staggerSec
              )
            })
          })
        })
      }

      const enterTl = gsap.timeline({
        onComplete: () => {
          // Fully covered: perform navigation now.
          navigate(to, options)
          pauseTimerRef.current = window.setTimeout(() => {
            pauseTimerRef.current = null
            startExit()
          }, pauseMs)
        },
      })
      timelineRef.current = enterTl

      strips.forEach((strip, idx) => {
        enterTl.to(
          strip,
          {
            xPercent: 0,
            duration: enterSec,
            ease: easing,
            force3D: true,
          },
          idx * staggerSec
        )
      })
    },
    [
      cleanupOverlay,
      direction,
      easing,
      enabled,
      enterSec,
      exitDirection,
      exitSec,
      navigate,
      pauseMs,
      safeStripCount,
      staggerSec,
    ]
  )

  // Global capture-phase interception for all internal navigation links.
  useEffect(() => {
    const onDocumentClick = (e: MouseEvent) => {
      const targetEl = e.target as Element | null
      const anchor = targetEl?.closest?.('a') as HTMLAnchorElement | null
      if (!anchor) return

      // Allow opt-out on individual links if needed.
      if (anchor.hasAttribute('data-no-transition')) return

      // Ignore non-primary clicks and modifier clicks (open in new tab/window).
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return

      // Ignore downloads or links opening in another browsing context.
      if (anchor.hasAttribute('download')) return
      const targetAttr = anchor.getAttribute('target')
      if (targetAttr && targetAttr !== '_self') return

      const rawHref = anchor.getAttribute('href')
      if (
        !rawHref ||
        rawHref.startsWith('#') ||
        rawHref.startsWith('mailto:') ||
        rawHref.startsWith('tel:') ||
        rawHref.startsWith('javascript:')
      ) {
        return
      }

      let url: URL
      try {
        url = new URL(anchor.href, window.location.href)
      } catch {
        return
      }

      // Only intercept same-origin internal navigation links.
      if (url.origin !== window.location.origin) return

      // Skip already-running transition clicks immediately and completely.
      if (isTransitioningRef.current) {
        e.preventDefault()
        e.stopPropagation()
        return
      }

      if (!enabled || prefersReducedMotion()) return

      const current = locationRef.current
      const nextPath = normalizePath(url.pathname)
      const currPath = normalizePath(current.pathname)

      // Skip redundant transitions when clicking the link for the current page.
      if (nextPath === currPath && url.search === current.search) {
        return
      }

      // Cancel default instant navigation while letting UI handlers (e.g. closing mobile menu) run.
      e.preventDefault()
      navigateWithTransition(`${url.pathname}${url.search}${url.hash}`)
    }

    document.addEventListener('click', onDocumentClick, true)
    return () => {
      document.removeEventListener('click', onDocumentClick, true)
    }
  }, [enabled, navigateWithTransition])

  const contextValue = useMemo<PageTransitionContextValue>(
    () => ({ isTransitioning, navigateWithTransition }),
    [isTransitioning, navigateWithTransition]
  )

  return (
    <PageTransitionContext.Provider value={contextValue}>
      {children}

      {/* Fixed full-viewport horizontal strip transition overlay */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        role="presentation"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex,
          overflow: 'hidden',
          visibility: 'hidden',
          pointerEvents: 'none',
          touchAction: 'none',
          userSelect: 'none',
          contain: 'layout paint size',
        }}
      >
        {Array.from({ length: safeStripCount }).map((_, idx) => {
          const isLast = idx === safeStripCount - 1
          const topPct = (idx / safeStripCount) * 100
          const stripHeightPct = 100 / safeStripCount
          const bgColor = palette[idx % palette.length]

          return (
            <div
              key={idx}
              ref={(el) => {
                stripRefs.current[idx] = el
              }}
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: `${topPct}%`,
                // +2px overlap prevents subpixel seams on fractional viewports or high-DPI scaling.
                ...(isLast ? { bottom: 0 } : { height: `calc(${stripHeightPct}% + 2px)` }),
                backgroundColor: bgColor,
                willChange: 'transform',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            />
          )
        })}
      </div>
    </PageTransitionContext.Provider>
  )
}

export function usePageTransition(): PageTransitionContextValue {
  const ctx = useContext(PageTransitionContext)
  if (!ctx) {
    throw new Error('usePageTransition must be used within a PageTransitionProvider')
  }
  return ctx
}
