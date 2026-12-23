/**
 * Shared contact enquiry handler used by both Vercel Serverless Function
 * (`api/contact.js`) and the local Node API server (`server/index.js`).
 *
 * Delivery is configured STRICTLY through environment variables:
 *   - Resend:  RESEND_API_KEY + CONTACT_TO_EMAIL (+ optional CONTACT_FROM_EMAIL)
 *   - Webhook: CONTACT_WEBHOOK_URL (+ optional CONTACT_WEBHOOK_SECRET)
 *   - Spam:    optional TURNSTILE_SECRET_KEY (Cloudflare Turnstile)
 *
 * If no delivery provider is configured, returns HTTP 503 so the client never
 * displays a false "Enquiry received" message.
 */

const ALLOWED_TOPICS = new Set([
  'Software or AI project',
  'Our Services partnership',
  'Admissions or institutional growth',
  'Brand, content or growth',
  'Something else',
])

const MIN_SUBMIT_DELAY_MS = 1200
const RATE_WINDOW_MS = 15 * 60 * 1000
const MAX_SUBMISSIONS_PER_WINDOW = 8
const ipBuckets = new Map()

function pruneBuckets(now) {
  if (ipBuckets.size < 500) return
  for (const [key, entry] of ipBuckets.entries()) {
    if (entry.resetAt <= now) ipBuckets.delete(key)
  }
}

function checkRateLimit(ip) {
  const now = Date.now()
  pruneBuckets(now)
  const key = ip || 'unknown'
  const entry = ipBuckets.get(key)
  if (!entry || entry.resetAt <= now) {
    return { allowed: true, retryAfterSec: 0 }
  }
  if (entry.count >= MAX_SUBMISSIONS_PER_WINDOW) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    }
  }
  return { allowed: true, retryAfterSec: 0 }
}

function recordSubmission(ip) {
  const now = Date.now()
  const key = ip || 'unknown'
  const entry = ipBuckets.get(key)
  if (!entry || entry.resetAt <= now) {
    ipBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS })
  } else {
    entry.count += 1
  }
}

function cleanStr(value, maxLen) {
  if (typeof value !== 'string') return ''
  return value.replace(/\r\n/g, '\n').trim().slice(0, maxLen)
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254
}

function isValidOptionalUrl(raw) {
  if (!raw) return true
  try {
    const u = new URL(raw)
    return u.protocol === 'https:' || u.protocol === 'http:'
  } catch {
    return false
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function validateContactPayload(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, status: 400, error: 'Invalid request payload.' }
  }

  // Honeypot check — silently reject bot submissions without delivering mail
  if (typeof body.botcheck === 'string' && body.botcheck.trim().length > 0) {
    return { ok: false, status: 400, error: 'Submission could not be verified.' }
  }

  // Timing check — reject instant scripted posts
  const startedAt = Number(body.startedAt)
  if (Number.isFinite(startedAt) && startedAt > 0) {
    const elapsed = Date.now() - startedAt
    if (elapsed >= 0 && elapsed < MIN_SUBMIT_DELAY_MS) {
      return {
        ok: false,
        status: 429,
        error: 'Please take a moment to review your message before submitting.',
      }
    }
  }

  const topic = cleanStr(body.topic, 120)
  const stage = cleanStr(body.stage, 120)
  const location = cleanStr(body.location, 160)
  const timeline = cleanStr(body.timeline, 40)
  const name = cleanStr(body.name, 120)
  const company = cleanStr(body.company, 160)
  const email = cleanStr(body.email, 254).toLowerCase()
  const companySite = cleanStr(body.companySite, 300)
  const message = cleanStr(body.message, 4000)
  const turnstileToken = cleanStr(body.turnstileToken, 2048)

  const fieldErrors = {}
  if (!topic || !ALLOWED_TOPICS.has(topic)) {
    fieldErrors.topic = 'Please choose what your enquiry is about.'
  }
  if (!name || name.length < 2) {
    fieldErrors.name = 'Please enter your name.'
  }
  if (!email || !isValidEmail(email)) {
    fieldErrors.email = 'Please enter a valid email address.'
  }
  if (!message || message.length < 10) {
    fieldErrors.message = 'Please share a brief description (at least 10 characters).'
  }
  if (companySite && !isValidOptionalUrl(companySite)) {
    fieldErrors.companySite = 'Please enter a valid URL starting with https:// or http://.'
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      status: 400,
      error: 'Please correct the highlighted fields and try again.',
      fieldErrors,
    }
  }

  return {
    ok: true,
    data: {
      topic,
      stage,
      location,
      timeline,
      name,
      company,
      email,
      companySite,
      message,
      turnstileToken,
    },
  }
}

