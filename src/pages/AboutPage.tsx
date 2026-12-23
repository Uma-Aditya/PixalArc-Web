import { useEffect } from 'react'
import { MainButton } from '../components/MainButton'
import { getImageProps } from '../lib/imageMeta'

interface AboutPageProps {
  onHeaderStateChange: (visible: boolean, isDark: boolean, activeSection?: string) => void
}

const ECOSYSTEM = [
  {
    name: 'Pixel Arc Digital Innovations',
    role: 'Customer-facing transformation',
    desc: 'Owns the client relationship, transformation consulting, growth technology, and software implementation.',
  },
  {
    name: 'GrayMatter Technologies',
    role: 'Software engineering',
    desc: 'Engineering partner for substantial custom software, AI engineering, and scalable product development.',
  },
  {
    name: 'Forgent Global',
    role: 'Enterprise transformation',
    desc: 'Enterprise-grade automation, technology outsourcing, and global capability centre solutions.',
  },
  {
    name: 'Pyramid Innovations',
    role: 'Talent & education',
    desc: 'Training, assessment, and placement platforms supplying vetted technical talent.',
  },
]

const RULES = [
  {
    num: '01',
    title: 'Projects before headcount.',
    body: 'Secure work, establish capacity, and recruit against qualified pipeline.',
  },
  {
    num: '02',
    title: 'Own the result, not the task list.',
    body: 'A dedicated pod owns a client result from initial scope through ongoing support.',
  },
  {
    num: '03',
    title: 'Build once, reuse deliberately.',
    body: 'Every implementation leaves behind tested accelerators and cleaner architecture.',
  },
  {
    num: '04',
    title: 'Launch is the start of the job.',
    body: 'Ongoing care, optimisation, and growth loops are part of what is sold from day one.',
  },
]

export function AboutPage({ onHeaderStateChange }: AboutPageProps) {
  useEffect(() => {
    onHeaderStateChange(true, false, 'about')
  }, [onHeaderStateChange])

  return (
    <div className="bg-[#FFFFFF] text-[#11110F] pt-[24vw] sm:pt-[11vw]">
      {/* Hero */}
      <section className="layout-grid gap-y-8 pb-[10vw] sm:pb-[6vw]">
        <div className="col-span-6 sm:col-span-4">
          <div className="flex items-center gap-2 text-small mb-4">
            <span className="eyebrow-sq" />
            <span>about pixel arc</span>
          </div>
          <p className="text-body text-[#11110F]/65 m-0 max-w-[34ch]">
            We connect the dots between building a business and growing one across Hyderabad and
            Cape Town.
          </p>
        </div>
        <div className="col-span-6 sm:col-span-8">
          <h1 className="text-[11vw] sm:text-[5.8vw] leading-[0.98] tracking-[-0.04em] font-normal m-0">
            Building is easy now.{' '}
            <span className="text-[#D81B38]">Building it right</span> is the work.
          </h1>
        </div>
      </section>

      {/* Dark Philosophy & 3 Pillars */}
      <section className="bg-[#11110F] text-[#FFFFFF] py-[12vw] sm:py-[7vw]">
        <div className="layout-grid items-start gap-y-10">
          <div className="col-span-6 sm:col-span-5">
            <div className="w-full aspect-[4/3] rounded-[4px] overflow-hidden bg-[#1B1B18] shadow-2xl">
              <img
                {...getImageProps('/images/studio-setup.webp', '(max-width: 639px) 92vw, 42vw')}
                alt="Pixel Arc Digital Innovation Studio"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="col-span-6 sm:col-span-6 sm:col-start-7 space-y-8">
            <div className="border-l-2 border-[#FFD83D] pl-4">
              <h2 className="text-small text-[#FFD83D] m-0">We love AI. Not blindly.</h2>
              <p className="text-body text-[#FFFFFF]/75 mt-2 m-0">
                AI can write code, create content, generate leads, and automate processes. But
                people must architect the system, understand the audience, and build the conversion
                strategy.
              </p>
            </div>
            <div className="border-l-2 border-[#D81B38] pl-4">
              <h2 className="text-small text-[#FF4D6A] m-0">Built to convert</h2>
              <p className="text-body text-[#FFFFFF]/75 mt-2 m-0">
                Disconnected digital thinking is the real problem. We unify technology, AI, brand,
                growth, and sales into one accountable team.
              </p>
            </div>
            <div className="border-l-2 border-[#FFD83D] pl-4">
              <h2 className="text-small text-[#FFD83D] m-0">Partner, not supplier</h2>
              <p className="text-body text-[#FFFFFF]/75 mt-2 m-0">
                One plan, one team, one scoreboard. Instead of six vendors who never meet, you get
                one loop that keeps getting sharper after launch.
              </p>
            </div>
            <div className="pt-2">
              <MainButton label="Talk to us" to="/contact" />
            </div>
          </div>
        </div>
      </section>

      {/* How We Operate */}
      <section className="py-[12vw] sm:py-[7vw] border-b border-[#11110F]/10">
        <div className="layout-grid mb-10">
          <div className="col-span-6 sm:col-span-12 flex items-center gap-2 text-small">
            <span className="eyebrow-sq" />
            <span>how we operate</span>
          </div>
        </div>
        <div className="layout-grid gap-y-8">
          {RULES.map((rule, idx) => (
            <div key={rule.num} className="col-span-6 sm:col-span-3 space-y-2">
              <div
                className={`text-medium font-medium ${
                  idx % 2 === 1 ? 'text-[#D81B38]' : 'text-[#11110F]'
                }`}
              >
                {rule.num}
              </div>
              <h3 className="text-small text-[#11110F] m-0">{rule.title}</h3>
              <p className="text-body text-[#11110F]/70 m-0">{rule.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Four Companies Ecosystem */}
      <section className="py-[12vw] sm:py-[7vw]">
        <div className="layout-grid gap-y-8 mb-12">
          <div className="col-span-6 sm:col-span-4">
            <div className="text-small">The Ecosystem</div>
          </div>
          <div className="col-span-6 sm:col-span-8">
            <h2 className="text-[8.5vw] sm:text-[4.6vw] leading-[0.98] tracking-[-0.04em] font-normal m-0">
              Four companies. One front door.
            </h2>
          </div>
        </div>
        <div className="layout-grid gap-y-6">
          {ECOSYSTEM.map((co, idx) => (
            <div
              key={co.name}
              className="col-span-6 sm:col-span-6 p-6 rounded-[6px] bg-[#11110F]/[0.03] border border-[#11110F]/10"
            >
              <span
                className={`extra-small-text uppercase tracking-wider font-medium ${
                  idx % 2 === 0 ? 'text-[#D81B38]' : 'text-[#11110F]/60'
                }`}
              >
                {co.role}
              </span>
              <h3 className="text-medium font-normal mt-2 mb-2">{co.name}</h3>
              <p className="text-body text-[#11110F]/75 m-0">{co.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
