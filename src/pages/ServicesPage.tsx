import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MainButton } from '../components/MainButton'
import { SERVICES_LIST } from '../data/pixelarcData'

gsap.registerPlugin(ScrollTrigger)

interface ServicesPageProps {
  scrollContainerRef: React.RefObject<HTMLElement | null>
  onHeaderStateChange: (visible: boolean, isDark: boolean, activeSection?: string) => void
}

const BUSINESS_UNITS = [
  {
    unit: 'Unit A · AI & Intelligent Platforms',
    items: ['01 AI Agent Transformation', '02 Workflow Automation', '03 CRM & Revenue Technology'],
  },
  {
    unit: 'Unit B · Digital Enterprise & Operations',
    items: [
      '04 ERP & Business Management',
      '05 Data & Business Intelligence',
      '06 Cloud & Application Modernisation',
      '07 Cybersecurity & Digital Trust',
    ],
  },
  {
    unit: 'Unit C · Customer, Commerce & Experience',
    items: ['08 Commerce Transformation', '09 Customer Experience Platforms', '10 Mobile & Web Experience'],
  },
  {
    unit: 'Unit D & E · Industry & Emerging Tech',
    items: [
      '11 Education Technology',
      '12 Healthcare Digital Transformation',
      '13 Manufacturing & Industrial Software',
      '14 Digital Twin & Spatial Computing',
      '15 Low-Code & Rapid Engineering',
    ],
  },
]

