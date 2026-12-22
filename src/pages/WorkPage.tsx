import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { MainButton } from '../components/MainButton'
import { WORK_CARDS } from '../data/pixelarcData'

interface WorkPageProps {
  scrollContainerRef: React.RefObject<HTMLElement | null>
  onHeaderStateChange: (visible: boolean, isDark: boolean, activeSection?: string) => void
}

const INDUSTRIES = [
  '01 Schools',
  '02 Colleges',
  '03 Hospitals & clinics',
  '04 Manufacturers',
  '05 Real estate',
  '06 Retail chains',
  '07 Logistics',
  '08 Hotels',
  '09 Distributors',
  '10 SMEs',
  '11 Professional services',
  '12 Financial services',
]

export function WorkPage({ scrollContainerRef, onHeaderStateChange }: WorkPageProps) {
  const workCardRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    onHeaderStateChange(true, false, 'work')
  }, [onHeaderStateChange])

  useEffect(() => {
    const scroller = scrollContainerRef.current
    if (!scroller) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const onScroll = () => {
      const scrollTop = scroller.scrollTop
      const maxScroll = Math.max(1, scroller.scrollHeight - window.innerHeight)
      const rawProgress = Math.max(0, Math.min(1, scrollTop / Math.min(maxScroll, 1400)))

      workCardRefs.current.forEach((card, idx) => {
        if (!card) return
        const offset = idx - 1.5
        const sweep = (rawProgress - 0.35) * 2.1
        const xVw = (offset - sweep * 1.45) * 42
        const zPx = -Math.abs(offset - sweep * 1.2) * 140
        const rotY = (offset - sweep * 1.1) * -18
        const rotZ = (idx % 2 === 0 ? -1 : 1) * 3.5 + sweep * 2

        gsap.set(card, {
          x: `${xVw}vw`,
          z: zPx,
          rotateY: rotY,
          rotateZ: rotZ,
          transformPerspective: 1200,
        })
      })
    }

    onScroll()
    scroller.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      scroller.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [scrollContainerRef])

  return (
    <div className="bg-[#FFFFFF] text-[#11110F] pt-[24vw] sm:pt-[11vw]">
      <section className="pb-[10vw] overflow-x-clip">
        <div className="layout-grid items-center mb-[6vw] sm:mb-[4vw]">
          <div className="col-span-4 sm:col-span-6 flex items-center gap-2 text-small">
            <span className="eyebrow-sq" />
            <span>who we have built for</span>
          </div>
          <div className="col-span-2 sm:col-span-6 flex justify-end">
            <span className="text-small text-[#D81B38]">selected scope</span>
          </div>
        </div>

        {/* Paired Editorial Copy */}
        <div className="layout-grid relative z-10 gap-y-8 items-start">
          <div className="col-span-6 sm:col-span-4 sm:col-start-2">
            <h1 className="text-[9vw] sm:text-[4.4vw] leading-[0.98] tracking-[-0.04em] font-normal m-0">
              built for
              <br />
              impact
              <br />
              made for
              <br />
              <span className="text-[#D81B38]">culture</span>
            </h1>
          </div>

          <div className="col-span-6 sm:col-span-6 sm:col-start-6 space-y-5 text-small font-normal text-[#11110F]/85">
            <p className="m-0">
              01. We don’t look at your website as just a website. We look at how it attracts
              customers and drives qualified pipeline.
            </p>
            <p className="m-0">
              02. We don’t look at your software as just an application. We look at how it improves
              your operations and margins.
            </p>
            <p className="m-0">
              03. We don’t look at campaigns as just impressions and clicks. We look at how they
              contribute to measurable revenue.
            </p>
            <p className="m-0">
              04. We don’t look at AI as another buzzword. We deploy it where it makes your business
              faster, smarter and more effective.
            </p>
            <p className="m-0 text-[#11110F]">
              We publish results only when clients sign off. Until then, our work speaks through
              scope, craft, and systems that last.
            </p>
          </div>
        </div>

        {/* Scroll-Linked 3D Carousel */}
        <div className="work-carousel relative z-20 mt-[8vw] sm:mt-[5vw] h-[300px] sm:h-[420px] flex items-center justify-center [perspective:1200px] pointer-events-none">
          {WORK_CARDS.map((card, idx) => (
            <div
              key={card.id}
              ref={(el) => {
                workCardRefs.current[idx] = el
              }}
              className="work-card absolute w-[50vw] sm:w-[35vw] aspect-[16/10] rounded-[6px] overflow-hidden shadow-[0_30px_80px_rgba(17,17,15,0.28)] bg-[#11110F] text-[#FFFFFF]"
            >
              <img
                src={card.image}
                alt={card.client}
                width={1344}
                height={756}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#11110F]/90 via-[#11110F]/25 to-transparent p-4 sm:p-6 flex flex-col justify-end">
                <span
                  className={`extra-small-text uppercase tracking-wider ${
                    idx % 2 === 0 ? 'text-[#FFD83D]' : 'text-[#FF4D6A]'
                  }`}
                >
                  {card.sector}
                </span>
                <div className="text-medium font-medium text-[#FFFFFF] mt-1">{card.client}</div>
                <p className="extra-small-text text-[#FFFFFF]/75 mt-1 m-0 hidden sm:block">
                  {card.scope}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 12 Industries Served */}
      <section className="bg-[#11110F] text-[#FFFFFF] py-[12vw] sm:py-[7vw]">
        <div className="layout-grid mb-10 items-center">
          <div className="col-span-6 sm:col-span-8 flex items-center gap-2 text-small">
            <span className="eyebrow-sq" />
            <span>12 industries · one digital mindset</span>
          </div>
          <div className="col-span-6 sm:col-span-4 flex sm:justify-end mt-4 sm:mt-0">
            <MainButton label="Start a project" to="/contact" />
          </div>
        </div>
        <div className="layout-grid gap-y-4">
          {INDUSTRIES.map((ind, idx) => (
            <div
              key={ind}
              className="col-span-3 sm:col-span-3 p-4 rounded-[4px] border border-[#FFFFFF]/10 bg-[#161614] text-body"
            >
              <span className={idx % 3 === 1 ? 'text-[#FF4D6A]' : 'text-[#FFD83D]'}>
                {ind.slice(0, 2)}
              </span>{' '}
              <span className="text-[#FFFFFF]/85">{ind.slice(3)}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