async function verifyTurnstile(token, remoteIp) {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return { ok: true }
  if (!token) {
    return { ok: false, error: 'Please complete the verification check and try again.' }
  }
  const form = new URLSearchParams()
  form.set('secret', secret)
  form.set('response', token)
  if (remoteIp && remoteIp !== 'unknown') {
    form.set('remoteip', remoteIp)
  }
  const resp = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
  })
  if (!resp.ok) {
    return { ok: false, error: 'Verification service unavailable. Please try again.' }
  }
  const result = await resp.json()
  if (!result.success) {
    return { ok: false, error: 'Verification failed. Please refresh and try again.' }
  }
  return { ok: true }
}

async function deliverViaResend(data) {
  const apiKey = process.env.RESEND_API_KEY
  const toEmail = process.env.CONTACT_TO_EMAIL
  if (!apiKey || !toEmail) return null

  const fromEmail = process.env.CONTACT_FROM_EMAIL || 'Pixel Arc Website <onboarding@resend.dev>'
  const subject = `[Pixel Arc Enquiry] ${data.topic} — ${data.name}`
  const rows = [
    ['Topic', data.topic],
    ['Stage', data.stage || '—'],
    ['Location', data.location || '—'],
    ['Timeline', data.timeline || '—'],
    ['Name', data.name],
    ['Company', data.company || '—'],
    ['Email', data.email],
    ['Website', data.companySite || '—'],
  ]
  const textBody = [
    ...rows.map(([k, v]) => `${k}: ${v}`),
    '',
    'Message:',
    data.message,
  ].join('\n')
  const htmlBody = `
    <h2>New Website Enquiry</h2>
    <table cellpadding="6" cellspacing="0" border="0" style="border-collapse:collapse;font-family:sans-serif;font-size:14px;">
      ${rows
        .map(
          ([k, v]) =>
            `<tr><td style="font-weight:600;padding-right:16px;">${escapeHtml(k)}</td><td>${escapeHtml(v)}</td></tr>`
        )
        .join('')}
    </table>
    <h3 style="font-family:sans-serif;">Message</h3>
    <p style="font-family:sans-serif;white-space:pre-wrap;">${escapeHtml(data.message)}</p>
  `

  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: data.email,
      subject,
      text: textBody,
      html: htmlBody,
    }),
  })

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '')
    console.error('[contact-resend-error]', resp.status, errText.slice(0, 300))
    throw new Error('Email delivery failed.')
  }
  return { provider: 'resend' }
}

async function deliverViaWebhook(data, meta) {
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL
  if (!webhookUrl) return null

  const headers = { 'Content-Type': 'application/json' }
  if (process.env.CONTACT_WEBHOOK_SECRET) {
    headers['X-Webhook-Secret'] = process.env.CONTACT_WEBHOOK_SECRET
  }

  const resp = await fetch(webhookUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      source: 'pixelarc-web',
      receivedAt: new Date().toISOString(),
      ...data,
      turnstileToken: undefined,
      meta,
    }),
  })

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '')
    console.error('[contact-webhook-error]', resp.status, errText.slice(0, 300))
    throw new Error('Webhook delivery failed.')
  }
  return { provider: 'webhook' }
}

/**
 * Processes a validated contact submission.
 * Returns `{ status, body, headers? }`.
 */
export async function handleContactSubmission(rawBody, { clientIp = 'unknown', origin = '' } = {}) {
  const rate = checkRateLimit(clientIp)
  if (!rate.allowed) {
    return {
      status: 429,
      headers: { 'Retry-After': String(rate.retryAfterSec) },
      body: {
        error: `Too many enquiries from this connection. Please try again in ${Math.ceil(rate.retryAfterSec / 60)} minute(s) or contact us directly by email or WhatsApp.`,
      },
    }
  }

  const validation = validateContactPayload(rawBody)
  if (!validation.ok) {
    return {
      status: validation.status,
      body: {
        error: validation.error,
        ...(validation.fieldErrors ? { fieldErrors: validation.fieldErrors } : {}),
      },
    }
  }

  const turnstileCheck = await verifyTurnstile(validation.data.turnstileToken, clientIp)
  if (!turnstileCheck.ok) {
    return {
      status: 400,
      body: { error: turnstileCheck.error },
    }
  }

  const hasResend = Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL)
  const hasWebhook = Boolean(process.env.CONTACT_WEBHOOK_URL)

  if (!hasResend && !hasWebhook) {
    return {
      status: 503,
      body: {
        error:
          'Online enquiry delivery is not configured yet. Please email or message us directly on WhatsApp so we do not miss your note.',
      },
    }
  }

  try {
    const delivery =
      (await deliverViaResend(validation.data)) ||
      (await deliverViaWebhook(validation.data, { origin }))

    if (!delivery) {
      return {
        status: 503,
        body: {
          error: 'Enquiry delivery service is unavailable. Please reach us directly by email or WhatsApp.',
        },
      }
    }

    recordSubmission(clientIp)
    return {
      status: 200,
      body: { ok: true, message: 'Enquiry received.' },
    }
  } catch (err) {
    console.error('[contact-delivery-failed]', err)
    return {
      status: 502,
      body: {
        error:
          'We could not deliver your enquiry right now. Please try again or reach us directly via email or WhatsApp.',
      },
    }
  }
}
