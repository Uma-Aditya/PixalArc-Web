import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MainButton } from './MainButton'
import { SocialIcons } from './SocialIcons'
import { SITE_INFO } from '../data/pixelarcData'

export function Footer({ onBackToTop }: { onBackToTop: () => void }) {
  const [openGroup, setOpenGroup] = useState<string | null>(null)

  const toggleGroup = (key: string) => {
    setOpenGroup((prev) => (prev === key ? null : key))
  }

  return (
    <footer
      className="bg-[#11110F] text-[#FFFFFF] pt-[8vw] sm:pt-[5vw] pb-0 relative z-20 overflow-clip"
      style={{ containerType: 'inline-size' }}
    >
      <div className="layout-grid gap-y-[6vw] sm:gap-y-0">
        {/* Wordmark */}
        <div className="col-span-6 sm:col-span-3">
          <Link
            to="/"
            onClick={onBackToTop}
            className="text-medium font-medium tracking-[-0.05em] text-[#FFFFFF] no-underline hover:opacity-80 transition-opacity inline-flex items-baseline"
          >
            <span>pixel</span>
            <span className="text-[#D81B38]">arc</span>
          </Link>
          <p className="mt-3 extra-small-text text-[#FFFFFF]/55 max-w-[26ch]">
            {SITE_INFO.tagline}
          </p>
          {/* TODO: Confirm Hyderabad address/PIN (500081 vs live 500084) and Cape Town street address */}
          <p className="mt-2 extra-small-text text-[#FFFFFF]/45 max-w-[28ch] leading-relaxed">
            Jayabheri Silicon Towers, Hitech City, Hyderabad 500081 · Cape Town
          </p>
          <SocialIcons variant="dark" className="mt-5" />
        </div>

        {/* Col 1: Navigation (accordion on <768px, open list on >=768px) */}
        <nav aria-label="Footer navigation" className="col-span-6 md:col-span-2">
          <button
            type="button"
            aria-expanded={openGroup === 'nav'}
            aria-controls="footer-nav-list"
            onClick={() => toggleGroup('nav')}
            className="md:hidden w-full min-h-[44px] flex items-center justify-between extra-small-text text-[#FFFFFF]/70 bg-transparent border-0 border-b border-[#FFFFFF]/15 py-2 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <span className="eyebrow-sq" />
              <span>navigation</span>
            </span>
            <span>{openGroup === 'nav' ? '−' : '+'}</span>
          </button>
          <div className="hidden md:flex items-center gap-2 extra-small-text text-[#FFFFFF]/60 mb-3">
            <span className="eyebrow-sq" />
            <span>navigation</span>
          </div>
          <div
            id="footer-nav-list"
            className={`faq-answer md:!block ${openGroup === 'nav' ? 'is-open' : ''}`}
          >
            <div>
              <ul role="list" className="space-y-2 text-small list-none p-0 m-0 pt-3 md:pt-0">
                {[
                  { path: '/about', label: 'About' },
                  { path: '/services', label: 'Services' },
                  { path: '/work', label: 'Work' },
                  { path: '/process', label: 'Process' },
                  { path: '/blogs', label: 'Blogs' },
                ].map((item) => (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className="text-[#FFFFFF] no-underline link-underline hover:text-[#FFD83D] transition-colors duration-200"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </nav>

        {/* Col 2: Capabilities */}
        <nav aria-label="Footer capabilities" className="col-span-6 md:col-span-3">
          <button
            type="button"
            aria-expanded={openGroup === 'cap'}
            aria-controls="footer-cap-list"
            onClick={() => toggleGroup('cap')}
            className="md:hidden w-full min-h-[44px] flex items-center justify-between extra-small-text text-[#FFFFFF]/70 bg-transparent border-0 border-b border-[#FFFFFF]/15 py-2 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <span className="eyebrow-sq" />
              <span>capabilities</span>
            </span>
            <span>{openGroup === 'cap' ? '−' : '+'}</span>
          </button>
          <div className="hidden md:flex items-center gap-2 extra-small-text text-[#FFFFFF]/60 mb-3">
            <span className="eyebrow-sq" />
            <span>capabilities</span>
          </div>
          <div
            id="footer-cap-list"
            className={`faq-answer md:!block ${openGroup === 'cap' ? 'is-open' : ''}`}
          >
            <div>
              <ul role="list" className="space-y-2 text-small list-none p-0 m-0 pt-3 md:pt-0">
                <li>
                  <Link
                    to="/services#ai-agents"
                    className="text-[#FFFFFF] no-underline link-underline hover:text-[#FFD83D] transition-colors duration-200"
                  >
                    AI &amp; Agents
                  </Link>
                </li>
                <li>
                  <Link
                    to="/services#engineering"
                    className="text-[#FFFFFF] no-underline link-underline hover:text-[#FFD83D] transition-colors duration-200"
                  >
                    Software Engineering
                  </Link>
                </li>
                <li>
                  <Link
                    to="/services#branding"
                    className="text-[#FFFFFF] no-underline link-underline hover:text-[#FFD83D] transition-colors duration-200"
                  >
                    Brand &amp; Growth Studio
                  </Link>
                </li>
                <li>
                  <Link
                    to="/services#transform"
                    className="text-[#FFFFFF] no-underline link-underline hover:text-[#FFD83D] transition-colors duration-200"
                  >
                    Business Transformation
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </nav>

        {/* Col 3: Connect */}
        <nav aria-label="Footer connect" className="col-span-6 md:col-span-2">
          <button
            type="button"
            aria-expanded={openGroup === 'conn'}
            aria-controls="footer-conn-list"
            onClick={() => toggleGroup('conn')}
            className="md:hidden w-full min-h-[44px] flex items-center justify-between extra-small-text text-[#FFFFFF]/70 bg-transparent border-0 border-b border-[#FFFFFF]/15 py-2 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <span className="eyebrow-sq" />
              <span>connect</span>
            </span>
            <span>{openGroup === 'conn' ? '−' : '+'}</span>
          </button>
          <div className="hidden md:flex items-center gap-2 extra-small-text text-[#FFFFFF]/60 mb-3">
            <span className="eyebrow-sq" />
            <span>connect</span>
          </div>
          <div
            id="footer-conn-list"
            className={`faq-answer md:!block ${openGroup === 'conn' ? 'is-open' : ''}`}
          >
            <div>
              <ul role="list" className="space-y-2 text-small list-none p-0 m-0 pt-3 md:pt-0">
                <li>
                  <a
                    href={`mailto:${SITE_INFO.email}`}
                    className="text-[#FFFFFF] no-underline link-underline hover:text-[#FFD83D] transition-colors"
                  >
                    {SITE_INFO.email}
                  </a>
                </li>
                <li>
                  <a
                    href={SITE_INFO.phoneHref}
                    className="text-[#FFFFFF] no-underline link-underline hover:text-[#FFD83D] transition-colors"
                  >
                    {SITE_INFO.phone}
                  </a>
                </li>
                <li>
                  <a
                    href={SITE_INFO.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#FFFFFF] no-underline link-underline hover:text-[#FFD83D] transition-colors"
                  >
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a
                    href={SITE_INFO.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#FFFFFF] no-underline link-underline hover:text-[#FFD83D] transition-colors"
                  >
                    Instagram
                  </a>
                </li>
                <li>
                  <a
                    href={SITE_INFO.x}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#FFFFFF] no-underline link-underline hover:text-[#FFD83D] transition-colors"
                  >
                    X (Twitter)
                  </a>
                </li>
                <li>
                  <a
                    href={SITE_INFO.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#FFFFFF] no-underline link-underline hover:text-[#FFD83D] transition-colors"
                  >
                    Facebook
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </nav>

        {/* Right CTA */}
        <div className="col-span-6 md:col-span-2 flex md:justify-end items-start pt-2 md:pt-0">
          <MainButton label="Talk to us" to="/contact" />
        </div>
      </div>

      {/* Bottom Legal & Back to Top Bar */}
      <div className="layout-grid mt-[8vw] sm:mt-[5vw] pt-6 border-t border-[#FFFFFF]/10 items-center gap-y-3">
        <div className="col-span-6 sm:col-span-4 extra-small-text text-[#FFFFFF]/55">
          {SITE_INFO.copyright}
        </div>
        <div className="col-span-3 sm:col-span-3">
          <button
            type="button"
            onClick={onBackToTop}
            className="back-to-top min-h-[44px] sm:min-h-0 extra-small-text font-thin text-[#FFFFFF]/60 hover:text-[#FFFFFF] cursor-pointer hover:scale-105 transition-transform bg-transparent border-0 p-0"
          >
            ↑ back to top
          </button>
        </div>
        <div className="col-span-3 sm:col-span-5 flex flex-wrap items-center sm:justify-end gap-x-5 gap-y-1 extra-small-text text-[#FFFFFF]/55">
          <Link to="/privacy" className="min-h-[44px] sm:min-h-0 inline-flex items-center text-current no-underline link-underline hover:text-[#FFFFFF]">
            privacy
          </Link>
          <Link to="/terms" className="min-h-[44px] sm:min-h-0 inline-flex items-center text-current no-underline link-underline hover:text-[#FFFFFF]">
            terms of use
          </Link>
          <span>{SITE_INFO.locations.toLowerCase()}</span>
        </div>
      </div>

      {/* Oversized Clipped cqw Wordmark (v2 MotionFooter pattern, zero 100vw overflow) */}
      <div
        aria-hidden="true"
        className="w-full overflow-hidden select-none pointer-events-none mt-[4vw] sm:mt-[2vw]"
      >
        <div
          className="text-center font-normal tracking-[-0.06em] translate-y-[14%]"
          style={{
            fontSize: 'calc(100cqw / (8 * 0.52))',
            lineHeight: 0.8,
          }}
        >
          <span className="text-[#FFFFFF]/[0.07]">pixel</span>
          <span className="text-[#D81B38]/[0.22]">arc</span>
        </div>
      </div>
    </footer>
  )
}
