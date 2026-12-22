import { useEffect } from 'react'
import { SITE_INFO } from '../data/pixelarcData'

export function PrivacyPage({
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
                <a href="#collection" className="text-current no-underline hover:opacity-60">
                  1. Information we collect
                </a>
              </li>
              <li>
                <a href="#analytics" className="text-current no-underline hover:opacity-60">
                  2. Cookies &amp; analytics
                </a>
              </li>
              <li>
                <a href="#ecosystem" className="text-current no-underline hover:opacity-60">
                  3. Group company sharing
                </a>
              </li>
              <li>
                <a href="#rights" className="text-current no-underline hover:opacity-60">
                  4. DPDP Act 2023 rights
                </a>
              </li>
            </ul>
          </div>
        </aside>

        {/* Right Editorial Content */}
        <article className="col-span-6 sm:col-span-8 space-y-10">
          <h1 className="text-[12vw] sm:text-[7.2vw] leading-[0.95] tracking-[-0.04em] font-normal m-0">
            privacy policy.
          </h1>

          <section id="collection" className="space-y-3">
            <h2 className="text-medium font-normal m-0">1. Information we collect</h2>
            <p className="text-body text-[#11110F]/80 m-0">
              When you submit an enquiry through {SITE_INFO.fullBrand}, your name, email, company,
              and project details are routed directly to our inbox ({SITE_INFO.email}) to respond
              to your request and are not stored unnecessarily on the public web server.
            </p>
          </section>

          <section id="analytics" className="space-y-3">
            <h2 className="text-medium font-normal m-0">2. Cookies &amp; analytics</h2>
            <p className="text-body text-[#11110F]/80 m-0">
              We operate on a consent-first basis: zero analytics cookies are set until you accept.
              Where consented, Google Tag Manager and Analytics help us understand site performance
              and visitor journeys.
            </p>
          </section>

          <section id="ecosystem" className="space-y-3">
            <h2 className="text-medium font-normal m-0">3. Group company sharing</h2>
            <p className="text-body text-[#11110F]/80 m-0">
              Depending on the scope of your project, relevant enquiry details may be shared with
              our sister companies (GrayMatter Technologies, Forgent Global, and Pyramid
              Innovations) solely to staff and deliver your engagement.
            </p>
          </section>

          <section id="rights" className="space-y-3">
            <h2 className="text-medium font-normal m-0">4. DPDP Act 2023 rights</h2>
            <p className="text-body text-[#11110F]/80 m-0">
              Under India’s Digital Personal Data Protection Act (DPDP Act 2023), you have the
              right to access, correct, or request erasure of your personal data at any time by
              writing to {SITE_INFO.email}.
            </p>
          </section>
        </article>
      </div>
    </div>
  )
}
