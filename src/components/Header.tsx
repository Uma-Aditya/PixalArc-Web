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
}: HeaderBarProps) {
  const location = useLocation()
  const isContact = location.pathname === '/contact'

  const textColor = isDarkSurface ? 'text-[#FFFFFF]' : 'text-[#11110F]'

  const navItems = [
    { path: '/about', id: 'about', label: 'About,' },
    { path: '/services', id: 'services', label: 'Services,' },
    { path: '/work', id: 'work', label: 'Work,' },
    { path: '/process', id: 'process', label: 'Process,' },
    { path: '/blogs', id: 'blogs', label: 'Blogs' },
  ]

  return (
    <div className={`layout-grid items-start ${textColor} transition-colors duration-300`}>
      {/* Left: Wordmark */}
      <div className="col-span-3 sm:col-span-3 flex items-center pointer-events-auto">
        <Link
          to="/"
          className="text-medium font-medium tracking-[-0.05em] leading-none no-underline text-current hover:opacity-75 transition-opacity inline-flex items-baseline"
        >
          <span>pixel</span>
          <span className="text-[#D81B38]">arc</span>
        </Link>
      </div>

      {/* Center: Desktop Page Links */}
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

      {/* Right: CTA + 'm' hint */}
      <div className="col-span-3 sm:col-span-3 flex flex-col items-end pointer-events-auto">
        <MainButton label="Talk to us" to="/contact" isActive={isContact} />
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
        />
      </div>
    </header>
  )
}