export function ServicesPage({ scrollContainerRef, onHeaderStateChange }: ServicesPageProps) {
  const [activeServiceIdx, setActiveServiceIdx] = useState(0)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const serviceItemRefs = useRef<(HTMLDivElement | null)[]>([])
  const isHoveringRef = useRef(false)
  const leftImgRef = useRef<HTMLDivElement | null>(null)
  const rightImgRef = useRef<HTMLDivElement | null>(null)

  const activeService = SERVICES_LIST[activeServiceIdx]

  useEffect(() => {
    onHeaderStateChange(true, false, 'services')
  }, [onHeaderStateChange])

  useEffect(() => {
    if (leftImgRef.current) {
      gsap.fromTo(
        leftImgRef.current,
        { opacity: 0.4, scale: 0.92, rotate: -9 },
        { opacity: 1, scale: 1, rotate: -5, duration: 0.45, ease: 'power3.out' }
      )
    }
    if (rightImgRef.current) {
      gsap.fromTo(
        rightImgRef.current,
        { opacity: 0.4, scale: 0.92, rotate: 9 },
        { opacity: 1, scale: 1, rotate: 5, duration: 0.45, ease: 'power3.out' }
      )
    }
  }, [activeServiceIdx])

  useEffect(() => {
    const scroller = scrollContainerRef.current
    if (!scroller) return

    const onScroll = () => {
      if (!isHoveringRef.current && serviceItemRefs.current.length > 0) {
        const viewportMid = window.innerHeight * 0.48
        let closestIdx = 0
        let minDist = Infinity
        serviceItemRefs.current.forEach((el, idx) => {
          if (!el) return
          const rect = el.getBoundingClientRect()
          const dist = Math.abs(rect.top + rect.height / 2 - viewportMid)
          if (dist < minDist) {
            minDist = dist
            closestIdx = idx
          }
        })
        setActiveServiceIdx((prev) => (prev !== closestIdx ? closestIdx : prev))
      }
      ScrollTrigger.update()
    }

    scroller.addEventListener('scroll', onScroll, { passive: true })

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      return () => scroller.removeEventListener('scroll', onScroll)
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.service-parallax-left',
        { y: 45 },
        {
          y: -45,
          ease: 'none',
          scrollTrigger: {
            trigger: '#services-stage',
            scroller,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      )
      gsap.fromTo(
        '.service-parallax-right',
        { y: -45 },
        {
          y: 45,
          ease: 'none',
          scrollTrigger: {
            trigger: '#services-stage',
            scroller,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      )
    }, rootRef)

    return () => {
      ctx.revert()
      scroller.removeEventListener('scroll', onScroll)
    }
  }, [scrollContainerRef])

  return (
    <div ref={rootRef} className="bg-[#FFFFFF] text-[#11110F] pt-[24vw] sm:pt-[11vw]">
      {/* Page Header */}
      <section className="layout-grid items-center mb-[6vw]">
        <div className="col-span-4 sm:col-span-6 flex items-center gap-2 text-small">
          <span className="eyebrow-sq" />
          <span>how may we help?</span>
        </div>
        <div className="col-span-2 sm:col-span-6 flex justify-end">
          <span className="text-small text-[#D81B38]">6 capabilities · 15 practices</span>
        </div>
      </section>

      {/* Interactive Stacked Services + Sticky Parallax Flanking Photos */}
      <section id="services-stage" className="relative overflow-x-clip pb-[10vw]">
        <div className="layout-grid relative items-start">
          <div className="hidden sm:block sm:col-span-3 sm:sticky sm:top-[28vh]">
            <div className="service-parallax-left">
              <div
                ref={leftImgRef}
                className="w-full aspect-[4/3] rounded-[4px] overflow-hidden shadow-[0_20px_50px_rgba(17,17,15,0.16)] bg-[#11110F]"
                style={{ transform: 'rotate(-5deg)' }}
              >
                <img
                  src={activeService.leftImage}
                  alt={activeService.leftCaption}
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="extra-small-text text-[#11110F]/50 mt-3">{activeService.leftCaption}</p>
            </div>
          </div>

          <div
            className="col-span-6 flex flex-col items-center text-center [perspective:1200px] py-[2vw]"
            onMouseEnter={() => {
              isHoveringRef.current = true
            }}
            onMouseLeave={() => {
              isHoveringRef.current = false
            }}
          >
            {SERVICES_LIST.map((service, idx) => {
              const isActive = idx === activeServiceIdx
              return (
                <div
                  key={service.id}
                  ref={(el) => {
                    serviceItemRefs.current[idx] = el
                  }}
                >
                  <button
                    type="button"
                    onMouseEnter={() => setActiveServiceIdx(idx)}
                    onClick={() => setActiveServiceIdx(idx)}
                    className={`whitespace-nowrap text-[9.2vw] sm:text-[8.6vw] leading-[0.98] tracking-[-0.03em] font-normal bg-transparent border-0 p-0 cursor-default transition-[color,transform] duration-300 ease-out select-none ${
                      isActive ? 'text-[#FFD83D]' : 'text-[#11110F]'
                    }`}
                    style={{
                      transform: isActive
                        ? 'perspective(1200px) scale(1.045) translateY(-2.88px)'
                        : 'perspective(1200px) scale(1) translateY(0)',
                    }}
                  >
                    {service.label}
                  </button>
                </div>
              )
            })}
          </div>

          <div className="hidden sm:block sm:col-span-3 sm:sticky sm:top-[28vh]">
            <div className="service-parallax-right">
              <div
                ref={rightImgRef}
                className="w-full aspect-[4/3] rounded-[4px] overflow-hidden shadow-[0_20px_50px_rgba(17,17,15,0.16)] bg-[#11110F]"
                style={{ transform: 'rotate(5deg)' }}
              >
                <img
                  src={activeService.rightImage}
                  alt={activeService.rightCaption}
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="extra-small-text text-[#11110F]/50 mt-3 text-right">
                {activeService.rightCaption}
              </p>
            </div>
          </div>
        </div>

        <div className="layout-grid mt-[6vw] sm:mt-[4vw]">
          <div className="col-span-6 sm:col-span-6 sm:col-start-4 text-center">
            <p className="text-small text-[#11110F] m-0">{activeService.tagline}</p>
            <p className="text-body text-[#11110F]/65 mt-2 mb-6">{activeService.summary}</p>
            <MainButton label="Discuss a capability" to="/contact" />
          </div>
        </div>
      </section>

      {/* 15 Practices Matrix */}
      <section className="bg-[#11110F] text-[#FFFFFF] py-[12vw] sm:py-[7vw]">
        <div className="layout-grid mb-10">
          <div className="col-span-6 sm:col-span-12 flex items-center gap-2 text-small">
            <span className="eyebrow-sq" />
            <span>solutions architecture · 5 units</span>
          </div>
        </div>
        <div className="layout-grid gap-y-8">
          {BUSINESS_UNITS.map((group, idx) => (
            <div
              key={group.unit}
              className="col-span-6 sm:col-span-6 p-6 rounded-[6px] bg-[#161614] border border-[#FFFFFF]/10"
            >
              <div
                className={`extra-small-text uppercase tracking-wider mb-3 ${
                  idx % 2 === 0 ? 'text-[#FFD83D]' : 'text-[#FF4D6A]'
                }`}
              >
                {group.unit}
              </div>
              <ul role="list" className="space-y-2 text-small list-none p-0 m-0">
                {group.items.map((item) => (
                  <li key={item} className="text-[#FFFFFF]/85">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
