import { useCallback, useRef, useState } from 'react'
import gsap from 'gsap'
import LogoAnimation from './LogoAnimation.jsx'

interface PreloaderGateProps {
  onComplete: () => void
}

export function PreloaderGate({ onComplete }: PreloaderGateProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null)
  const closingRef = useRef(false)
  const [unmounted, setUnmounted] = useState(false)

  const triggerClose = useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true

    const el = overlayRef.current
    const scroller = document.getElementById('swup')
    if (scroller) {
      scroller.scrollTop = 0
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!el || prefersReduced) {
      setUnmounted(true)
      onComplete()
      return
    }

    // Parallax zoom-in reveal on the homepage behind the preloader
    const heroEl = document.getElementById('hero')
    const heroCards = document.querySelector('.hero-cards-wrap')

    if (heroEl) {
      gsap.fromTo(
        heroEl,
        { scale: 1.12, y: 48 },
        {
          scale: 1,
          y: 0,
          duration: 1.05,
          ease: 'power4.out',
          clearProps: 'transform',
        }
      )
    }
    if (heroCards) {
      gsap.fromTo(
        heroCards,
        { y: 90 },
        {
          y: 0,
          duration: 1.15,
          ease: 'power4.out',
          clearProps: 'transform',
        }
      )
    }

    // Zoom-out & close preloader overlay
    gsap.to(el, {
      scale: 0.84,
      opacity: 0,
      borderRadius: '24px',
      filter: 'blur(6px)',
      duration: 0.9,
      ease: 'power4.inOut',
      onComplete: () => {
        setUnmounted(true)
        onComplete()
      },
    })
  }, [onComplete])

  if (unmounted) return null

  return (
    <div ref={overlayRef} className="preloader-overlay origin-center will-change-transform">
      <LogoAnimation onComplete={triggerClose} />
      <button
        type="button"
        onClick={triggerClose}
        className="fixed bottom-6 right-6 z-[520] min-h-[44px] px-4 py-2 rounded-[4px] bg-[#FFFFFF]/10 hover:bg-[#FFD83D] text-[#FFFFFF] hover:text-[#11110F] text-xs uppercase tracking-widest backdrop-blur-sm border border-[#FFFFFF]/15 transition-colors cursor-pointer"
      >
        Skip intro →
      </button>
    </div>
  )
}
