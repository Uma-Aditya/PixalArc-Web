import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  AiBrain01Icon,
  Analytics01Icon,
  CloudIcon,
  CodeIcon,
  CubeIcon,
  Database01Icon,
  Factory01Icon,
  Hospital01Icon,
  Mortarboard02Icon,
  Shield01Icon,
  ShoppingBag01Icon,
  SmartPhone01Icon,
  Target01Icon,
  UserGroupIcon,
  WorkflowSquare10Icon,
} from '@hugeicons/core-free-icons'
import { MainButton } from '../components/MainButton'
import BranchedMenu, { type BranchedMenuItem } from '../components/BranchedMenu'
import { SERVICES_LIST } from '../data/pixelarcData'

gsap.registerPlugin(ScrollTrigger)

interface ServicesPageProps {
  scrollContainerRef: React.RefObject<HTMLElement | null>
  onHeaderStateChange: (visible: boolean, isDark: boolean, activeSection?: string) => void
}

interface PracticeDetail {
  value: string
  num: string
  unitLabel: string
  accent: 'yellow' | 'red'
  title: string
  summary: string
  deliverables: string[]
}

const ARCHITECTURE_UNITS: {
  label: string
  accent: 'yellow' | 'red'
  practices: (Omit<PracticeDetail, 'unitLabel' | 'accent'> & { icon: typeof AiBrain01Icon })[]
}[] = [
  {
    label: 'Unit A · AI & Intelligent Platforms',
    accent: 'yellow',
    practices: [
      {
        value: 'ai-agent-transformation',
        num: '01',
        title: 'AI Agent Transformation',
        icon: AiBrain01Icon,
        summary:
          'Production-ready sales, support, and internal RAG agents grounded in your verified records with clear human-in-the-loop safeguards.',
        deliverables: ['Lead-qualifying & support agents', 'Private RAG knowledge assistants', 'Evaluation & guardrail harnesses'],
      },
      {
        value: 'workflow-automation',
        num: '02',
        title: 'Workflow Automation',
        icon: WorkflowSquare10Icon,
        summary:
          'Replace repetitive manual handoffs across documents, approvals, dispatch, and reporting with resilient, auditable automations.',
        deliverables: ['Document & invoice triage pipelines', 'Cross-tool event orchestration', 'Exception alerting & audit logs'],
      },
      {
        value: 'crm-revenue-technology',
        num: '03',
        title: 'CRM & Revenue Technology',
        icon: Target01Icon,
        summary:
          'Connect every enquiry, WhatsApp conversation, and campaign click directly to pipeline stages, salesperson routing, and attribution.',
        deliverables: ['Automated lead scoring & routing', 'Click-to-WhatsApp qualification', 'Full-funnel revenue attribution'],
      },
    ],
  },
  {
    label: 'Unit B · Digital Enterprise & Ops',
    accent: 'red',
    practices: [
      {
        value: 'erp-business-management',
        num: '04',
        title: 'ERP & Business Management',
        icon: Database01Icon,
        summary:
          'Purpose-built SME ERP modules that unify billing, inventory, procurement, and finance ops without forcing rigid legacy bloat.',
        deliverables: ['Inventory, billing & dispatch modules', 'Phased parallel-run migrations', 'Role-based approval workflows'],
      },
      {
        value: 'data-business-intelligence',
        num: '05',
        title: 'Data & Business Intelligence',
        icon: Analytics01Icon,
        summary:
          'Turn scattered spreadsheets and siloed tools into real-time executive dashboards built on clean, dependable data pipelines.',
        deliverables: ['Unified data warehouse pipelines', 'Live executive KPI dashboards', 'Automated weekly ops reporting'],
      },
      {
        value: 'cloud-application-modernisation',
        num: '06',
        title: 'Cloud & Application Modernisation',
        icon: CloudIcon,
        summary:
          'Re-architect brittle legacy software into fast, scalable cloud platforms engineered for reliability, cost control, and zero-downtime releases.',
        deliverables: ['Cloud-native API & microservice design', 'CI/CD & zero-downtime deploys', 'Performance & infra hardening'],
      },
      {
        value: 'cybersecurity-digital-trust',
        num: '07',
        title: 'Cybersecurity & Digital Trust',
        icon: Shield01Icon,
        summary:
          'Embed authentication, access controls, data boundaries, and security reviews from day one so growth never compromises trust.',
        deliverables: ['Identity, RBAC & session security', 'Data boundary & secret hygiene', 'Ongoing vulnerability reviews'],
      },
    ],
  },
  {
    label: 'Unit C · Commerce & Experience',
    accent: 'yellow',
    practices: [
      {
        value: 'commerce-transformation',
        num: '08',
        title: 'Commerce Transformation',
        icon: ShoppingBag01Icon,
        summary:
          'Catalogue-first storefronts, B2B ordering portals, and frictionless checkout flows engineered to lift average order value and conversion.',
        deliverables: ['B2B & D2C commerce storefronts', 'Catalogue, pricing & ERP sync', 'Checkout & conversion optimisation'],
      },
      {
        value: 'customer-experience-platforms',
        num: '09',
        title: 'Customer Experience Platforms',
        icon: UserGroupIcon,
        summary:
          'Self-service client portals, onboarding journeys, and retention systems that keep customers engaged long after day one.',
        deliverables: ['Self-service customer portals', 'Lifecycle messaging & retention loops', 'Design system & accessibility QA'],
      },
      {
        value: 'mobile-web-experience',
        num: '10',
        title: 'Mobile & Web Experience',
        icon: SmartPhone01Icon,
        summary:
          'Fast, tactile web and mobile products built with shared design tokens, smooth 60fps interaction, and technical SEO baked into the core.',
        deliverables: ['Responsive web & React/Next apps', 'iOS & Android mobile experiences', 'Core Web Vitals & GEO/SEO readiness'],
      },
    ],
  },
  {
    label: 'Unit D · Industry Platforms',
    accent: 'red',
    practices: [
      {
        value: 'education-technology',
        num: '11',
        title: 'Education Technology',
        icon: Mortarboard02Icon,
        summary:
          'Admissions pipelines, learning portals, and campus operations platforms tailored for schools, colleges, and training institutes.',
        deliverables: ['Enquiry-to-admission CRM flows', 'Student & faculty portals', 'Fee, attendance & reporting suites'],
      },
      {
        value: 'healthcare-digital-transformation',
        num: '12',
        title: 'Healthcare Digital Transformation',
        icon: Hospital01Icon,
        summary:
          'Patient-first booking, clinic coordination, and trust-driven digital presences engineered for hospitals and specialty practices.',
        deliverables: ['Appointment & intake journeys', 'Clinic ops & follow-up automation', 'Privacy-conscious data architecture'],
      },
      {
        value: 'manufacturing-industrial-software',
        num: '13',
        title: 'Manufacturing & Industrial Software',
        icon: Factory01Icon,
        summary:
          'Connect floor operations, distributor networks, quoting, and quality tracking into one clear digital backbone built for scale.',
        deliverables: ['Distributor & dealer ordering portals', 'Production & inventory dashboards', 'RFQ & field-service workflows'],
      },
    ],
  },
  {
    label: 'Unit E · Emerging Tech & Rapid Build',
    accent: 'yellow',
    practices: [
      {
        value: 'digital-twin-spatial-computing',
        num: '14',
        title: 'Digital Twin & Spatial Computing',
        icon: CubeIcon,
        summary:
          'Interactive 3D product showcases, spatial simulations, and CGI storytelling that make complex systems tangible before build.',
        deliverables: ['Interactive 3D & WebGL product views', 'Operational digital twin prototypes', 'CGI launch & visual assets'],
      },
      {
        value: 'low-code-rapid-engineering',
        num: '15',
        title: 'Low-Code & Rapid Engineering',
        icon: CodeIcon,
        summary:
          'Validate high-impact internal tools and pilots in days with clean architecture that graduates seamlessly into production software.',
        deliverables: ['Rapid proof-of-concept pilots', 'Internal admin & ops consoles', 'Modular handoff to full-stack code'],
      },
    ],
  },
]

