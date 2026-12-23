import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  Call02Icon,
  CodeIcon,
  File02Icon,
  RepeatIcon,
  Rocket01Icon,
  TestTube01Icon,
} from '@hugeicons/core-free-icons'
import { MainButton } from '../components/MainButton'
import BranchedMenu, { type BranchedMenuItem } from '../components/BranchedMenu'
import { PROCESS_STEPS } from '../data/pixelarcData'

gsap.registerPlugin(ScrollTrigger)

interface ProcessPageProps {
  scrollContainerRef: React.RefObject<HTMLElement | null>
  onHeaderStateChange: (visible: boolean, isDark: boolean, activeSection?: string) => void
}

interface EngagementStepDetail {
  value: string
  num: string
  phaseLabel: string
  cadence: string
  title: string
  desc: string
  outputs: string[]
}

const ENGAGEMENT_PHASES: {
  label: string
  steps: (Omit<EngagementStepDetail, 'phaseLabel'> & { icon: typeof Call02Icon })[]
}[] = [
  {
    label: 'Phase 01 · Align & Scope',
    steps: [
      {
        value: 'first-call',
        num: '01',
        cadence: 'Day 1',
        title: 'First call',
        icon: Call02Icon,
        desc: 'Understand the real business bottleneck, revenue goals, and existing systems before debating a single feature list.',
        outputs: [
          'Business reality & workflow audit',
          'Priority outcomes & success metrics',
          'Recommended pod shape & timeline',
        ],
      },
      {
        value: 'written-proposal',
        num: '02',
        cadence: '48 hours',
        title: 'Written proposal',
        icon: File02Icon,
        desc: 'A clear, plain-English document covering exact scope, pod composition, milestones, architecture plan, and transparent investment.',
        outputs: [
          'Detailed scope & milestone schedule',
          'Dedicated 5–6 person pod breakdown',
          'Clear fixed or phased investment',
        ],
      },
    ],
  },
  {
    label: 'Phase 02 · Prove & Build',
    steps: [
      {
        value: 'small-pilot',
        num: '03',
        cadence: 'Week 1–2',
        title: 'Small pilot',
        icon: TestTube01Icon,
        desc: 'Validate architecture, design craft, and team velocity with real, shippable deliverables before committing to the full build.',
        outputs: [
          'Working vertical slice in staging',
          'Architecture & integration sign-off',
          'Verified weekly delivery rhythm',
        ],
      },
      {
        value: 'build',
        num: '04',
        cadence: 'Focused sprints',
        title: 'Build',
        icon: CodeIcon,
        desc: 'Full-stack engineering, AI workflow integration, brand execution, and search/analytics wiring delivered by one connected pod.',
        outputs: [
          'Production web, app & AI modules',
          'Design system & brand collateral',
          'Weekly demos & transparent QA',
        ],
      },
    ],
  },
  {
    label: 'Phase 03 · Launch & Scale',
    steps: [
      {
        value: 'switch-over',
        num: '05',
        cadence: 'Go-live',
        title: 'Switch-over',
        icon: Rocket01Icon,
        desc: 'Parallel-run verification and zero-downtime deployment so your team moves onto the new system without halting daily operations.',
        outputs: [
          'Zero-downtime production cutover',
          'End-to-end QA, security & SEO checks',
          'Team handoff & analytics wiring',
        ],
      },
      {
        value: 'keep-going',
        num: '06',
        cadence: 'Day 365 & beyond',
        title: 'Keep going',
        icon: RepeatIcon,
        desc: 'Launch is where the compounding starts. We continuously measure, tune, and evolve your engine across attract, convert, and retain.',
        outputs: [
          'Ongoing pod engineering & AI tuning',
          'GEO/SEO, CRO & pipeline optimisation',
          'Monthly KPI review & roadmap updates',
        ],
      },
    ],
  },
]

const STEP_LOOKUP = new Map<string, EngagementStepDetail>()
const ENGAGEMENT_MENU_ITEMS: BranchedMenuItem[] = ENGAGEMENT_PHASES.map((phase) => ({
  label: phase.label,
  children: phase.steps.map((step) => {
    STEP_LOOKUP.set(step.value, {
      value: step.value,
      num: step.num,
      phaseLabel: phase.label,
      cadence: step.cadence,
      title: step.title,
      desc: step.desc,
      outputs: step.outputs,
    })
    return {
      value: step.value,
      label: `${step.num}  ${step.title}`,
      icon: step.icon,
    }
  }),
}))

