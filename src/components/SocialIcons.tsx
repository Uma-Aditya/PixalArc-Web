import { useRef } from 'react'
import { SITE_INFO } from '../data/pixelarcData'

interface SocialIconsProps {
  variant?: 'dark' | 'light'
  className?: string
}

function MagneticSocialLink({
  href,
  label,
  external = false,
  variant = 'dark',
  children,
}: {
  href: string
  label: string
  external?: boolean
  variant?: 'dark' | 'light'
  children: React.ReactNode
}) {
  const ref = useRef<HTMLAnchorElement | null>(null)
  const rafRef = useRef<number>(0)

  const handlePointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== 'mouse') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = ref.current
    if (!el) return

    const rect = el.getBoundingClientRect()
    const dx = ((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 5
    const dy = ((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 5

    cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(() => {
      el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`
    })
  }

  const handlePointerLeave = () => {
    cancelAnimationFrame(rafRef.current)
    if (ref.current) {
      ref.current.style.transform = 'translate3d(0, 0, 0)'
    }
  }

  const styleClasses =
    variant === 'dark'
      ? 'border-[#FFFFFF]/15 text-[#FFFFFF] hover:border-[#FFD83D] hover:bg-[#FFD83D] hover:text-[#11110F]'
      : 'border-[#11110F]/15 text-[#11110F] hover:border-[#11110F] hover:bg-[#FFD83D] hover:text-[#11110F]'

  return (
    <a
      ref={ref}
      href={href}
      aria-label={label}
      title={label}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`inline-flex items-center justify-center w-[44px] h-[44px] rounded-[4px] border transition-colors duration-200 will-change-transform ${styleClasses}`}
    >
      {children}
    </a>
  )
}

export function SocialIcons({ variant = 'dark', className = '' }: SocialIconsProps) {
  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`.trim()}>
      {/* LinkedIn */}
      <MagneticSocialLink href={SITE_INFO.linkedin} label="Pixel Arc on LinkedIn" external variant={variant}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      </MagneticSocialLink>

      {/* Instagram */}
      <MagneticSocialLink href={SITE_INFO.instagram} label="Pixel Arc on Instagram" external variant={variant}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      </MagneticSocialLink>

      {/* WhatsApp */}
      <MagneticSocialLink href={SITE_INFO.whatsappHref} label="Chat on WhatsApp" external variant={variant}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
          <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
        </svg>
      </MagneticSocialLink>

      {/* Email */}
      <MagneticSocialLink href={`mailto:${SITE_INFO.email}`} label={`Email ${SITE_INFO.email}`} variant={variant}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      </MagneticSocialLink>

      {/* Phone */}
      <MagneticSocialLink href={SITE_INFO.phoneHref} label={`Call ${SITE_INFO.phone}`} variant={variant}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      </MagneticSocialLink>
    </div>
  )
}
