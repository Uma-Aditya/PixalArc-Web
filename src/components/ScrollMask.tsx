import { useEffect, useRef } from 'react'
import { MainButton } from './MainButton'

interface ScrollMaskProps {
  scrollContainerRef: React.RefObject<HTMLElement | null>
}

export function ScrollMask({ scrollContainerRef }: ScrollMaskProps) {
  const trackRef = useRef<HTMLElement | null>(null)
  const mediaLayerRef = useRef<HTMLDivElement | null>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)
  const introTextRef = useRef<HTMLDivElement | null>(null)
  const endTextRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const scroller = scrollContainerRef.current
    const track = trackRef.current
    const mediaLayer = mediaLayerRef.current
    const img = imgRef.current
    const introText = introTextRef.current
    const endText = endTextRef.current
    if (!scroller || !track || !mediaLayer || !img || !introText || !endText) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      mediaLayer.style.clipPath = 'inset(0% 0% 0% 0% round 0px)'
      img.style.transform = 'scale(1)'
      introText.style.opacity = '0'
      endText.style.opacity = '1'
      return
    }

    const update = () => {
      const rect = track.getBoundingClientRect()
      const scrollerRect = scroller.getBoundingClientRect()
      const viewH = scrollerRect.height || window.innerHeight
      const totalTravel = Math.max(1, track.offsetHeight - viewH)
      const scrolledIn = scrollerRect.top - rect.top
      const progress = Math.max(0, Math.min(1, scrolledIn / totalTravel))

      const isMobile = window.innerWidth < 768
      const startTop = isMobile ? 18 : 14
      const startSide = isMobile ? 6 : 20
      const startBottom = isMobile ? 20 : 16
      const startRadius = isMobile ? 18 : 26

      const top = startTop * (1 - progress)
      const side = startSide * (1 - progress)
      const bottom = startBottom * (1 - progress)
      const radius = startRadius * (1 - progress)

      mediaLayer.style.clipPath = `inset(${top.toFixed(2)}% ${side.toFixed(2)}% ${bottom.toFixed(2)}% ${side.toFixed(2)}% round ${radius.toFixed(1)}px)`
      img.style.transform = `scale(${(1.12 - 0.12 * progress).toFixed(4)})`

      const introOpacity = Math.max(0, Math.min(1, 1 - progress / 0.4))
      introText.style.opacity = String(introOpacity)
      introText.style.visibility = introOpacity <= 0.01 ? 'hidden' : 'visible'

      const endOpacity = Math.max(0, Math.min(1, (progress - 0.58) / 0.32))
      endText.style.opacity = String(endOpacity)
      endText.style.transform = `translateY(${((1 - endOpacity) * 24).toFixed(1)}px)`
    }

    update()
    scroller.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      scroller.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [scrollContainerRef])

  return (
    <section
      ref={trackRef}
      aria-label="Studio scroll mask showcase"
      className="relative h-[160svh] md:h-[200svh] bg-[#FFFFFF] text-[#11110F]"
    >
      <div className="sticky top-0 h-[100vh] h-[100svh] w-full overflow-clip flex items-center justify-center">
        {/* Expanding Masked Media Layer */}
        <div
          ref={mediaLayerRef}
          className="absolute inset-0 bg-[#11110F] will-change-[clip-path]"
          style={{ clipPath: 'inset(14% 20% 16% 20% round 26px)' }}
        >
          <img
            ref={imgRef}
            src="/images/pod-review.webp"
            alt="Pixel Arc engineering and creative pod reviewing a live product launch"
            width={1344}
            height={756}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover will-change-transform"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#11110F]/80 via-[#11110F]/25 to-[#11110F]/35" />
        </div>

        {/* Intro Overlay (fades out as mask expands) */}
        <div
          ref={introTextRef}
          className="relative z-10 text-center px-6 pointer-events-none max-w-[680px]"
        >
          <div className="inline-flex items-center gap-2 extra-small-text uppercase tracking-widest text-[#FFD83D] mb-3">
            <span className="eyebrow-sq" />
            <span>the 365-day reality</span>
          </div>
          <h2 className="text-medium sm:text-[3.4vw] font-normal text-[#FFFFFF] leading-[1.05] tracking-[-0.04em] m-0">
            Building in 3 days is easy.
            <br />
            Engineering for day 365 is the work.
          </h2>
        </div>

        {/* End-State Overlay (fades in once mask reaches full bleed) */}
        <div
          ref={endTextRef}
          className="absolute inset-x-0 bottom-[8vh] z-20 layout-grid items-end gap-y-4 opacity-0"
        >
          <div className="col-span-6 sm:col-span-7">
            <div className="flex items-center gap-2 extra-small-text uppercase tracking-widest text-[#FFD83D] mb-2">
              <span className="eyebrow-sq" />
              <span>one front door</span>
            </div>
            <h3 className="text-[7vw] sm:text-[3.2vw] font-normal text-[#FFFFFF] leading-[1.02] tracking-[-0.04em] m-0">
              AI, software, brand, and revenue in one pod.
            </h3>
          </div>
          <div className="col-span-6 sm:col-span-5 flex sm:justify-end">
            <MainButton label="Explore our work" to="/work" />
          </div>
        </div>
      </div>
    </section>
  )
}
