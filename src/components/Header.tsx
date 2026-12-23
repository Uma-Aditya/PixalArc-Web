import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { MainButton } from './MainButton'

interface HeaderBarProps {
  onOpenPlayer?: () => void
  showHint?: boolean
  isDarkSurface?: boolean
  activeSection?: string
}

function HeaderContent({
  onOpenPlayer,
  showHint = false,
  isDarkSurface = false,
  activeSection = '',
  visible = true,
}: HeaderBarProps & { visible?: boolean }) {
  const location = useLocation()
  const isContact = location.pathname === '/contact'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)

  const textColor = isDarkSurface ? 'text-[#FFFFFF]' : 'text-[#11110F]'

  const navItems = [
    { path: '/about', id: 'about', label: 'About,', mobileLabel: 'About' },
    { path: '/services', id: 'services', label: 'Services,', mobileLabel: 'Services' },
    { path: '/work', id: 'work', label: 'Work,', mobileLabel: 'Work' },
    { path: '/process', id: 'process', label: 'Process,', mobileLabel: 'Process' },
    { path: '/blogs', id: 'blogs', label: 'Blogs', mobileLabel: 'Blogs' },
  ]

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location.pathname])

  // Close mobile menu on Escape, resize to desktop, or outside click
  useEffect(() => {
    if (!mobileMenuOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false)
    }
    const onResize = () => {
      if (window.innerWidth >= 640) setMobileMenuOpen(false)
    }
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onResize)
    document.addEventListener('mousedown', onClickOutside)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('mousedown', onClickOutside)
    }
  }, [mobileMenuOpen])

  useEffect(() => {
    if (!visible) setMobileMenuOpen(false)
  }, [visible])

  return (
    <div ref={containerRef} className={`${textColor} transition-colors duration-300`}>
      <div className="layout-grid items-center sm:items-start">
        {/* Left: Wordmark */}
        <div className="col-span-2 sm:col-span-3 flex items-center pointer-events-auto">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="text-medium font-medium tracking-[-0.05em] leading-none no-underline text-current hover:opacity-75 transition-opacity inline-flex items-baseline"
          >
            <span>pixel</span>
            <span className="text-[#D81B38]">arc</span>
          </Link>
        </div>

        {/* Center: Desktop Page Links (unchanged) */}
        <nav
          aria-label="Primary navigation"
          className="hidden sm:flex sm:col-span-6 justify-center items-center gap-[0.45em] text-medium font-normal pointer-events-auto"
        >
          {navItems.map((item) => {
            const isCurrent =
              location.pathname === item.path || activeSection === item.id
            return (
              <Link
                key={item.id}
                to={item.path}
                className={`no-underline transition-colors duration-200 ${
                  isCurrent ? 'text-[#FFD83D]' : 'text-current hover:opacity-60'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Right: CTA + Mobile Hamburger + 'm' hint */}
        <div className="col-span-4 sm:col-span-3 flex sm:flex-col items-center sm:items-end justify-end gap-2 sm:gap-0 pointer-events-auto">
          <MainButton label="Talk to us" to="/contact" isActive={isContact} />

          {/* Mobile Hamburger Toggle */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={`sm:hidden relative w-[44px] h-[44px] rounded-[4px] flex flex-col items-center justify-center gap-[5px] border transition-colors cursor-pointer bg-transparent shrink-0 ${
              isDarkSurface
                ? 'border-[#FFFFFF]/20 text-[#FFFFFF] hover:bg-[#FFFFFF]/10'
                : 'border-[#11110F]/15 text-[#11110F] hover:bg-[#11110F]/[0.05]'
            }`}
          >
            <span
              aria-hidden="true"
              className={`block w-[20px] h-[2px] rounded-full bg-current transition-transform duration-300 ease-out origin-center ${
                mobileMenuOpen ? 'translate-y-[7px] rotate-45' : ''
              }`}
            />
            <span
              aria-hidden="true"
              className={`block w-[20px] h-[2px] rounded-full bg-current transition-opacity duration-200 ease-out ${
                mobileMenuOpen ? 'opacity-0' : 'opacity-100'
              }`}
            />
            <span
              aria-hidden="true"
              className={`block w-[20px] h-[2px] rounded-full bg-current transition-transform duration-300 ease-out origin-center ${
                mobileMenuOpen ? '-translate-y-[7px] -rotate-45' : ''
              }`}
            />
          </button>

          {showHint && (
            <button
              type="button"
              onClick={onOpenPlayer}
              className={`hidden sm:block mt-[0.4vw] extra-small-text transition-colors cursor-pointer bg-transparent border-0 p-0 ${
                isDarkSurface
                  ? 'text-[#FFFFFF]/40 hover:text-[#FFFFFF]/75'
                  : 'text-[#11110F]/35 hover:text-[#11110F]/70'
              }`}
            >
              press &apos;m&apos; for player
            </button>
          )}
        </div>
      </div>

      {/* Smooth Mobile Dropdown Navigation Menu */}
      <div
        id="mobile-nav-menu"
        inert={!mobileMenuOpen}
        className={`sm:hidden grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          mobileMenuOpen
            ? 'grid-rows-[1fr] opacity-100 pointer-events-auto'
            : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <div className="overflow-hidden">
          <nav
            aria-label="Mobile navigation"
            className={`mt-3 mx-[max(var(--margin),env(safe-area-inset-left))] mb-2 rounded-[6px] border p-2 shadow-[0_18px_40px_rgba(17,17,15,0.18)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              mobileMenuOpen ? 'translate-y-0' : '-translate-y-2'
            } ${
              isDarkSurface
                ? 'bg-[#161614] border-[#FFFFFF]/12 text-[#FFFFFF]'
                : 'bg-[#FFFFFF] border-[#11110F]/12 text-[#11110F]'
            }`}
          >
            <ul role="list" className="list-none m-0 p-0 divide-y divide-current/10">
              {navItems.map((item) => {
                const isCurrent =
                  location.pathname === item.path || activeSection === item.id
                return (
                  <li key={item.id}>
                    <Link
                      to={item.path}
                      tabIndex={mobileMenuOpen ? 0 : -1}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`min-h-[46px] px-3.5 py-2.5 flex items-center justify-between text-small no-underline rounded-[4px] transition-colors ${
                        isCurrent
                          ? isDarkSurface
                            ? 'text-[#FFD83D] bg-[#FFFFFF]/[0.05]'
                            : 'text-[#11110F] bg-[#FFD83D]/35'
                          : isDarkSurface
                            ? 'text-[#FFFFFF]/85 hover:text-[#FFD83D] hover:bg-[#FFFFFF]/[0.04]'
                            : 'text-[#11110F]/85 hover:text-[#11110F] hover:bg-[#11110F]/[0.04]'
                      }`}
                    >
                      <span>{item.mobileLabel}</span>
                      <span
                        className={`w-2 h-2 rounded-[1px] transition-all ${
                          isCurrent
                            ? 'bg-[#D81B38] rounded-full'
                            : isDarkSurface
                              ? 'bg-[#FFFFFF]/25'
                              : 'bg-[#11110F]/20'
                        }`}
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        </div>
      </div>
    </div>
  )
}

export function FixedHeader({
  visible = true,
  isDarkSurface,
  activeSection,
  onOpenPlayer,
}: {
  visible?: boolean
  isDarkSurface: boolean
  activeSection?: string
  onOpenPlayer?: () => void
}) {
  const location = useLocation()

  return (
    <header
      className="header fixed top-0 inset-x-0 z-[100] pointer-events-none"
      aria-hidden={!visible}
    >
      <div
        className={`pt-[var(--margin)] pb-[1.2vw] transition-all duration-300 ease-out ${
          isDarkSurface
            ? 'bg-[#11110F]/90 backdrop-blur-md'
            : 'bg-[#FFFFFF]/90 backdrop-blur-md'
        } ${
          visible
            ? 'opacity-100 visible translate-y-0'
            : 'opacity-0 invisible -translate-y-[10.8px]'
        }`}
      >
        <HeaderContent
          onOpenPlayer={onOpenPlayer}
          showHint={location.pathname === '/' && activeSection === 'hero'}
          isDarkSurface={isDarkSurface}
          activeSection={activeSection}
          visible={visible}
        />
      </div>
    </header>
  )
}
