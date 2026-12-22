export const CATEGORY_LABELS = {
  engineering: 'Engineering & Growth',
  seo: 'Discovery & SEO',
  sales: 'Sales Acceleration',
  brand: 'Brand & Craft',
  ai: 'AI & Automation',
}

export const ALLOWED_IMAGE_MIMES = new Map([
  ['image/jpeg', { ext: '.jpg', check: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff }],
  [
    'image/png',
    {
      ext: '.png',
      check: (b) =>
        b.length >= 8 &&
        b[0] === 0x89 &&
        b[1] === 0x50 &&
        b[2] === 0x4e &&
        b[3] === 0x47 &&
        b[4] === 0x0d &&
        b[5] === 0x0a &&
        b[6] === 0x1a &&
        b[7] === 0x0a,
    },
  ],
  [
    'image/gif',
    {
      ext: '.gif',
      check: (b) =>
        b.length >= 6 &&
        b[0] === 0x47 &&
        b[1] === 0x49 &&
        b[2] === 0x46 &&
        b[3] === 0x38 &&
        (b[4] === 0x37 || b[4] === 0x39) &&
        b[5] === 0x61,
    },
  ],
  [
    'image/webp',
    {
      ext: '.webp',
      check: (b) =>
        b.length >= 12 &&
        b.subarray(0, 4).toString('ascii') === 'RIFF' &&
        b.subarray(8, 12).toString('ascii') === 'WEBP',
    },
  ],
])

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB
export const MAX_IMAGES_PER_BLOG = 10

export function validateEmail(email) {
  if (typeof email !== 'string') return { ok: false, error: 'Email is required.' }
  const normalized = email.trim().toLowerCase()
  if (normalized.length < 5 || normalized.length > 254) {
    return { ok: false, error: 'Please enter a valid email address.' }
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
  if (!emailRegex.test(normalized)) {
    return { ok: false, error: 'Please enter a valid email address.' }
  }
  return { ok: true, value: normalized }
}

export function validatePassword(password) {
  if (typeof password !== 'string') return { ok: false, error: 'Password is required.' }
  if (password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters long.' }
  }
  if (password.length > 128) {
    return { ok: false, error: 'Password must be 128 characters or fewer.' }
  }
  return { ok: true, value: password }
}

export function sanitizeBlogHtml(html) {
  if (typeof html !== 'string') return ''
  let clean = html
  // Remove dangerous tags completely along with their content
  clean = clean.replace(/<\s*(script|style|iframe|object|embed|form|input|button|textarea|select|meta|link|base)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
  clean = clean.replace(/<\s*(script|style|iframe|object|embed|form|input|button|textarea|select|meta|link|base)[^>]*\/?\s*>/gi, '')
  // Strip inline event handlers (on*="...", on*='...', on*=...)
  clean = clean.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  // Strip javascript:, vbscript:, and data: URLs in href/src
  clean = clean.replace(/\b(href|src)\s*=\s*(?:"\s*(?:javascript|vbscript|data):[^"]*"|'\s*(?:javascript|vbscript|data):[^']*'|(?:\s*(?:javascript|vbscript|data):[^\s>]+))/gi, '')
  return clean.trim()
}

export function stripHtml(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

export function estimateReadTime(html) {
  const words = stripHtml(html).split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.round(words / 200))
  return `${minutes} min read`
}

export function validateCategoryName(name) {
  if (typeof name !== 'string') return { ok: false, error: 'Category name is required.' }
  const normalized = name.trim().replace(/\s+/g, ' ')
  if (normalized.length < 1) return { ok: false, error: 'Category name is required.' }
  if (normalized.length > 60) {
    return { ok: false, error: 'Category name must be 60 characters or fewer.' }
  }
  return { ok: true, value: normalized }
}

export function slugify(input) {
  return String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80) || 'blog-post'
}

export function isValidImageUrl(url) {
  if (typeof url !== 'string') return false
  const trimmed = url.trim()
  return (
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('/images/')
  ) && !trimmed.includes('..')
}

export function normalizeSubheadings(raw) {
  if (!Array.isArray(raw)) return []
  const cleaned = []
  for (const item of raw.slice(0, 30)) {
    if (!item || typeof item !== 'object') continue
    const heading = typeof item.heading === 'string' ? item.heading.trim().slice(0, 200) : ''
    const content = typeof item.content === 'string' ? item.content.trim().slice(0, 10000) : ''
    if (!heading && !content) continue
    cleaned.push({
      id: typeof item.id === 'string' && item.id.trim() ? item.id.trim().slice(0, 80) : `sec-${cleaned.length + 1}`,
      heading,
      content,
    })
  }
  return cleaned
}
