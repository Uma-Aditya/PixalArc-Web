import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MainButton } from '../components/MainButton'
import { ScrollMask } from '../components/ScrollMask'
import { FAQ_ITEMS, HERO_MEDIA } from '../data/pixelarcData'

gsap.registerPlugin(ScrollTrigger)

interface HomePageProps {
  scrollContainerRef: React.RefObject<HTMLElement | null>
  onHeaderStateChange: (visible: boolean, isDark: boolean, activeSection?: string) => void
}

const EXPLORE_PAGES = [
  {
    num: '01',
    title: 'About',
    path: '/about',
    desc: 'Our philosophy, operating rules, and the four-company ecosystem behind Pixel Arc.',
  },
  {
    num: '02',
    title: 'Services',
    path: '/services',
    desc: 'Six capabilities and 15 practices spanning AI agents, engineering, brand, and growth.',
  },
  {
    num: '03',
    title: 'Work',
    path: '/work',
    desc: 'Selected client scope across Crystal Decors, SLV Scaffolding, River Express, and GrayMatter.',
  },
  {
    num: '04',
    title: 'Process',
    path: '/process',
    desc: 'How our dedicated 5 to 6 person pods discover, architect, build, and own the loop.',
  },
]

export function HomePage({ scrollContainerRef, onHeaderStateChange }: HomePageProps) {
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-0')
  const rootRef = useRef<HTMLDivElement | null>(null)
  const faqSectionRef = useRef<HTMLElement | null>(null)
  const preFooterRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const scroller = scrollContainerRef.current
    if (!scroller) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const updateOnScroll = () => {
      const scrollTop = scroller.scrollTop
      const preFooterTop = preFooterRef.current?.offsetTop ?? 4200
      const inPreFooter = scrollTop >= preFooterTop - 80

      onHeaderStateChange(true, inPreFooter, scrollTop < 400 ? 'hero' : '')
      ScrollTrigger.update()
    }

    updateOnScroll()
    scroller.addEventListener('scroll', updateOnScroll, { passive: true })
    window.addEventListener('resize', updateOnScroll)

    if (prefersReducedMotion) {
      return () => {
        scroller.removeEventListener('scroll', updateOnScroll)
        window.removeEventListener('resize', updateOnScroll)
      }
    }

    const ctx = gsap.context(() => {
      gsap.from('.hero-letter', {
        yPercent: 115,
        rotate: 5,
        opacity: 0,
        duration: 0.9,
        stagger: 0.045,
        ease: 'power4.out',
        delay: 0.05,
      })

      gsap.from('.hero-card', {
        y: 70,
        scale: 0.86,
        opacity: 0,
        duration: 1,
        stagger: 0.12,
        ease: 'power3.out',
        delay: 0.25,
      })

      gsap.to('.hero-card-float-a', {
        y: -10,
        duration: 3.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })
      gsap.to('.hero-card-float-b', {
        y: 10,
        duration: 3.8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })

      gsap.from('.hero-bottom-item', {
        y: 26,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        delay: 0.45,
      })

      gsap.to('.hero-cards-wrap', {
        y: -60,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          scroller,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })

      gsap.from('.faq-row', {
        y: 24,
        opacity: 0,
        duration: 0.55,
        stagger: 0.06,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.faq-list-wrap',
          scroller,
          start: 'top 82%',
        },
      })

      gsap.to('.prefooter-prop-left', {
        y: -70,
        rotate: 4,
        ease: 'none',
        scrollTrigger: {
          trigger: preFooterRef.current,
          scroller,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      })
      gsap.to('.prefooter-prop-right', {
        y: 65,
        rotate: -5,
        ease: 'none',
        scrollTrigger: {
          trigger: preFooterRef.current,
          scroller,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      })

      requestAnimationFrame(() => ScrollTrigger.refresh())
    }, rootRef)

    return () => {
      ctx.revert()
      scroller.removeEventListener('scroll', updateOnScroll)
      window.removeEventListener('resize', updateOnScroll)
    }
  }, [scrollContainerRef, onHeaderStateChange])

  const wordmarkChars = 'pixelarc'.split('')

  return (
    <div ref={rootRef} className="w-full">
      {/* 1. HERO SECTION */}
      <section
        id="hero"
        className="relative min-h-[100vh] min-h-[100svh] bg-[#FFFFFF] text-[#11110F] flex flex-col justify-between pt-[22vw] sm:pt-[9vw] pb-[var(--margin)] overflow-x-clip"
      >
        <div className="layout-grid relative items-center my-auto">
          <div className="col-span-6 sm:col-span-12 flex flex-col items-center">
            <h1 className="text-[26vw] sm:text-[20vw] font-normal leading-none tracking-[-0.07em] text-[#11110F] m-0 select-none text-center z-10 overflow-hidden py-[0.04em]">
              <span className="sr-only">Pixel Arc Digital Innovations</span>
              <span aria-hidden="true">
                {wordmarkChars.map((ch, idx) => (
                  <span
                    key={idx}
                    className={`hero-letter inline-block ${idx >= 5 ? 'text-[#D81B38]' : ''}`}
                  >
                    {ch}
                  </span>
                ))}
              </span>
            </h1>

            <div className="hero-cards-wrap relative flex items-center justify-center gap-3 sm:gap-6 -mt-[4vw] sm:-mt-[3.5vw] z-20 w-full max-w-[92vw] sm:max-w-[74vw]">
              <div
                className="hero-card hero-card-float-a w-[24vw] sm:w-[16vw] aspect-[4/3] rounded-[4px] overflow-hidden shadow-[0_20px_50px_rgba(17,17,15,0.18)] bg-[#11110F] shrink-0"
                style={{ transform: `rotate(${HERO_MEDIA[1].tilt})` }}
              >
                <img
                  src={HERO_MEDIA[1].src}
                  alt={HERO_MEDIA[1].alt}
                  width={1152}
                  height={864}
                  fetchPriority="high"
                  className="w-full h-full object-cover"
                />
              </div>

              <div
                className="hero-card hero-card-float-b w-[46vw] sm:w-[34vw] aspect-[16/10] rounded-[6px] overflow-hidden shadow-[0_28px_70px_rgba(17,17,15,0.22)] bg-[#11110F] shrink-0 z-10"
                style={{ transform: `rotate(${HERO_MEDIA[0].tilt})` }}
              >
                <img
                  src={HERO_MEDIA[0].src}
                  alt={HERO_MEDIA[0].alt}
                  width={1344}
                  height={756}
                  fetchPriority="high"
                  className="w-full h-full object-cover"
                />
              </div>

              <div
                className="hero-card hero-card-float-a w-[24vw] sm:w-[16vw] aspect-[4/3] rounded-[4px] overflow-hidden shadow-[0_20px_50px_rgba(17,17,15,0.18)] bg-[#11110F] shrink-0"
                style={{ transform: `rotate(${HERO_MEDIA[2].tilt})` }}
              >
                <img
                  src={HERO_MEDIA[2].src}
                  alt={HERO_MEDIA[2].alt}
                  width={1152}
                  height={864}
                  fetchPriority="high"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="layout-grid items-end gap-y-4 mt-8">
          <div className="hero-bottom-item col-span-6 sm:col-span-5">
            <p className="text-small text-[#11110F] m-0">
              3 days to build a product. 365 days to fix it.
              <br />
              Pixel Arc Digital is an AI, engineering &amp; growth studio connecting the dots
              between building a business and growing one.
            </p>
          </div>
          <div className="hero-bottom-item col-span-6 sm:col-span-7 flex sm:justify-end">
            <span className="text-small text-[#11110F] text-left sm:text-right">
              Hyderabad · Cape Town &nbsp;|&nbsp; Scroll to explore ↓
            </span>
          </div>
        </div>
      </section>

      {/* 2. SCROLL MASK SHOWCASE (right after Hero & Preloader) */}
      <ScrollMask scrollContainerRef={scrollContainerRef} />

      {/* 3. EXPLORE DEDICATED PAGES DIRECTORY */}
      <section className="bg-[#11110F] text-[#FFFFFF] py-[12vw] sm:py-[7vw]">
        <div className="layout-grid mb-10 items-center">
          <div className="col-span-6 sm:col-span-8 flex items-center gap-2 text-small">
            <span className="eyebrow-sq" />
            <h2 className="text-small font-medium m-0">explore pixelarc</h2>
          </div>
          <div className="col-span-6 sm:col-span-4 flex sm:justify-end">
            <span className="extra-small-text text-[#FFFFFF]/55 uppercase tracking-wider">
              Build. Attract. Convert. Retain. Scale.
            </span>
          </div>
        </div>

        <div className="layout-grid gap-y-6">
          {EXPLORE_PAGES.map((page, idx) => (
            <Link
              key={page.path}
              to={page.path}
              className="col-span-6 sm:col-span-6 p-6 sm:p-8 rounded-[6px] bg-[#161614] border border-[#FFFFFF]/10 hover:border-[#FFD83D] transition-colors no-underline text-[#FFFFFF] group flex flex-col justify-between min-h-[200px]"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-small font-medium ${
                    idx % 2 === 1 ? 'text-[#D81B38]' : 'text-[#FFD83D]'
                  }`}
                >
                  {page.num}
                </span>
                <span className="text-small text-[#FFFFFF]/40 group-hover:text-[#FFD83D] group-hover:translate-x-1 transition-all">
                  →
                </span>
              </div>
              <div className="mt-8">
                <h3 className="text-medium font-normal m-0">{page.title}</h3>
                <p className="text-body text-[#FFFFFF]/70 mt-2 m-0">{page.desc}</p>
              </div>
            </Link>
          ))}

          {/* 05 Blogs Banner */}
          <Link
            to="/blogs"
            className="col-span-6 sm:col-span-12 p-6 sm:p-8 rounded-[6px] bg-[#161614] border border-[#FFFFFF]/10 hover:border-[#D81B38] transition-colors no-underline text-[#FFFFFF] group flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <span className="text-small font-medium text-[#FFD83D]">05 · Blogs &amp; Journal</span>
              <h3 className="text-medium font-normal mt-2 mb-1">
                Field notes on AI agents, software architecture, and GEO.
              </h3>
              <p className="text-body text-[#FFFFFF]/65 m-0">
                Read our latest guides and technical perspectives.
              </p>
            </div>
            <span className="text-medium text-[#D81B38] group-hover:translate-x-1 transition-transform shrink-0">
              Read blogs →
            </span>
          </Link>
        </div>
      </section>

      {/* 4. UNLIMITED ECOSYSTEM + FAQ SECTION */}
      <section ref={faqSectionRef} className="bg-[#FFFFFF] text-[#11110F] py-[12vw] sm:py-[7vw]">
        <div className="layout-grid gap-y-6 pb-[10vw] sm:pb-[6vw] border-b border-[#11110F]/10">
          <div className="col-span-6 sm:col-span-4">
            <div className="text-small">Four companies</div>
            <p className="text-body text-[#11110F]/60 mt-2 max-w-[32ch] m-0">
              One front door: Pixel Arc, GrayMatter Technologies, Forgent Global, and Pyramid
              Innovations.
            </p>
          </div>
          <div className="col-span-6 sm:col-span-8">
            <h2 className="text-[8.5vw] sm:text-[4.6vw] leading-[0.98] tracking-[-0.04em] font-normal m-0">
              no siloed vendors
              <br />
              just one connected team
            </h2>
          </div>
        </div>

        <div className="layout-grid pt-[10vw] sm:pt-[6vw] gap-y-10">
          <div className="col-span-6 sm:col-span-4">
            <div className="flex items-center gap-2 text-small mb-6">
              <span className="eyebrow-sq" />
              <span>any questions?</span>
            </div>
            <div
              className="w-full max-w-[340px] aspect-[4/3] rounded-[4px] overflow-hidden shadow-[0_20px_50px_rgba(17,17,15,0.14)] bg-[#11110F]"
              style={{ transform: 'rotate(-4deg)' }}
            >
              <img
                src="/images/hero-flatlay.webp"
                alt="Pixel Arc Architecture & Strategy"
                width={1152}
                height={864}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="faq-list-wrap col-span-6 sm:col-span-8 divide-y divide-[#11110F]/15 border-t border-b border-[#11110F]/15">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id
              return (
                <div
                  key={item.id}
                  className={`faq-row transition-colors duration-200 hover:bg-[#11110F]/[0.03] ${
                    isOpen ? 'is-open' : ''
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    className="w-full py-[18px] sm:py-[28.8px] px-2 flex items-center justify-between gap-4 text-left bg-transparent border-0 cursor-pointer"
                  >
                    <span className="text-small text-[#11110F]">{item.question}</span>
                    <span className="eyebrow-sq" aria-hidden="true" />
                  </button>
                  <div className={`faq-answer ${isOpen ? 'is-open' : ''}`}>
                    <div>
                      <p className="text-body text-[#11110F]/70 pb-6 px-2 m-0 max-w-[65ch]">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 5. PRE-FOOTER CTA */}
      <section
        ref={preFooterRef}
        className="relative min-h-[85svh] sm:min-h-[1080px] flex items-center justify-center text-[#FFFFFF] overflow-clip bg-[#11110F]"
      >
        <img
          src="/images/hero-architecture.webp"
          alt="Pixel Arc headquarters horizon"
          width={1152}
          height={864}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#11110F]/45" />

        <div
          className="prefooter-prop-left hidden sm:flex absolute left-[6vw] top-[24%] w-[11vw] aspect-square rounded-[8px] bg-[#D81B38] text-[#FFFFFF] font-medium items-center justify-center text-xs uppercase tracking-widest shadow-xl"
          style={{ transform: 'rotate(-8deg)' }}
        >
          AI · 365
        </div>
        <div
          className="prefooter-prop-right hidden sm:flex absolute right-[6vw] bottom-[22%] w-[11vw] aspect-square rounded-[8px] bg-[#FFD83D]/90 text-[#11110F] font-medium items-center justify-center text-xs uppercase tracking-widest shadow-xl"
          style={{ transform: 'rotate(7deg)' }}
        >
          SCALE
        </div>

        <div className="layout-grid relative z-10 w-full">
          <div className="col-span-6 sm:col-span-8 sm:col-start-3 text-center flex flex-col items-center">
            <h2 className="text-[9vw] sm:text-[5.2vw] leading-[0.98] tracking-[-0.04em] font-normal m-0">
              your competitors aren&apos;t waiting for the future.
            </h2>
            <div className="mt-8">
              <MainButton label="Talk to us" to="/contact" />
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