const PRACTICE_LOOKUP = new Map<string, PracticeDetail>()
const MENU_ITEMS: BranchedMenuItem[] = ARCHITECTURE_UNITS.map((unit) => ({
  label: unit.label,
  children: unit.practices.map((p) => {
    PRACTICE_LOOKUP.set(p.value, {
      value: p.value,
      num: p.num,
      unitLabel: unit.label,
      accent: unit.accent,
      title: p.title,
      summary: p.summary,
      deliverables: p.deliverables,
    })
    return {
      value: p.value,
      label: `${p.num}  ${p.title}`,
      icon: p.icon,
    }
  }),
}))

export function ServicesPage({ scrollContainerRef, onHeaderStateChange }: ServicesPageProps) {
  const [activeServiceIdx, setActiveServiceIdx] = useState(0)
  const [activePracticeKey, setActivePracticeKey] = useState<string | null>(
    'ai-agent-transformation'
  )
  const rootRef = useRef<HTMLDivElement | null>(null)
  const serviceItemRefs = useRef<(HTMLDivElement | null)[]>([])
  const isHoveringRef = useRef(false)
  const leftImgRef = useRef<HTMLDivElement | null>(null)
  const rightImgRef = useRef<HTMLDivElement | null>(null)

  const activeService = SERVICES_LIST[activeServiceIdx]
  const activePractice = useMemo(
    () => (activePracticeKey ? PRACTICE_LOOKUP.get(activePracticeKey) || null : null),
    [activePracticeKey]
  )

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
      if (
        window.innerWidth >= 640 &&
        !isHoveringRef.current &&
        serviceItemRefs.current.length > 0
      ) {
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
      const mm = gsap.matchMedia()

      // Desktop flanking photo parallax (unchanged)
      mm.add('(min-width: 640px)', () => {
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
      })

      // Mobile animated stacking deck physics
      mm.add('(max-width: 639px)', () => {
        const cards = gsap.utils.toArray<HTMLElement>('.service-mobile-card')
        cards.forEach((card, idx) => {
          const inner = card.querySelector('.service-mobile-card-inner')
          const img = card.querySelector('.service-mobile-card-img')

          if (img) {
            gsap.fromTo(
              img,
              { yPercent: -5, scale: 1.1 },
              {
                yPercent: 5,
                scale: 1.03,
                ease: 'none',
                scrollTrigger: {
                  trigger: card,
                  scroller,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: true,
                },
              }
            )
          }

          if (inner && idx < cards.length - 1) {
            const targetScale = 0.93 + idx * 0.012
            const dimOverlay = card.querySelector('.service-mobile-card-dim')
            gsap.fromTo(
              inner,
              { scale: 1 },
              {
                scale: targetScale,
                ease: 'none',
                scrollTrigger: {
                  trigger: cards[idx + 1],
                  scroller,
                  start: 'top 90%',
                  end: 'top 18%',
                  scrub: true,
                },
              }
            )
            if (dimOverlay) {
              gsap.fromTo(
                dimOverlay,
                { opacity: 0 },
                {
                  opacity: 0.35,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: cards[idx + 1],
                    scroller,
                    start: 'top 90%',
                    end: 'top 18%',
                    scrub: true,
                  },
                }
              )
            }
          }
        })
      })

      requestAnimationFrame(() => ScrollTrigger.refresh())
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
          <span className="eyebrow-sq" aria-hidden="true" />
          <h1 className="text-small font-medium m-0 tracking-[-0.03em]">
            <span className="sr-only">Services — AI, Engineering, Brand &amp; Growth</span>
            <span aria-hidden="true">how may we help?</span>
          </h1>
        </div>
        <div className="col-span-2 sm:col-span-6 flex justify-end">
          <span className="text-small text-[#D81B38]">6 capabilities · 15 practices</span>
        </div>
      </section>

      {/* Interactive Stacked Services (Desktop unchanged) + Sticky Stacking Cards (Mobile) */}
      <section id="services-stage" className="relative overflow-x-clip pb-[14vw] sm:pb-[10vw]">
        {/* Mobile Animated Stacking Cards */}
        <div className="sm:hidden space-y-6 pb-[4vw]">
          {SERVICES_LIST.map((service, idx) => {
            const isDark = idx % 2 === 0
            const num = String(idx + 1).padStart(2, '0')
            return (
              <div
                key={service.id}
                className="service-mobile-card layout-grid sticky"
                style={{
                  top: `calc(88px + ${idx * 10}px)`,
                  zIndex: idx + 1,
                }}
              >
                <article
                  className={`service-mobile-card-inner relative col-span-6 rounded-[8px] border p-4 overflow-hidden origin-top will-change-transform flex flex-col gap-3 isolate ${
                    isDark
                      ? 'bg-[#11110F] text-[#FFFFFF] border-[#FFFFFF]/15 shadow-[0_-12px_32px_rgba(17,17,15,0.28)]'
                      : 'bg-[#FFFFFF] text-[#11110F] border-[#11110F]/15 shadow-[0_-12px_32px_rgba(17,17,15,0.14)]'
                  }`}
                  style={{
                    backgroundColor: isDark ? '#11110F' : '#FFFFFF',
                    opacity: 1,
                  }}
                >
                  {/* Depth scrim (dims covered card without ever making it transparent) */}
                  <span
                    aria-hidden="true"
                    className="service-mobile-card-dim pointer-events-none absolute inset-0 z-20 bg-[#11110F] opacity-0"
                  />

                  {/* Card Meta Bar */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-medium tabular-nums tracking-[0.08em] ${
                          isDark ? 'text-[#FFD83D]' : 'text-[#D81B38]'
                        }`}
                      >
                        {num}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`w-1.5 h-1.5 shrink-0 ${
                          isDark ? 'bg-[#FFD83D]' : 'bg-[#D81B38]'
                        }`}
                      />
                      <span
                        className={`extra-small-text uppercase tracking-[0.12em] ${
                          isDark ? 'text-[#FFFFFF]/50' : 'text-[#11110F]/50'
                        }`}
                      >
                        {service.leftCaption}
                      </span>
                    </div>
                    <span
                      className={`extra-small-text tabular-nums tracking-[0.08em] ${
                        isDark ? 'text-[#FFFFFF]/35' : 'text-[#11110F]/35'
                      }`}
                    >
                      {num}/{String(SERVICES_LIST.length).padStart(2, '0')}
                    </span>
                  </div>

                  {/* Compact Card Visual */}
                  <div
                    className={`w-full aspect-[16/9] max-h-[155px] rounded-[4px] overflow-hidden ${
                      isDark ? 'bg-[#1B1B18]' : 'bg-[#11110F]'
                    }`}
                  >
                    <img
                      src={service.leftImage}
                      alt={service.leftCaption}
                      width={1152}
                      height={864}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      className="service-mobile-card-img w-full h-full object-cover will-change-transform"
                    />
                  </div>

                  {/* Title, Tagline & Summary */}
                  <div className="space-y-1.5">
                    <h2 className="text-[7.2vw] leading-[0.98] tracking-[-0.04em] font-normal m-0">
                      {service.label}
                    </h2>
                    <p
                      className={`text-[14px] leading-[1.3] font-medium m-0 ${
                        isDark ? 'text-[#FFD83D]' : 'text-[#D81B38]'
                      }`}
                    >
                      {service.tagline}
                    </p>
                    <p
                      className={`text-[13.5px] leading-[1.45] m-0 ${
                        isDark ? 'text-[#FFFFFF]/70' : 'text-[#11110F]/70'
                      }`}
                    >
                      {service.summary}
                    </p>
                  </div>
                </article>
              </div>
            )
          })}
        </div>

        {/* Desktop Interactive Layout (unchanged) */}
        <div className="hidden sm:block">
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
                    width={1152}
                    height={864}
                    decoding="async"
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
                    width={1152}
                    height={864}
                    decoding="async"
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
        </div>
      </section>

      {/* Solutions Architecture — Interactive Branched Tree */}
      <section className="bg-[#11110F] text-[#FFFFFF] py-[14vw] sm:py-[8vw] overflow-x-clip">
        {/* Section Header */}
        <div className="layout-grid items-end gap-y-5 pb-[8vw] sm:pb-[4.5vw]">
          <div className="col-span-6 sm:col-span-8">
            <div className="flex items-center gap-2.5 text-small mb-5">
              <span className="eyebrow-sq" aria-hidden="true" />
              <h2 className="text-small font-medium m-0 tracking-[-0.03em]">
                solutions architecture · 5 units
              </h2>
            </div>
            <p className="text-[9vw] sm:text-[4.4vw] leading-[0.96] tracking-[-0.045em] font-normal m-0 text-[#FFFFFF]">
              15 practices.
              <br />
              One <span className="text-[#FFD83D]">branched</span> system<span className="text-[#D81B38]">.</span>
            </p>
          </div>
          <div className="col-span-6 sm:col-span-4 flex sm:justify-end">
            <p className="text-body text-[#FFFFFF]/55 m-0 max-w-[32ch] sm:text-right">
              Expand any unit and select a practice to inspect how our pods architect and ship it.
            </p>
          </div>
        </div>

        {/* Hairline-Anchored Branched Menu + Editorial Detail Canvas */}
        <div className="border-t border-[#FFFFFF]/12 pt-8 sm:pt-12">
          <div className="layout-grid items-start gap-y-12">
            {/* Left: React Bits BranchedMenu */}
            <div className="col-span-6 sm:col-span-5">
              <div className="extra-small-text uppercase tracking-[0.14em] text-[#FFFFFF]/40 mb-5">
                Unit A — E · Select a practice
              </div>
              <BranchedMenu
                items={MENU_ITEMS}
                defaultOpen={[0]}
                defaultActive={activePracticeKey ?? ''}
                onSelect={(value) => setActivePracticeKey(value)}
                onToggle={(index, isOpen) => {
                  if (!isOpen && activePracticeKey) {
                    const closedUnit = ARCHITECTURE_UNITS[index]
                    if (closedUnit?.practices.some((p) => p.value === activePracticeKey)) {
                      setActivePracticeKey(null)
                    }
                  }
                }}
                color="#FFFFFF"
                accentColor="#FFD83D"
                lineColor="#2E2E2A"
                width="100%"
                rowHeight={42}
                indent={42}
                trunk={14}
                radius={10}
                lineWidth={1.5}
                fontSize={14}
                drawDuration={420}
                foldDuration={320}
              />
            </div>

            {/* Right: Open Editorial Detail View (hidden immediately when its unit is minimized) */}
            {activePractice && (
              <div className="col-span-6 sm:col-span-6 sm:col-start-7 sm:sticky sm:top-[8vw]">
                <div
                  key={activePractice.value}
                  className="practice-panel-enter border-t border-[#FFFFFF]/14 pt-6 sm:pt-8"
                >
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <span
                      className={`extra-small-text uppercase tracking-[0.14em] font-medium ${
                        activePractice.accent === 'red' ? 'text-[#D81B38]' : 'text-[#FFD83D]'
                      }`}
                    >
                      {activePractice.unitLabel}
                    </span>
                    <span className="extra-small-text uppercase tracking-[0.14em] text-[#FFFFFF]/40 tabular-nums shrink-0">
                      {activePractice.num} / 15
                    </span>
                  </div>

                  <div className="flex items-baseline gap-4 sm:gap-6 mb-5">
                    <span
                      className={`text-[14vw] sm:text-[5.2vw] leading-none font-normal tracking-[-0.05em] tabular-nums ${
                        activePractice.accent === 'red' ? 'text-[#D81B38]' : 'text-[#FFD83D]'
                      }`}
                    >
                      {activePractice.num}
                    </span>
                    <h3 className="text-[7vw] sm:text-[2.6vw] leading-[1.04] tracking-[-0.035em] font-normal text-[#FFFFFF] m-0">
                      {activePractice.title}
                    </h3>
                  </div>

                  <p className="text-body text-[#FFFFFF]/70 max-w-[52ch] m-0 mb-8">
                    {activePractice.summary}
                  </p>

                  <div className="border-t border-[#FFFFFF]/12 pt-5 mb-8">
                    <div className="extra-small-text uppercase tracking-[0.14em] text-[#FFFFFF]/40 mb-4">
                      Core Deliverables
                    </div>
                    <ul role="list" className="list-none p-0 m-0 divide-y divide-[#FFFFFF]/10">
                      {activePractice.deliverables.map((item) => (
                        <li
                          key={item}
                          className="py-3 flex items-center gap-3 text-body text-[#FFFFFF]/88"
                        >
                          <span
                            aria-hidden="true"
                            className={`w-1.5 h-1.5 shrink-0 ${
                              activePractice.accent === 'red' ? 'bg-[#D81B38]' : 'bg-[#FFD83D]'
                            }`}
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center gap-5">
                    <MainButton label="Discuss this practice" to="/contact" />
                    <span className="extra-small-text uppercase tracking-[0.12em] text-[#FFFFFF]/40">
                      Dedicated 5–6 person pod
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
