import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import {
  BankIcon,
  Briefcase01Icon,
  Building02Icon,
  Factory01Icon,
  Hospital01Icon,
  Hotel01Icon,
  Mortarboard02Icon,
  PackageIcon,
  Rocket01Icon,
  SchoolIcon,
  Store01Icon,
  TruckDeliveryIcon,
} from '@hugeicons/core-free-icons'
import { MainButton } from '../components/MainButton'
import BranchedMenu, { type BranchedMenuItem } from '../components/BranchedMenu'
import { WORK_CARDS } from '../data/pixelarcData'

interface WorkPageProps {
  scrollContainerRef: React.RefObject<HTMLElement | null>
  onHeaderStateChange: (visible: boolean, isDark: boolean, activeSection?: string) => void
}

interface IndustryDetail {
  value: string
  num: string
  groupLabel: string
  tag: string
  accent: 'yellow' | 'red'
  name: string
  desc: string
  solutions: string[]
}

const INDUSTRY_GROUPS: {
  label: string
  accent: 'yellow' | 'red'
  industries: (Omit<IndustryDetail, 'groupLabel' | 'accent'> & { icon: typeof SchoolIcon })[]
}[] = [
  {
    label: 'Education & Health',
    accent: 'yellow',
    industries: [
      {
        value: 'schools',
        num: '01',
        name: 'Schools',
        tag: 'Education',
        icon: SchoolIcon,
        desc: 'Admissions pipelines, parent portals, and campus workflows built so families get fast answers and staff lose manual admin.',
        solutions: ['Enquiry-to-admission CRM & follow-up', 'Parent & student communication portals', 'Fee tracking & operational reporting'],
      },
      {
        value: 'colleges',
        num: '02',
        name: 'Colleges',
        tag: 'Education',
        icon: Mortarboard02Icon,
        desc: 'High-volume enrolment engines, program microsites, and alumni systems designed to turn search traffic into admitted cohorts.',
        solutions: ['Program discovery & GEO/SEO architecture', 'Counsellor routing & WhatsApp intake', 'Student lifecycle & campus dashboards'],
      },
      {
        value: 'hospitals-clinics',
        num: '03',
        name: 'Hospitals & clinics',
        tag: 'Healthcare',
        icon: Hospital01Icon,
        desc: 'Patient-first booking, specialty pages, and automated follow-up loops engineered for trust, clarity, and faster care coordination.',
        solutions: ['Online appointment & intake journeys', 'Clinic ops & reminder automation', 'Privacy-conscious data boundaries'],
      },
    ],
  },
  {
    label: 'Industrial & Supply Chain',
    accent: 'red',
    industries: [
      {
        value: 'manufacturers',
        num: '04',
        name: 'Manufacturers',
        tag: 'Industrial',
        icon: Factory01Icon,
        desc: 'Connect floor visibility, RFQ automation, and digital catalogues so B2B buyers can evaluate and quote without friction.',
        solutions: ['RFQ intake & automated quoting workflows', 'Production & inventory BI dashboards', 'Brand identity & industrial web presence'],
      },
      {
        value: 'logistics',
        num: '07',
        name: 'Logistics',
        tag: 'Supply Chain',
        icon: TruckDeliveryIcon,
        desc: 'Dispatch tracking, billing workflows, and live operational dashboards that replace fragmented sheets and delayed updates.',
        solutions: ['Shipment & dispatch visibility portals', 'Automated invoice & proof-of-delivery triage', 'Executive SLA & route dashboards'],
      },
      {
        value: 'distributors',
        num: '09',
        name: 'Distributors',
        tag: 'B2B Trade',
        icon: PackageIcon,
        desc: 'Self-serve B2B ordering portals with tiered pricing, live stock status, and clean ERP sync so dealers order faster.',
        solutions: ['Dealer & distributor ordering portals', 'Tiered pricing & catalogue sync', 'Order status & CRM follow-up automation'],
      },
    ],
  },
  {
    label: 'Commerce & Hospitality',
    accent: 'yellow',
    industries: [
      {
        value: 'real-estate',
        num: '05',
        name: 'Real estate',
        tag: 'Property',
        icon: Building02Icon,
        desc: 'High-intent launch sites, Click-to-WhatsApp qualification, and CRM routing so every site visit enquiry is handled in seconds.',
        solutions: ['Project launch microsites & visual storytelling', 'Automated lead qualification & broker routing', 'Attribution across paid media & search'],
      },
      {
        value: 'retail-chains',
        num: '06',
        name: 'Retail chains',
        tag: 'Commerce',
        icon: Store01Icon,
        desc: 'Multi-store digital catalogues, local discovery SEO, and retention loops connecting online browsing to in-store revenue.',
        solutions: ['Catalogue-first storefronts & store locators', 'Inventory sync & promo campaign engines', 'Repeat-buyer lifecycle & WhatsApp offers'],
      },
      {
        value: 'hotels',
        num: '08',
        name: 'Hotels',
        tag: 'Hospitality',
        icon: Hotel01Icon,
        desc: 'Direct booking experiences, brand craft, and guest communication flows that grow direct revenue and reduce OTA dependence.',
        solutions: ['Direct booking UX & brand identity', 'Pre-arrival & concierge messaging flows', 'Local SEO, reviews & AI-answer visibility'],
      },
    ],
  },
  {
    label: 'Business & Financial',
    accent: 'red',
    industries: [
      {
        value: 'smes',
        num: '10',
        name: 'SMEs',
        tag: 'Growth',
        icon: Rocket01Icon,
        desc: 'Phased migrations off fragile spreadsheets into connected web, CRM, and operations platforms built to survive day 365.',
        solutions: ['Connected website, CRM & ops stack', 'Parallel-run legacy tool migration', 'Dedicated 5–6 person growth pod'],
      },
      {
        value: 'professional-services',
        num: '11',
        name: 'Professional services',
        tag: 'Advisory',
        icon: Briefcase01Icon,
        desc: 'Authority-led positioning, GEO/AEO search visibility, and structured enquiry intake that attracts higher-value engagements.',
        solutions: ['Editorial brand & authority web platforms', 'GEO / AEO schema & thought-leadership hubs', 'Consultation booking & pipeline routing'],
      },
      {
        value: 'financial-services',
        num: '12',
        name: 'Financial services',
        tag: 'Fintech',
        icon: BankIcon,
        desc: 'Secure client portals, compliance-conscious workflows, and high-trust digital interfaces engineered for clarity and reliability.',
        solutions: ['Secure client onboarding & document portals', 'Role-based access & audit logging', 'Conversion-focused product & advisory sites'],
      },
    ],
  },
]

