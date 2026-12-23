import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { MainButton } from '../components/MainButton'

interface NotFoundPageProps {
  onHeaderStateChange: (visible: boolean, isDark: boolean, activeSection?: string) => void
  title?: string
  description?: string
}

export function NotFoundPage({
  onHeaderStateChange,
  title = 'Page not found.',
  description = 'The page you requested does not exist or may have moved.',
}: NotFoundPageProps) {
  useEffect(() => {
    onHeaderStateChange(true, false, '')
    document.title = 'Page Not Found | Pixel Arc Digital Innovations'
    let robots = document.querySelector('meta[name="robots"]')
    if (!robots) {
      robots = document.createElement('meta')
      robots.setAttribute('name', 'robots')
      document.head.appendChild(robots)
    }
    robots.setAttribute('content', 'noindex, nofollow')
  }, [onHeaderStateChange])

  return (
    <section className="min-h-[75svh] bg-[#FFFFFF] text-[#11110F] pt-[28vw] sm:pt-[14vw] pb-[12vw] flex items-center">
      <div className="layout-grid w-full gap-y-8 items-end">
        <div className="col-span-6 sm:col-span-3">
          <div className="flex items-center gap-2 text-small mb-3">
            <span className="eyebrow-sq" aria-hidden="true" />
            <span>Error 404</span>
          </div>
          <p className="text-[18vw] sm:text-[7vw] leading-none tracking-[-0.05em] font-normal text-[#D81B38] m-0 tabular-nums">
            404
          </p>
        </div>
        <div className="col-span-6 sm:col-span-9 space-y-5">
          <h1 className="text-[10vw] sm:text-[4.8vw] leading-[0.98] tracking-[-0.04em] font-normal m-0">
            {title}
          </h1>
          <p className="text-body text-[#11110F]/70 max-w-[50ch] m-0">{description}</p>
          <div className="flex flex-wrap items-center gap-5 pt-2">
            <MainButton label="Back to home" to="/" />
            <Link to="/services" className="text-small text-[#11110F] no-underline link-underline">
              Services
            </Link>
            <Link to="/blogs" className="text-small text-[#11110F] no-underline link-underline">
              Blogs
            </Link>
            <Link to="/contact" className="text-small text-[#11110F] no-underline link-underline">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
