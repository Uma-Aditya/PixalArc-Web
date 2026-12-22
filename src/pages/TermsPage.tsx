import { useEffect } from 'react'
import { SITE_INFO } from '../data/pixelarcData'

export function TermsPage({
  onHeaderStateChange,
}: {
  onHeaderStateChange: (visible: boolean, isDark: boolean) => void
}) {
  useEffect(() => {
    onHeaderStateChange(true, false)
  }, [onHeaderStateChange])

  return (
    <div className="bg-[#FFFFFF] text-[#11110F] pt-[24vw] sm:pt-[11vw] pb-[10vw]">
      <div className="layout-grid items-start gap-y-10">
        {/* Sticky Left Sidebar */}
        <aside className="col-span-6 sm:col-span-4 sm:sticky sm:top-[7vw] space-y-6">
          <div className="flex items-center gap-2 text-small">
            <span className="eyebrow-sq" />
            <span>The small print</span>
          </div>
          <div className="extra-small-text text-[#11110F]/55">
            Last updated 19 November 2026
          </div>
          <div className="space-y-2 pt-4 border-t border-[#11110F]/10">
            <div className="extra-small-text text-[#11110F]/45 uppercase tracking-wider">
              On this page
            </div>
            <ul className="space-y-1.5 text-body list-none p-0 m-0">
              <li>
                <a href="#scope" className="text-current no-underline hover:opacity-60">
                  1. Engagement &amp; scope
                </a>
              </li>
              <li>
                <a href="#ip" className="text-current no-underline hover:opacity-60">
                  2. Intellectual property
                </a>
              </li>
              <li>
                <a href="#compliance" className="text-current no-underline hover:opacity-60">
                  3. Ethical AI &amp; campaign standards
                </a>
              </li>
              <li>
                <a href="#contact-legal" className="text-current no-underline hover:opacity-60">
                  4. Contact
                </a>
              </li>
            </ul>
          </div>
        </aside>

        {/* Right Editorial Content */}
        <article className="col-span-6 sm:col-span-8 space-y-10">
          <h1 className="text-[12vw] sm:text-[7.2vw] leading-[0.95] tracking-[-0.04em] font-normal m-0">
            terms of use.
          </h1>

          <section id="scope" className="space-y-3">
            <h2 className="text-medium font-normal m-0">1. Engagement &amp; scope</h2>
            <p className="text-body text-[#11110F]/80 m-0">
              All software engineering, AI transformation, and growth studio engagements with{' '}
              {SITE_INFO.fullBrand} are governed by a written proposal and statement of work signed
              prior to project commencement.
            </p>
          </section>

          <section id="ip" className="space-y-3">
            <h2 className="text-medium font-normal m-0">2. Intellectual property</h2>
            <p className="text-body text-[#11110F]/80 m-0">
              All content, visual architecture, and branding on this site belong to{' '}
              {SITE_INFO.fullBrand}. Case study metrics are published only with explicit client
              sign-off.
            </p>
          </section>

          <section id="compliance" className="space-y-3">
            <h2 className="text-medium font-normal m-0">3. Ethical AI &amp; campaign standards</h2>
            <p className="text-body text-[#11110F]/80 m-0">
              We strictly prohibit automated bots, impersonation, deepfakes, and scraped personal
              data across all digital and public campaigns, operating in full compliance with
              applicable regional and regulatory standards.
            </p>
          </section>

          <section id="contact-legal" className="space-y-3">
            <h2 className="text-medium font-normal m-0">4. Contact</h2>
            <p className="text-body text-[#11110F]/80 m-0">
              Questions regarding these terms may be directed to {SITE_INFO.email} or our offices
              in Hyderabad, India and Cape Town, South Africa.
            </p>
          </section>
        </article>
      </div>
    </div>
  )
}