const INDUSTRY_LOOKUP = new Map<string, IndustryDetail>()
const INDUSTRY_MENU_ITEMS: BranchedMenuItem[] = INDUSTRY_GROUPS.map((group) => ({
  label: group.label,
  children: group.industries.map((ind) => {
    INDUSTRY_LOOKUP.set(ind.value, {
      value: ind.value,
      num: ind.num,
      groupLabel: group.label,
      tag: ind.tag,
      accent: group.accent,
      name: ind.name,
      desc: ind.desc,
      solutions: ind.solutions,
    })
    return {
      value: ind.value,
      label: `${ind.num}  ${ind.name}`,
      icon: ind.icon,
    }
  }),
}))

export function WorkPage({ scrollContainerRef, onHeaderStateChange }: WorkPageProps) {
  const workCardRefs = useRef<(HTMLDivElement | null)[]>([])
  const [activeIndustryKey, setActiveIndustryKey] = useState<string | null>('schools')

  const activeIndustry = useMemo(
    () => (activeIndustryKey ? INDUSTRY_LOOKUP.get(activeIndustryKey) || null : null),
    [activeIndustryKey]
  )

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

      {/* 12 Industries Served — Interactive Branched Tree */}
      <section className="bg-[#11110F] text-[#FFFFFF] py-[14vw] sm:py-[8vw] overflow-x-clip">
        {/* Section Header */}
        <div className="layout-grid items-end gap-y-5 pb-[8vw] sm:pb-[4.5vw]">
          <div className="col-span-6 sm:col-span-8">
            <div className="flex items-center gap-2.5 text-small mb-5">
              <span className="eyebrow-sq" aria-hidden="true" />
              <h2 className="text-small font-medium m-0 tracking-[-0.03em]">
                12 industries · one digital mindset
              </h2>
            </div>
            <p className="text-[9vw] sm:text-[4.4vw] leading-[0.96] tracking-[-0.045em] font-normal m-0 text-[#FFFFFF]">
              Built for sectors that
              <br />
              run the <span className="text-[#FFD83D]">real</span> world<span className="text-[#D81B38]">.</span>
            </p>
          </div>
          <div className="col-span-6 sm:col-span-4 flex sm:justify-end">
            <p className="text-body text-[#FFFFFF]/55 m-0 max-w-[32ch] sm:text-right">
              Expand a sector group and select an industry to see how our pods tailor the system.
            </p>
          </div>
        </div>

        {/* Hairline-Anchored Branched Menu + Editorial Detail Canvas */}
        <div className="border-t border-[#FFFFFF]/12 pt-8 sm:pt-12">
          <div className="layout-grid items-start gap-y-12">
            {/* Left: Interactive BranchedMenu */}
            <div className="col-span-6 sm:col-span-5">
              <div className="extra-small-text uppercase tracking-[0.14em] text-[#FFFFFF]/40 mb-5">
                01 — 12 Sectors · Select an industry
              </div>
              <BranchedMenu
                items={INDUSTRY_MENU_ITEMS}
                defaultOpen={[0]}
                defaultActive={activeIndustryKey ?? ''}
                onSelect={(value) => setActiveIndustryKey(value)}
                onToggle={(index, isOpen) => {
                  if (!isOpen && activeIndustryKey) {
                    const closedGroup = INDUSTRY_GROUPS[index]
                    if (closedGroup?.industries.some((ind) => ind.value === activeIndustryKey)) {
                      setActiveIndustryKey(null)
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

            {/* Right: Open Editorial Detail View (hidden immediately when its group is minimized) */}
            {activeIndustry && (
              <div className="col-span-6 sm:col-span-6 sm:col-start-7 sm:sticky sm:top-[8vw]">
                <div
                  key={activeIndustry.value}
                  className="practice-panel-enter border-t border-[#FFFFFF]/14 pt-6 sm:pt-8"
                >
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <span
                      className={`extra-small-text uppercase tracking-[0.14em] font-medium ${
                        activeIndustry.accent === 'red' ? 'text-[#D81B38]' : 'text-[#FFD83D]'
                      }`}
                    >
                      {activeIndustry.groupLabel} · {activeIndustry.tag}
                    </span>
                    <span className="extra-small-text uppercase tracking-[0.14em] text-[#FFFFFF]/40 tabular-nums shrink-0">
                      {activeIndustry.num} / 12
                    </span>
                  </div>

                  <div className="flex items-baseline gap-4 sm:gap-6 mb-5">
                    <span
                      className={`text-[14vw] sm:text-[5.2vw] leading-none font-normal tracking-[-0.05em] tabular-nums ${
                        activeIndustry.accent === 'red' ? 'text-[#D81B38]' : 'text-[#FFD83D]'
                      }`}
                    >
                      {activeIndustry.num}
                    </span>
                    <h3 className="text-[7vw] sm:text-[2.6vw] leading-[1.04] tracking-[-0.035em] font-normal text-[#FFFFFF] m-0">
                      {activeIndustry.name}
                    </h3>
                  </div>

                  <p className="text-body text-[#FFFFFF]/70 max-w-[52ch] m-0 mb-8">
                    {activeIndustry.desc}
                  </p>

                  <div className="border-t border-[#FFFFFF]/12 pt-5 mb-8">
                    <div className="extra-small-text uppercase tracking-[0.14em] text-[#FFFFFF]/40 mb-4">
                      Typical Scope
                    </div>
                    <ul role="list" className="list-none p-0 m-0 divide-y divide-[#FFFFFF]/10">
                      {activeIndustry.solutions.map((item) => (
                        <li
                          key={item}
                          className="py-3 flex items-center gap-3 text-body text-[#FFFFFF]/88"
                        >
                          <span
                            aria-hidden="true"
                            className={`w-1.5 h-1.5 shrink-0 ${
                              activeIndustry.accent === 'red' ? 'bg-[#D81B38]' : 'bg-[#FFD83D]'
                            }`}
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center gap-5">
                    <MainButton label="Start a project" to="/contact" />
                    <span className="extra-small-text uppercase tracking-[0.12em] text-[#FFFFFF]/40">
                      Hyderabad · Cape Town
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
