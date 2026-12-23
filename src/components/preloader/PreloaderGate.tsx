import { useCallback, useRef, useState } from 'react'
import gsap from 'gsap'
import LogoAnimation from './LogoAnimation.jsx'

interface PreloaderGateProps {
  stageRef: React.RefObject<HTMLDivElement | null>
  onComplete: () => void
}

export function PreloaderGate({ stageRef, onComplete }: PreloaderGateProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null)
  const ringRef = useRef<HTMLDivElement | null>(null)
  const closingRef = useRef(false)
  const [unmounted, setUnmounted] = useState(false)
  const [isRevealing, setIsRevealing] = useState(false)

  const triggerIrisExit = useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true
    setIsRevealing(true)

    const overlay = overlayRef.current
    const stage = stageRef.current
    const ring = ringRef.current
    const scroller = document.getElementById('swup')
    if (scroller) {
      scroller.scrollTop = 0
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!overlay || !stage || prefersReduced) {
      if (overlay) {
        overlay.style.visibility = 'hidden'
        overlay.style.opacity = '0'
        overlay.style.display = 'none'
      }
      if (ring) {
        ring.style.opacity = '0'
        ring.style.display = 'none'
      }
      if (stage) {
        stage.style.clipPath = ''
        stage.style.position = ''
        stage.style.inset = ''
        stage.style.zIndex = ''
        stage.style.pointerEvents = ''
      }
      setUnmounted(true)
      onComplete()
      return
    }

    // Measure the exact live coordinates of the final yellow slashed dot
    const dotEl = overlay.querySelector('[data-preloader-dot="true"]') as HTMLElement | null
    const vw = window.innerWidth
    const vh = window.innerHeight
    let cx = vw * 0.5
    let cy = vh * 0.5
    let startR = 16

    if (dotEl) {
      const rect = dotEl.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        cx = rect.left + rect.width / 2
        cy = rect.top + rect.height / 2
        startR = rect.width * 0.46
      }
    }

    // Guarantee coverage of all four viewport corners from (cx, cy)
    const maxRadius =
      Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy)) + 8

    // Disable expensive backdrop-filter on the header during the iris reveal
    document.documentElement.setAttribute('data-iris-active', 'true')

    // Place the already-rendered homepage stage above the preloader, clipped to 0px at (cx, cy)
    stage.style.position = 'fixed'
    stage.style.inset = '0'
    stage.style.zIndex = '510'
    stage.style.pointerEvents = 'none'
    stage.style.willChange = 'clip-path'
    stage.style.transform = 'translateZ(0)'
    stage.style.clipPath = `circle(0px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`

    // Subtle parallax settle on the revealed hero inside the iris
    const heroEl = document.getElementById('hero')
    if (heroEl) {
      gsap.fromTo(
        heroEl,
        { scale: 1.04 },
        {
          scale: 1,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      )
    }

    // Position the yellow iris-edge ring at (cx, cy) using GPU transform (zero width/height layout thrash)
    if (ring) {
      ring.style.left = `${cx.toFixed(1)}px`
      ring.style.top = `${cy.toFixed(1)}px`
      ring.style.width = `${(startR * 2).toFixed(1)}px`
      ring.style.height = `${(startR * 2).toFixed(1)}px`
      ring.style.transform = 'translate(-50%, -50%) scale(1)'
      ring.style.opacity = '1'
    }

    const irisState = { r: 0 }

    gsap.to(irisState, {
      r: maxRadius,
      duration: 0.85,
      ease: 'power3.inOut',
      onUpdate: () => {
        const radius = irisState.r
        stage.style.clipPath = `circle(${radius.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`
        if (ring) {
          const scale = Math.max(1, radius / Math.max(1, startR))
          ring.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(3)})`
          const ringAlpha = Math.max(0, 1 - radius / (maxRadius * 0.55))
          ring.style.opacity = ringAlpha.toFixed(3)
        }
      },
      onComplete: () => {
        // Hide the preloader overlay synchronously before dropping the stage's
        // z-index/position so React's async unmount can never flash the preloader back on top.
        overlay.style.visibility = 'hidden'
        overlay.style.opacity = '0'
        overlay.style.display = 'none'
        if (ring) {
          ring.style.opacity = '0'
          ring.style.display = 'none'
        }
        stage.style.clipPath = ''
        stage.style.willChange = ''
        stage.style.transform = ''
        stage.style.position = ''
        stage.style.inset = ''
        stage.style.zIndex = ''
        stage.style.pointerEvents = ''
        document.documentElement.removeAttribute('data-iris-active')
        setUnmounted(true)
        onComplete()
      },
    })
  }, [stageRef, onComplete])

  if (unmounted) return null

  return (
    <>
      <div
        ref={overlayRef}
        className={`preloader-overlay ${isRevealing ? 'pointer-events-none' : ''}`}
      >
        <LogoAnimation onComplete={triggerIrisExit} paused={isRevealing} />
        {!isRevealing && (
          <button
            type="button"
            onClick={triggerIrisExit}
            className="fixed bottom-6 right-6 z-[520] min-h-[44px] px-4 py-2 rounded-[4px] bg-[#FFFFFF]/10 hover:bg-[#FFD83D] text-[#FFFFFF] hover:text-[#11110F] text-xs uppercase tracking-widest backdrop-blur-sm border border-[#FFFFFF]/15 transition-colors cursor-pointer"
          >
            Skip intro →
          </button>
        )}
      </div>

      {/* Seamless yellow iris-edge ring bridging the final dot into the circular portal */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed z-[515] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[#ffe100] shadow-[0_0_24px_rgba(255,225,0,0.45)] opacity-0"
      />
    </>
  )
}
