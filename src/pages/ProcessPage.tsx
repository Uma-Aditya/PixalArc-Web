import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MainButton } from '../components/MainButton'
import { PROCESS_STEPS } from '../data/pixelarcData'

gsap.registerPlugin(ScrollTrigger)

interface ProcessPageProps {
  scrollContainerRef: React.RefObject<HTMLElement | null>
  onHeaderStateChange: (visible: boolean, isDark: boolean, activeSection?: string) => void
}

const DELIVERY_STEPS = [
  { num: '01', title: 'First call', desc: 'Understand the business problem, not just the feature list.' },
  { num: '02', title: 'Written proposal', desc: 'Clear scope, pod composition, timeline, and investment.' },
  { num: '03', title: 'Small pilot', desc: 'Validate architecture and velocity with real deliverables.' },
  { num: '04', title: 'Build', desc: 'Full-stack engineering, AI integration, and brand execution.' },
  { num: '05', title: 'Switch-over', desc: 'Zero-downtime deployment, QA, and analytics wiring.' },
  { num: '06', title: 'Keep going', desc: 'Continuous optimisation across attract, convert, and retain.' },
]

export function ProcessPage({ scrollContainerRef, onHeaderStateChange }: ProcessPageProps) {
  const rootRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    onHeaderStateChange(true, true, 'process')
  }, [onHeaderStateChange])

  useEffect(() => {
    const scroller = scrollContainerRef.current
    if (!scroller) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const rows = gsap.utils.toArray<HTMLElement>('.process-row')

      // Desktop layout & animations (unchanged)
      mm.add('(min-width: 768px)', () => {
        rows.forEach((row, idx) => {
          const imgEl = row.querySelector('.process-img')
          const cardEl = row.querySelector('.process-card-inner')

          if (imgEl) {
            gsap.fromTo(
              imgEl,
              { yPercent: -8, scale: 1.16 },
              {
                yPercent: 8,
                scale: 1.08,
                ease: 'none',
                scrollTrigger: {
                  trigger: row,
                  scroller,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: true,
                },
              }
            )
          }

          if (cardEl && idx < rows.length - 1) {
            gsap.fromTo(
              cardEl,
              { scale: 1 },
              {
                scale: 0.93,
                ease: 'none',
                scrollTrigger: {
                  trigger: rows[idx + 1],
                  scroller,
                  start: 'top 85%',
                  end: 'top 20%',
                  scrub: true,
                },
              }
            )
          }
        })
      })

      // Mobile animated stacking cards
      mm.add('(max-width: 767px)', () => {
        rows.forEach((row, idx) => {
          const imgEl = row.querySelector('.process-img')
          const cardEl = row.querySelector('.process-card-inner')

          if (imgEl) {
            gsap.fromTo(
              imgEl,
              { yPercent: -5, scale: 1.1 },
              {
                yPercent: 5,
                scale: 1.04,
                ease: 'none',
                scrollTrigger: {
                  trigger: row,
                  scroller,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: true,
                },
              }
            )
          }

          if (cardEl && idx < rows.length - 1) {
            const targetScale = 0.92 + idx * 0.02
            gsap.fromTo(
              cardEl,
              { scale: 1, opacity: 1 },
              {
                scale: targetScale,
                opacity: 0.72,
                ease: 'none',
                scrollTrigger: {
                  trigger: rows[idx + 1],
                  scroller,
                  start: 'top 90%',
                  end: 'top 18%',
                  scrub: true,
                },
              }
            )
          }
        })
      })

      requestAnimationFrame(() => ScrollTrigger.refresh())
    }, rootRef)

    return () => ctx.revert()
  }, [scrollContainerRef])

  return (
    <div ref={rootRef} className="bg-[#11110F] text-[#FFFFFF] pt-[24vw] sm:pt-[11vw]">
      {/* Header */}
      <section className="layout-grid gap-y-6 pb-[8vw] sm:pb-[5vw]">
        <div className="col-span-6 sm:col-span-4">
          <div className="flex items-center gap-2 text-small mb-4">
            <span className="eyebrow-sq" />
            <span>how we work</span>
          </div>
          <p className="text-body text-[#FFFFFF]/65 m-0">
            Build. Attract. Convert. Retain. Scale.
          </p>
        </div>
        <div className="col-span-6 sm:col-span-8">
          <h1 className="text-[11vw] sm:text-[5.8vw] leading-[0.98] tracking-[-0.04em] font-normal m-0">
            One pod. <span className="text-[#FFD83D]">Connected</span> from day one to day 365.
          </h1>
        </div>
      </section>

      {/* Sticky Stacking Cards + Parallax */}
      <section className="pb-[18vw] sm:pb-[8vw] overflow-x-clip">
        <div className="space-y-12 sm:space-y-12">
          {PROCESS_STEPS.map((step, idx) => (
            <div
              key={step.num}
              className="process-row process-sticky-card layout-grid sticky"
              style={
                {
                  '--process-top-mobile': `calc(88px + ${idx * 18}px)`,
                  '--process-top-desktop': `calc(15vh + ${idx * 24}px)`,
                  zIndex: idx + 1,
                } as React.CSSProperties
              }
            >
              <div className="process-card-inner col-span-6 sm:col-span-12 bg-[#161614] border border-[#FFFFFF]/10 rounded-[8px] p-6 sm:p-10 shadow-[0_-18px_50px_rgba(0,0,0,0.45)] grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-8 items-center origin-top will-change-transform">
                <div className="sm:col-span-5">
                  <div
                    className={`text-[12vw] sm:text-[5.5vw] font-normal leading-none mb-3 ${
                      idx === 1 ? 'text-[#D81B38]' : 'text-[#FFD83D]'
                    }`}
                  >
                    {step.num}
                  </div>
                  <h2 className="text-medium font-normal text-[#FFFFFF] m-0">{step.title}</h2>
                  <p className="text-body text-[#FFFFFF]/70 mt-3 max-w-[40ch] m-0">
                    {step.description}
                  </p>
                </div>
                <div className="sm:col-span-7">
                  <div className="w-full aspect-[16/9] rounded-[4px] overflow-hidden bg-[#1B1B18]">
                    <img
                      src={step.image}
                      alt={step.title}
                      width={1344}
                      height={756}
                      loading="lazy"
                      decoding="async"
                      className="process-img w-full h-full object-cover will-change-transform"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6-Step Engagement Loop */}
      <section className="bg-[#FFFFFF] text-[#11110F] py-[12vw] sm:py-[7vw]">
        <div className="layout-grid mb-10 items-center">
          <div className="col-span-6 sm:col-span-8 flex items-center gap-2 text-small">
            <span className="eyebrow-sq" />
            <span>engagement flow</span>
          </div>
          <div className="col-span-6 sm:col-span-4 flex sm:justify-end mt-4 sm:mt-0">
            <MainButton label="Start the loop" to="/contact" />
          </div>
        </div>
        <div className="layout-grid gap-y-8">
          {DELIVERY_STEPS.map((s, idx) => (
            <div key={s.num} className="col-span-6 sm:col-span-4 space-y-2">
              <div
                className={`text-medium font-medium ${
                  idx % 2 === 1 ? 'text-[#D81B38]' : 'text-[#11110F]'
                }`}
              >
                {s.num}
              </div>
              <h3 className="text-small text-[#11110F] m-0">{s.title}</h3>
              <p className="text-body text-[#11110F]/70 m-0">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
