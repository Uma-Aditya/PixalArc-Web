import { BLOG_POSTS } from '../data/pixelarcData'
import type {
  AdminAccount,
  BlogCategory,
  BlogSavePayload,
  ManagedBlog,
  UploadedImage,
} from './adminApi'

/**
 * SIDE-PROJECT / DEMO-ONLY FALLBACK STORE (localStorage).
 *
 * Used automatically ONLY when the real Node/SQLite backend (/api/*) is
 * unreachable (e.g. static hosting on Vercel without a hosted database).
 *
 * IMPORTANT: Client-side authentication is NOT secure for production.
 * Deploy server/index.js with ADMIN_EMAIL / ADMIN_PASSWORD environment
 * variables for real security and multi-user persistence.
 */

const STORAGE_KEYS = {
  admins: 'pixelarc_demo_admins_v1',
  session: 'pixelarc_demo_session_v1',
  categories: 'pixelarc_demo_categories_v1',
  blogs: 'pixelarc_demo_blogs_v1',
} as const

interface StoredAdmin extends AdminAccount {
  password: string
}

const DEFAULT_DEMO_EMAIL = 'admin@pixelarc.co.in'
const DEFAULT_DEMO_PASSWORD = 'PixelArc!2026'

const DEFAULT_CATEGORIES: { slug: string; name: string }[] = [
  { slug: 'environment', name: 'Environment' },
  { slug: 'technology', name: 'Technology' },
  { slug: 'education', name: 'Education' },
  { slug: 'healthcare', name: 'Healthcare' },
  { slug: 'lifestyle', name: 'Lifestyle' },
  { slug: 'general', name: 'General' },
]

function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 80) || 'item'
  )
}

function formatDateLabel(iso: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function estimateReadTime(text: string): string {
  const words = stripHtml(text).split(/\s+/).filter(Boolean).length
  return `${Math.max(1, Math.round(words / 200))} min read`
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    throw new Error(
      'Browser storage is full. Try removing or using smaller uploaded images in demo mode.'
    )
  }
}

function ensureAdmins(): StoredAdmin[] {
  const existing = readJson<StoredAdmin[] | null>(STORAGE_KEYS.admins, null)
  if (existing && Array.isArray(existing) && existing.length > 0) return existing
  const now = new Date().toISOString()
  const seeded: StoredAdmin[] = [
    {
      id: 'demo-admin-1',
      email: DEFAULT_DEMO_EMAIL,
      password: DEFAULT_DEMO_PASSWORD,
      createdAt: now,
      updatedAt: now,
    },
  ]
  writeJson(STORAGE_KEYS.admins, seeded)
  return seeded
}

function ensureCategories(): BlogCategory[] {
  const existing = readJson<BlogCategory[] | null>(STORAGE_KEYS.categories, null)
  if (existing && Array.isArray(existing)) return existing
  const now = new Date().toISOString()
  const seeded: BlogCategory[] = []
  const seen = new Set<string>()
  const push = (slug: string, name: string) => {
    const key = slug.toLowerCase()
    if (seen.has(key)) return
    seen.add(key)
    seeded.push({ id: `cat-${key}`, slug: key, name, createdAt: now, updatedAt: now })
  }
  DEFAULT_CATEGORIES.forEach((c) => push(c.slug, c.name))
  BLOG_POSTS.forEach((p) => push(p.categoryKey, p.categoryLabel))
  seeded.sort((a, b) => a.name.localeCompare(b.name))
  writeJson(STORAGE_KEYS.categories, seeded)
  return seeded
}

function ensureBlogs(): ManagedBlog[] {
  const existing = readJson<ManagedBlog[] | null>(STORAGE_KEYS.blogs, null)
  if (existing && Array.isArray(existing)) return existing
  const cats = ensureCategories()
  const seeded: ManagedBlog[] = BLOG_POSTS.map((p, idx) => {
    const iso = new Date(Date.UTC(2026, 11, 1 - idx, 9, 0, 0)).toISOString()
    const cat = cats.find((c) => c.slug === p.categoryKey)
    return {
      id: p.id,
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      introduction: '',
      conclusion: '',
      subheadings: [],
      contentHtml: p.body.map((para) => `<p>${para}</p>`).join('\n'),
      categoryKey: cat?.slug || p.categoryKey,
      categoryLabel: cat?.name || p.categoryLabel,
      categories: cat ? [cat] : [],
      readTime: p.readTime,
      status: 'published',
      publishedAt: iso,
      publishedDate: iso.slice(0, 10),
      date: p.date,
      createdAt: iso,
      updatedAt: iso,
      coverImage: p.image,
      image: p.image,
      images: [
        {
          url: p.image,
          filename: p.image.split('/').pop() || 'cover.webp',
          mimeType: 'image/webp',
          sizeBytes: 0,
        },
      ],
    }
  })
  writeJson(STORAGE_KEYS.blogs, seeded)
  return seeded
}

