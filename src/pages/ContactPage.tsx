import { useEffect, useRef, useState } from 'react'
import { MainButton } from '../components/MainButton'
import { SocialIcons } from '../components/SocialIcons'
import { CalendarPicker } from '../components/CalendarPicker'
import { SITE_INFO } from '../data/pixelarcData'
import { getImageProps } from '../lib/imageMeta'

interface ContactPageProps {
  onHeaderStateChange: (visible: boolean, isDark: boolean) => void
}

const INITIAL_FORM = {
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
}

export function ContactPage({ onHeaderStateChange }: ContactPageProps) {
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submittedInfo, setSubmittedInfo] = useState<{ name: string; email: string } | null>(null)
  const startedAtRef = useRef<number>(0)

  useEffect(() => {
    onHeaderStateChange(true, false)
    startedAtRef.current = Date.now()
  }, [onHeaderStateChange])

  const clearError = (field: string) => {
    setErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setSubmitError(null)

    const nextErrors: Record<string, string> = {}
    if (!form.topic) nextErrors.topic = 'Please choose what your enquiry is about.'
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your name.'
    }
    const emailTrimmed = form.email.trim()
    if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailTrimmed)) {
      nextErrors.email = 'Please enter a valid email address.'
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      nextErrors.message = 'Please share at least 10 characters about what you want to achieve.'
    }
    if (form.companySite.trim()) {
      try {
        const parsed = new URL(form.companySite.trim())
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          nextErrors.companySite = 'URL must start with https:// or http://.'
        }
      } catch {
        nextErrors.companySite = 'Please enter a valid URL starting with https:// or http://.'
      }
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          email: emailTrimmed,
          startedAt: startedAtRef.current,
        }),
      })

      const contentType = res.headers.get('content-type') || ''
      const data = contentType.includes('application/json')
        ? ((await res.json()) as {
            ok?: boolean
            error?: string
            fieldErrors?: Record<string, string>
          })
        : null

      if (!res.ok || !data?.ok) {
        if (data?.fieldErrors && typeof data.fieldErrors === 'object') {
          setErrors(data.fieldErrors)
        }
        setSubmitError(
          data?.error ||
            'We could not deliver your enquiry right now. Please email or message us directly below.'
        )
        return
      }

      setSubmittedInfo({ name: form.name.trim(), email: emailTrimmed })
      setSubmitted(true)
    } catch {
      setSubmitError(
        'Network error while sending your enquiry. Please try again or reach us directly via email or WhatsApp below.'
      )
    } finally {
      setSubmitting(false)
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
              {...getImageProps('/images/studio-setup.webp', '(max-width: 639px) 92vw, 360px')}
              alt="Pixel Arc Innovation"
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

          {submitted && submittedInfo ? (
            <div role="status" className="p-8 rounded-[6px] bg-[#FFD83D]/20 border border-[#FFD83D]">
              <h2 className="text-medium font-normal m-0">Enquiry received.</h2>
              <p className="text-body text-[#11110F]/75 mt-3 mb-6">
                Thank you, {submittedInfo.name}. Our team has received your note and will reach out
                to {submittedInfo.email} shortly.
              </p>
              <MainButton
                label="Send another"
                onClick={() => {
                  setSubmitted(false)
                  setSubmittedInfo(null)
                  setSubmitError(null)
                  setErrors({})
                  setForm(INITIAL_FORM)
                  startedAtRef.current = Date.now()
                }}
              />
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-10">
              {submitError && (
                <div
                  role="alert"
                  className="p-5 rounded-[6px] bg-[#D81B38]/[0.08] border border-[#D81B38]/30 text-sm text-[#11110F] space-y-2"
                >
                  <p className="font-medium text-[#D81B38] m-0">{submitError}</p>
                  <p className="m-0 text-[#11110F]/75">
                    Reach us directly:{' '}
                    <a
                      href={`mailto:${SITE_INFO.email}`}
                      className="text-[#11110F] underline font-medium"
                    >
                      {SITE_INFO.email}
                    </a>{' '}
                    or{' '}
                    <a
                      href={SITE_INFO.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#11110F] underline font-medium"
                    >
                      WhatsApp ({SITE_INFO.phone})
                    </a>
                    .
                  </p>
                </div>
              )}

              {/* Group 1: About the job */}
              <div className="space-y-5">
                <h2 className="text-medium font-normal m-0 pb-4 mb-2 border-b border-[#11110F]/10">
                  About the job
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                  <label htmlFor="contact-topic" className="sm:col-span-5 text-body pt-2.5">
                    What is it about? *
                  </label>
                  <div className="sm:col-span-7">
                    <select
                      id="contact-topic"
                      value={form.topic}
                      aria-invalid={Boolean(errors.topic)}
                      aria-describedby={errors.topic ? 'contact-topic-err' : undefined}
                      onChange={(e) => {
                        setForm({ ...form, topic: e.target.value })
                        clearError('topic')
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
                      <p id="contact-topic-err" className="extra-small-text text-[#D81B38] mt-1.5 m-0">
                        {errors.topic}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                  <label htmlFor="contact-stage" className="sm:col-span-5 text-body pt-2.5">
                    Where are you at?
                  </label>
                  <div className="sm:col-span-7">
                    <select
                      id="contact-stage"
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
                  <label htmlFor="contact-location" className="sm:col-span-5 text-body pt-2.5">
                    Where does it happen?
                  </label>
                  <div className="sm:col-span-7">
                    <input
                      id="contact-location"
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
                  <label htmlFor="contact-message" className="sm:col-span-5 text-body pt-2.5">
                    What do you want to achieve? *
                  </label>
                  <div className="sm:col-span-7">
                    <textarea
                      id="contact-message"
                      rows={4}
                      placeholder="What do you want to achieve, and what is in the way?"
                      value={form.message}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-err' : undefined}
                      onChange={(e) => {
                        setForm({ ...form, message: e.target.value })
                        clearError('message')
                      }}
                      className={inputClass}
                    />
                    {errors.message && (
                      <p id="contact-message-err" className="extra-small-text text-[#D81B38] mt-1.5 m-0">
                        {errors.message}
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
                  <label htmlFor="contact-name" className="sm:col-span-5 text-body pt-2.5">
                    Your name *
                  </label>
                  <div className="sm:col-span-7">
                    <input
                      id="contact-name"
                      type="text"
                      autoComplete="name"
                      placeholder="Your name"
                      value={form.name}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-err' : undefined}
                      onChange={(e) => {
                        setForm({ ...form, name: e.target.value })
                        clearError('name')
                      }}
                      className={inputClass}
                    />
                    {errors.name && (
                      <p id="contact-name-err" className="extra-small-text text-[#D81B38] mt-1.5 m-0">
                        {errors.name}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                  <label htmlFor="contact-company" className="sm:col-span-5 text-body pt-2.5">
                    Company (optional)
                  </label>
                  <div className="sm:col-span-7">
                    <input
                      id="contact-company"
                      type="text"
                      autoComplete="organization"
                      placeholder="Company name"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                  <label htmlFor="contact-email" className="sm:col-span-5 text-body pt-2.5">
                    Email *
                  </label>
                  <div className="sm:col-span-7">
                    <input
                      id="contact-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@company.com"
                      value={form.email}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-err' : undefined}
                      onChange={(e) => {
                        setForm({ ...form, email: e.target.value })
                        clearError('email')
                      }}
                      className={inputClass}
                    />
                    {errors.email && (
                      <p id="contact-email-err" className="extra-small-text text-[#D81B38] mt-1.5 m-0">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                  <label htmlFor="contact-website" className="sm:col-span-5 text-body pt-2.5">
                    Company website (optional)
                  </label>
                  <div className="sm:col-span-7">
                    <input
                      id="contact-website"
                      type="url"
                      autoComplete="url"
                      placeholder="https://"
                      value={form.companySite}
                      aria-invalid={Boolean(errors.companySite)}
                      aria-describedby={errors.companySite ? 'contact-website-err' : undefined}
                      onChange={(e) => {
                        setForm({ ...form, companySite: e.target.value })
                        clearError('companySite')
                      }}
                      className={inputClass}
                    />
                    {errors.companySite && (
                      <p id="contact-website-err" className="extra-small-text text-[#D81B38] mt-1.5 m-0">
                        {errors.companySite}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Hidden Honeypot */}
              <input
                type="text"
                name="botcheck"
                tabIndex={-1}
                autoComplete="off"
                value={form.botcheck}
                onChange={(e) => setForm({ ...form, botcheck: e.target.value })}
                className="hidden"
                aria-hidden="true"
              />

              <div className="pt-2 flex flex-wrap items-center gap-5">
                <MainButton label={submitting ? 'Sending…' : 'Send enquiry'} type="submit" />
                {submitting && (
                  <span className="extra-small-text text-[#11110F]/60">Delivering enquiry…</span>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
