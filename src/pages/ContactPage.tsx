import { useEffect, useState } from 'react'
import { MainButton } from '../components/MainButton'
import { SocialIcons } from '../components/SocialIcons'
import { CalendarPicker } from '../components/CalendarPicker'
import { SITE_INFO } from '../data/pixelarcData'

interface ContactPageProps {
  onHeaderStateChange: (visible: boolean, isDark: boolean) => void
}

export function ContactPage({ onHeaderStateChange }: ContactPageProps) {
  const [form, setForm] = useState({
    topic: '',
    stage: '',
    timeline: '',
    location: '',
    name: '',
    company: '',
    email: '',
    companySite: '',
    message: '',
    botcheck: '',
  })
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    onHeaderStateChange(true, false)
  }, [onHeaderStateChange])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (form.botcheck) return

    const nextErrors: Record<string, boolean> = {}
    if (!form.topic) nextErrors.topic = true
    if (!form.name.trim()) nextErrors.name = true
    if (!form.email.trim()) nextErrors.email = true
    if (!form.message.trim()) nextErrors.message = true

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) {
      setSubmitted(true)
    }
  }

  const inputClass =
    'w-full min-h-[44px] bg-[#11110F]/[0.05] text-[#11110F] placeholder:text-[#11110F]/45 text-[16px] sm:text-[var(--text-body-size)] px-4 py-3 rounded-[4px] border border-transparent focus:border-[#11110F]/30 focus:outline-none transition-colors'

  return (
    <div className="bg-[#FFFFFF] text-[#11110F] pt-[24vw] sm:pt-[11vw] pb-[10vw]">
      {/* Top Hero Split */}
      <div className="layout-grid items-start gap-y-6 pb-[8vw] sm:pb-[5vw]">
        <div className="col-span-6 sm:col-span-4">
          <div className="text-small text-[#11110F]">Contact us</div>
          <p className="text-body text-[#11110F]/60 mt-3 max-w-[34ch] m-0">
            Tell us what you are building, fixing, or scaling. We reply within one business day from
            Hyderabad or Cape Town.
          </p>
        </div>
        <div className="col-span-6 sm:col-span-8">
          <h1 className="text-[11vw] sm:text-[5.8vw] leading-[0.98] tracking-[-0.04em] font-normal m-0">
            let&apos;s hear what you&apos;ve got.
          </h1>
        </div>
      </div>

      {/* Horizontal Divider */}
      <div className="layout-grid">
        <div className="col-span-6 sm:col-span-12 border-t border-[#11110F]/15" />
      </div>

      {/* Two-Column Sticky Split */}
      <div className="layout-grid pt-[8vw] sm:pt-[5vw] gap-y-12 items-start">
        {/* Left Sticky Column */}
        <div className="col-span-6 sm:col-span-4 sm:sticky sm:top-[7vw]">
          <div className="flex items-center gap-2 text-small mb-5">
            <span className="eyebrow-sq" />
            <span>connect</span>
          </div>
          <SocialIcons variant="light" className="mb-4" />
          <p className="extra-small-text text-[#11110F]/55 mb-6">
            {SITE_INFO.phone} · {SITE_INFO.email}
          </p>
          <div className="w-full max-w-[360px] aspect-[4/3] rounded-[4px] overflow-hidden bg-[#11110F] shadow-[0_20px_50px_rgba(17,17,15,0.14)]">
            <img
              src="/images/studio-setup.webp"
              alt="Pixel Arc Innovation"
              width={1152}
              height={864}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Right Form Column */}
        <div className="col-span-6 sm:col-span-8">
          <div className="flex items-center gap-2 text-small mb-8">
            <span className="eyebrow-sq" />
            <span>contact form</span>
          </div>

          {submitted ? (
            <div className="p-8 rounded-[6px] bg-[#FFD83D]/20 border border-[#FFD83D]">
              <h2 className="text-medium font-normal m-0">Enquiry received.</h2>
              <p className="text-body text-[#11110F]/75 mt-3 mb-6">
                Thank you, {form.name}. Our team will review your note and reach out to {form.email}{' '}
                shortly.
              </p>
              <MainButton
                label="Send another"
                onClick={() => {
                  setSubmitted(false)
                  setForm({
                    topic: '',
                    stage: '',
                    timeline: '',
                    location: '',
                    name: '',
                    company: '',
                    email: '',
                    companySite: '',
                    message: '',
                    botcheck: '',
                  })
                }}
              />
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-10">
              {/* Group 1: About the job */}
              <div className="space-y-5">
                <h2 className="text-medium font-normal m-0 pb-4 mb-2 border-b border-[#11110F]/10">
                  About the job
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                  <label className="sm:col-span-5 text-body pt-2.5">What is it about? *</label>
                  <div className="sm:col-span-7">
                    <select
                      value={form.topic}
                      onChange={(e) => {
                        setForm({ ...form, topic: e.target.value })
                        setErrors({ ...errors, topic: false })
                      }}
                      className={inputClass}
                    >
                      <option value="">Choose one</option>
                      <option value="Software or AI project">Software or AI project</option>
                      <option value="Our Services partnership">Our Services partnership</option>
                      <option value="Admissions or institutional growth">
                        Admissions or institutional growth
                      </option>
                      <option value="Brand, content or growth">Brand, content or growth</option>
                      <option value="Something else">Something else</option>
                    </select>
                    {errors.topic && (
                      <p className="extra-small-text text-red-500 mt-1.5 m-0">
                        this one is required
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                  <label className="sm:col-span-5 text-body pt-2.5">Where are you at?</label>
                  <div className="sm:col-span-7">
                    <select
                      value={form.stage}
                      onChange={(e) => setForm({ ...form, stage: e.target.value })}
                      className={inputClass}
                    >
                      <option value="">Select</option>
                      <option value="Starting from scratch">Starting from scratch</option>
                      <option value="Fixing an existing product">Fixing an existing product</option>
                      <option value="Scaling growth & revenue">Scaling growth &amp; revenue</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                  <label className="sm:col-span-5 text-body pt-2.5">Where does it happen?</label>
                  <div className="sm:col-span-7">
                    <input
                      type="text"
                      placeholder="Hyderabad / Cape Town / Global"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                  <label className="sm:col-span-5 text-body pt-2.5">When do you need it?</label>
                  <div className="sm:col-span-7">
                    <CalendarPicker
                      value={form.timeline}
                      onChange={(iso) => setForm({ ...form, timeline: iso })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                  <label className="sm:col-span-5 text-body pt-2.5">
                    What do you want to achieve? *
                  </label>
                  <div className="sm:col-span-7">
                    <textarea
                      rows={4}
                      placeholder="What do you want to achieve, and what is in the way?"
                      value={form.message}
                      onChange={(e) => {
                        setForm({ ...form, message: e.target.value })
                        setErrors({ ...errors, message: false })
                      }}
                      className={inputClass}
                    />
                    {errors.message && (
                      <p className="extra-small-text text-red-500 mt-1.5 m-0">
                        this one is required
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Group 2: About you */}
              <div className="space-y-5 pt-4">
                <h2 className="text-medium font-normal m-0 pb-4 mb-2 border-b border-[#11110F]/10">
                  About you
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                  <label className="sm:col-span-5 text-body pt-2.5">Your name *</label>
                  <div className="sm:col-span-7">
                    <input
                      type="text"
                      placeholder="Your name"
                      value={form.name}
                      onChange={(e) => {
                        setForm({ ...form, name: e.target.value })
                        setErrors({ ...errors, name: false })
                      }}
                      className={inputClass}
                    />
                    {errors.name && (
                      <p className="extra-small-text text-red-500 mt-1.5 m-0">
                        this one is required
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                  <label className="sm:col-span-5 text-body pt-2.5">Company (optional)</label>
                  <div className="sm:col-span-7">
                    <input
                      type="text"
                      placeholder="Company name"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                  <label className="sm:col-span-5 text-body pt-2.5">Email *</label>
                  <div className="sm:col-span-7">
                    <input
                      type="email"
                      placeholder="you@company.com"
                      value={form.email}
                      onChange={(e) => {
                        setForm({ ...form, email: e.target.value })
                        setErrors({ ...errors, email: false })
                      }}
                      className={inputClass}
                    />
                    {errors.email && (
                      <p className="extra-small-text text-red-500 mt-1.5 m-0">
                        this one is required
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                  <label className="sm:col-span-5 text-body pt-2.5">
                    Company website (optional)
                  </label>
                  <div className="sm:col-span-7">
                    <input
                      type="url"
                      placeholder="https://"
                      value={form.companySite}
                      onChange={(e) => setForm({ ...form, companySite: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              {/* Hidden Honeypot */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.botcheck}
                onChange={(e) => setForm({ ...form, botcheck: e.target.value })}
                className="hidden"
                aria-hidden="true"
              />

              <div className="pt-2">
                <MainButton label="Send enquiry" type="submit" />
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