export function ProcessPage({ scrollContainerRef, onHeaderStateChange }: ProcessPageProps) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [activeStepKey, setActiveStepKey] = useState<string | null>('first-call')

  const activeStep = useMemo(
    () => (activeStepKey ? STEP_LOOKUP.get(activeStepKey) || null : null),
    [activeStepKey]
  )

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
            const targetScale = 0.93 + idx * 0.015
            gsap.fromTo(
              cardEl,
              { scale: 1 },
              {
                scale: targetScale,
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

      {/* 6-Step Engagement Loop — Interactive Branched Tree (Light Surface) */}
      <section className="bg-[#FFFFFF] text-[#11110F] py-[14vw] sm:py-[8vw] overflow-x-clip">
        {/* Section Header */}
        <div className="layout-grid items-end gap-y-5 pb-[8vw] sm:pb-[4.5vw]">
          <div className="col-span-6 sm:col-span-8">
            <div className="flex items-center gap-2.5 text-small mb-5">
              <span className="eyebrow-sq" aria-hidden="true" />
              <h2 className="text-small font-medium m-0 tracking-[-0.03em]">
                engagement flow · 6 steps
              </h2>
            </div>
            <p className="text-[9vw] sm:text-[4.4vw] leading-[0.96] tracking-[-0.045em] font-normal m-0 text-[#11110F]">
              From first call
              <br />
              to <span className="text-[#D81B38]">day 365</span> momentum<span className="text-[#FFD83D]">.</span>
            </p>
          </div>
          <div className="col-span-6 sm:col-span-4 flex sm:justify-end">
            <p className="text-body text-[#11110F]/60 m-0 max-w-[32ch] sm:text-right">
              Expand any phase and select a step to see how every engagement moves cleanly from scope to scale.
            </p>
          </div>
        </div>

        {/* Hairline-Anchored Branched Menu + Editorial Detail Canvas */}
        <div className="border-t border-[#11110F]/12 pt-8 sm:pt-12">
          <div className="layout-grid items-start gap-y-12">
            {/* Left: Interactive BranchedMenu (Light Theme) */}
            <div className="col-span-6 sm:col-span-5">
              <div className="extra-small-text uppercase tracking-[0.14em] text-[#11110F]/45 mb-5">
                Phase 01 — 03 · Select a step
              </div>
              <BranchedMenu
                items={ENGAGEMENT_MENU_ITEMS}
                defaultOpen={[0, 1]}
                defaultActive={activeStepKey ?? ''}
                onSelect={(value) => setActiveStepKey(value)}
                onToggle={(index, isOpen) => {
                  if (!isOpen && activeStepKey) {
                    const closedPhase = ENGAGEMENT_PHASES[index]
                    if (closedPhase?.steps.some((step) => step.value === activeStepKey)) {
                      setActiveStepKey(null)
                    }
                  }
                }}
                color="#11110F"
                accentColor="#D81B38"
                lineColor="#D4D4CE"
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

            {/* Right: Open Editorial Detail View (hidden immediately when its phase is minimized) */}
            {activeStep && (
              <div className="col-span-6 sm:col-span-6 sm:col-start-7 sm:sticky sm:top-[8vw]">
                <div
                  key={activeStep.value}
                  className="practice-panel-enter border-t border-[#11110F]/14 pt-6 sm:pt-8"
                >
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <span className="extra-small-text uppercase tracking-[0.14em] font-medium text-[#D81B38]">
                      {activeStep.phaseLabel} · {activeStep.cadence}
                    </span>
                    <span className="extra-small-text uppercase tracking-[0.14em] text-[#11110F]/45 tabular-nums shrink-0">
                      {activeStep.num} / 06
                    </span>
                  </div>

                  <div className="flex items-baseline gap-4 sm:gap-6 mb-5">
                    <span className="text-[14vw] sm:text-[5.2vw] leading-none font-normal tracking-[-0.05em] tabular-nums text-[#D81B38]">
                      {activeStep.num}
                    </span>
                    <h3 className="text-[7vw] sm:text-[2.6vw] leading-[1.04] tracking-[-0.035em] font-normal text-[#11110F] m-0">
                      {activeStep.title}
                    </h3>
                  </div>

                  <p className="text-body text-[#11110F]/70 max-w-[52ch] m-0 mb-8">
                    {activeStep.desc}
                  </p>

                  <div className="border-t border-[#11110F]/12 pt-5 mb-8">
                    <div className="extra-small-text uppercase tracking-[0.14em] text-[#11110F]/45 mb-4">
                      Key Outputs
                    </div>
                    <ul role="list" className="list-none p-0 m-0 divide-y divide-[#11110F]/10">
                      {activeStep.outputs.map((item) => (
                        <li
                          key={item}
                          className="py-3 flex items-center gap-3 text-body text-[#11110F]/88"
                        >
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 shrink-0 bg-[#FFD83D]"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center gap-5">
                    <MainButton label="Start the loop" to="/contact" />
                    <span className="extra-small-text uppercase tracking-[0.12em] text-[#11110F]/45">
                      Transparent scope from day 1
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