function getSessionAdminId(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.session)
  } catch {
    return null
  }
}

function toPublicAdmin(a: StoredAdmin, currentId: string | null): AdminAccount {
  return {
    id: a.id,
    email: a.email,
    createdAt: a.createdAt,
    updatedAt: a.updatedAt,
    isCurrent: a.id === currentId,
  }
}

function requireDemoAuth(): StoredAdmin {
  const id = getSessionAdminId()
  const admins = ensureAdmins()
  const found = admins.find((a) => a.id === id)
  if (!found) {
    const err = new Error('Authentication required. Please log in.') as Error & { status?: number }
    err.status = 401
    throw err
  }
  return found
}

function demoError(message: string, status = 400): never {
  const err = new Error(message) as Error & { status?: number }
  err.status = status
  throw err
}

function decorateCategoryCounts(cats: BlogCategory[], blogs: ManagedBlog[], publishedOnly: boolean) {
  return cats
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((cat) => ({
      ...cat,
      postCount: blogs.filter((b) => {
        if (publishedOnly && b.status !== 'published') return false
        return (b.categories || []).some((c) => c.id === cat.id || c.slug === cat.slug)
      }).length,
    }))
}

export const demoStore = {
  getSession(): { admin: AdminAccount } {
    const current = requireDemoAuth()
    return { admin: toPublicAdmin(current, current.id) }
  },

  login(email: string, password: string): { admin: AdminAccount } {
    const normalized = email.trim().toLowerCase()
    const admins = ensureAdmins()
    const found = admins.find(
      (a) => a.email.toLowerCase() === normalized && a.password === password
    )
    if (!found) demoError('Invalid email address or password.', 401)
    window.localStorage.setItem(STORAGE_KEYS.session, found.id)
    return { admin: toPublicAdmin(found, found.id) }
  },

  logout(): { ok: boolean } {
    window.localStorage.removeItem(STORAGE_KEYS.session)
    return { ok: true }
  },

  listAdmins(): { admins: AdminAccount[] } {
    const current = requireDemoAuth()
    return { admins: ensureAdmins().map((a) => toPublicAdmin(a, current.id)) }
  },

  createAdmin(email: string, password: string): { admin: AdminAccount } {
    const current = requireDemoAuth()
    const normalized = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized)) {
      demoError('Please enter a valid email address.')
    }
    if (!password || password.length < 8) {
      demoError('Password must be at least 8 characters long.')
    }
    const admins = ensureAdmins()
    if (admins.some((a) => a.email.toLowerCase() === normalized)) {
      demoError('An admin with that email address already exists.', 409)
    }
    const now = new Date().toISOString()
    const created: StoredAdmin = {
      id: uid('demo-admin'),
      email: normalized,
      password,
      createdAt: now,
      updatedAt: now,
    }
    writeJson(STORAGE_KEYS.admins, [...admins, created])
    return { admin: toPublicAdmin(created, current.id) }
  },

  updateAdmin(id: string, payload: { email?: string; password?: string }): { admin: AdminAccount } {
    const current = requireDemoAuth()
    const admins = ensureAdmins()
    const idx = admins.findIndex((a) => a.id === id)
    if (idx === -1) demoError('Admin not found.', 404)
    const next = { ...admins[idx] }
    if (payload.email !== undefined) {
      const normalized = payload.email.trim().toLowerCase()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized)) {
        demoError('Please enter a valid email address.')
      }
      if (admins.some((a, i) => i !== idx && a.email.toLowerCase() === normalized)) {
        demoError('That email address is already in use by another admin.', 409)
      }
      next.email = normalized
    }
    if (payload.password !== undefined && payload.password !== '') {
      if (payload.password.length < 8) demoError('Password must be at least 8 characters long.')
      next.password = payload.password
    }
    next.updatedAt = new Date().toISOString()
    admins[idx] = next
    writeJson(STORAGE_KEYS.admins, admins)
    return { admin: toPublicAdmin(next, current.id) }
  },

  deleteAdmin(id: string): { ok: boolean } {
    const current = requireDemoAuth()
    if (id === current.id) {
      demoError('You cannot delete the admin account you are currently logged in as.')
    }
    const admins = ensureAdmins()
    if (admins.length <= 1) demoError('At least one admin account must remain.')
    const next = admins.filter((a) => a.id !== id)
    if (next.length === admins.length) demoError('Admin not found.', 404)
    writeJson(STORAGE_KEYS.admins, next)
    return { ok: true }
  },

  listPublicCategories(): { categories: BlogCategory[] } {
    return { categories: decorateCategoryCounts(ensureCategories(), ensureBlogs(), true) }
  },

  listAdminCategories(): { categories: BlogCategory[] } {
    requireDemoAuth()
    return { categories: decorateCategoryCounts(ensureCategories(), ensureBlogs(), false) }
  },

  createCategory(name: string): { category: BlogCategory } {
    requireDemoAuth()
    const clean = name.trim().replace(/\s+/g, ' ')
    if (!clean) demoError('Category name is required.')
    const cats = ensureCategories()
    if (cats.some((c) => c.name.toLowerCase() === clean.toLowerCase())) {
      demoError(`Category "${clean}" already exists.`, 409)
    }
    const base = slugify(clean)
    let slug = base
    let n = 2
    while (cats.some((c) => c.slug === slug)) {
      slug = `${base}-${n++}`
    }
    const now = new Date().toISOString()
    const created: BlogCategory = {
      id: uid('cat'),
      slug,
      name: clean,
      postCount: 0,
      createdAt: now,
      updatedAt: now,
    }
    writeJson(STORAGE_KEYS.categories, [...cats, created])
    return { category: created }
  },

  renameCategory(id: string, name: string): { category: BlogCategory } {
    requireDemoAuth()
    const clean = name.trim().replace(/\s+/g, ' ')
    if (!clean) demoError('Category name is required.')
    const cats = ensureCategories()
    const idx = cats.findIndex((c) => c.id === id)
    if (idx === -1) demoError('Category not found.', 404)
    if (cats.some((c, i) => i !== idx && c.name.toLowerCase() === clean.toLowerCase())) {
      demoError(`Category "${clean}" already exists.`, 409)
    }
    const base = slugify(clean)
    let slug = base
    let n = 2
    while (cats.some((c, i) => i !== idx && c.slug === slug)) {
      slug = `${base}-${n++}`
    }
    const updated: BlogCategory = { ...cats[idx], name: clean, slug, updatedAt: new Date().toISOString() }
    cats[idx] = updated
    writeJson(STORAGE_KEYS.categories, cats)

    const blogs = ensureBlogs().map((b) => {
      const nextCats = (b.categories || []).map((c) => (c.id === id ? updated : c))
      const primary = nextCats[0]
      return {
        ...b,
        categories: nextCats,
        categoryKey: primary?.slug || b.categoryKey,
        categoryLabel: primary?.name || b.categoryLabel,
      }
    })
    writeJson(STORAGE_KEYS.blogs, blogs)
    return { category: updated }
  },

  deleteCategory(id: string): { ok: boolean } {
    requireDemoAuth()
    const cats = ensureCategories()
    const nextCats = cats.filter((c) => c.id !== id)
    if (nextCats.length === cats.length) demoError('Category not found.', 404)
    writeJson(STORAGE_KEYS.categories, nextCats)
    const blogs = ensureBlogs().map((b) => {
      const remaining = (b.categories || []).filter((c) => c.id !== id)
      return {
        ...b,
        categories: remaining,
        categoryKey: remaining[0]?.slug || 'general',
        categoryLabel: remaining[0]?.name || 'General',
      }
    })
    writeJson(STORAGE_KEYS.blogs, blogs)
    return { ok: true }
  },

  listPublicBlogs(categorySlug?: string): { blogs: ManagedBlog[] } {
    const slug = (categorySlug || '').trim().toLowerCase()
    const list = ensureBlogs()
      .filter((b) => b.status === 'published')
      .filter((b) =>
        !slug || slug === 'all'
          ? true
          : (b.categories || []).some((c) => c.slug.toLowerCase() === slug) ||
            b.categoryKey.toLowerCase() === slug
      )
      .sort((a, b) => (b.publishedAt || b.updatedAt).localeCompare(a.publishedAt || a.updatedAt))
    return { blogs: list }
  },

  listAdminBlogs(): { blogs: ManagedBlog[] } {
    requireDemoAuth()
    const list = ensureBlogs().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    return { blogs: list }
  },

  createBlog(payload: BlogSavePayload): { blog: ManagedBlog } {
    requireDemoAuth()
    const title = payload.title.trim()
    if (!title) demoError('Blog title is required.')
    const allCats = ensureCategories()
    const linkedCats = (payload.categoryIds || [])
      .map((id) => allCats.find((c) => c.id === id))
      .filter((c): c is BlogCategory => Boolean(c))
    const primary = linkedCats[0] || allCats.find((c) => c.slug === 'general') || allCats[0]
    const now = new Date().toISOString()
    const pubIso =
      payload.publishedDate && /^\d{4}-\d{2}-\d{2}$/.test(payload.publishedDate)
        ? `${payload.publishedDate}T09:00:00.000Z`
        : payload.status === 'published'
          ? now
          : null
    const cover = payload.coverImage || payload.images?.[0]?.url || '/images/hero-flatlay.webp'
    const intro = (payload.introduction || '').trim()
    const conclusion = (payload.conclusion || '').trim()
    const subheadings = (payload.subheadings || []).filter(
      (s) => s.heading.trim() || s.content.trim()
    )
    const combinedText = [
      intro,
      payload.contentHtml,
      ...subheadings.map((s) => `${s.heading} ${s.content}`),
      conclusion,
    ].join(' ')
    const blog: ManagedBlog = {
      id: uid('blog'),
      slug: `${slugify(title)}-${Date.now().toString(36).slice(-4)}`,
      title,
      excerpt: payload.excerpt?.trim() || intro.slice(0, 220) || stripHtml(payload.contentHtml).slice(0, 180),
      introduction: intro,
      conclusion,
      subheadings,
      contentHtml: payload.contentHtml,
      categoryKey: primary?.slug || 'general',
      categoryLabel: primary?.name || 'General',
      categories: linkedCats.length > 0 ? linkedCats : primary ? [primary] : [],
      readTime: estimateReadTime(combinedText),
      status: payload.status,
      publishedAt: pubIso,
      publishedDate: (pubIso || now).slice(0, 10),
      date: formatDateLabel(pubIso || now),
      createdAt: now,
      updatedAt: now,
      coverImage: payload.coverImage || '',
      image: cover,
      images: payload.images || [],
    }
    writeJson(STORAGE_KEYS.blogs, [blog, ...ensureBlogs()])
    return { blog }
  },

  updateBlog(id: string, payload: BlogSavePayload): { blog: ManagedBlog } {
    requireDemoAuth()
    const blogs = ensureBlogs()
    const idx = blogs.findIndex((b) => b.id === id)
    if (idx === -1) demoError('Blog post not found.', 404)
    const prev = blogs[idx]
    const allCats = ensureCategories()
    const linkedCats = Array.isArray(payload.categoryIds)
      ? payload.categoryIds
          .map((cid) => allCats.find((c) => c.id === cid))
          .filter((c): c is BlogCategory => Boolean(c))
      : prev.categories || []
    const primary = linkedCats[0] || allCats.find((c) => c.slug === 'general') || allCats[0]
    const now = new Date().toISOString()
    const pubIso =
      payload.publishedDate && /^\d{4}-\d{2}-\d{2}$/.test(payload.publishedDate)
        ? `${payload.publishedDate}T09:00:00.000Z`
        : prev.publishedAt || (payload.status === 'published' ? now : null)
    const coverImage = payload.coverImage ?? prev.coverImage
    const images = payload.images || prev.images || []
    const intro = (payload.introduction ?? prev.introduction).trim()
    const conclusion = (payload.conclusion ?? prev.conclusion).trim()
    const subheadings = (payload.subheadings ?? prev.subheadings).filter(
      (s) => s.heading.trim() || s.content.trim()
    )
    const combinedText = [
      intro,
      payload.contentHtml,
      ...subheadings.map((s) => `${s.heading} ${s.content}`),
      conclusion,
    ].join(' ')
    const updated: ManagedBlog = {
      ...prev,
      title: payload.title.trim(),
      excerpt: payload.excerpt?.trim() || intro.slice(0, 220) || stripHtml(payload.contentHtml).slice(0, 180),
      introduction: intro,
      conclusion,
      subheadings,
      contentHtml: payload.contentHtml,
      categoryKey: primary?.slug || prev.categoryKey,
      categoryLabel: primary?.name || prev.categoryLabel,
      categories: linkedCats,
      readTime: estimateReadTime(combinedText),
      status: payload.status,
      publishedAt: pubIso,
      publishedDate: (pubIso || now).slice(0, 10),
      date: formatDateLabel(pubIso || now),
      updatedAt: now,
      coverImage,
      image: coverImage || images[0]?.url || '/images/hero-flatlay.webp',
      images,
    }
    blogs[idx] = updated
    writeJson(STORAGE_KEYS.blogs, blogs)
    return { blog: updated }
  },

  deleteBlog(id: string): { ok: boolean } {
    requireDemoAuth()
    const blogs = ensureBlogs()
    const next = blogs.filter((b) => b.id !== id)
    if (next.length === blogs.length) demoError('Blog post not found.', 404)
    writeJson(STORAGE_KEYS.blogs, next)
    return { ok: true }
  },

  saveUploadedImage(file: File, dataUrl: string): UploadedImage {
    requireDemoAuth()
    return {
      id: uid('img'),
      url: dataUrl,
      filename: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
    }
  },
}
