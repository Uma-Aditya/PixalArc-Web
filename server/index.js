import crypto from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { handleContactSubmission } from './contactHandler.js'
import {
  buildClearSessionCookie,
  buildSessionCookie,
  checkLoginRateLimit,
  clearLoginFailures,
  createSession,
  deleteSessionByToken,
  getAuthenticatedAdmin,
  purgeExpiredSessions,
  recordLoginFailure,
} from './auth.js'
import { db, hashPassword, initSchema, seedDatabase, UPLOADS_DIR, verifyPassword } from './db.js'
import {
  ALLOWED_IMAGE_MIMES,
  CATEGORY_LABELS,
  estimateReadTime,
  isValidImageUrl,
  MAX_IMAGE_BYTES,
  MAX_IMAGES_PER_BLOG,
  normalizeSubheadings,
  sanitizeBlogHtml,
  slugify,
  stripHtml,
  validateCategoryName,
  validateEmail,
  validatePassword,
} from './validation.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT || 3001)
const HOST = process.env.HOST || '127.0.0.1'
const MAX_JSON_BODY = 16 * 1024 * 1024 // 16 MB for image upload payloads

initSchema()
seedDatabase()
purgeExpiredSessions()
setInterval(purgeExpiredSessions, 60 * 60 * 1000).unref?.()

function setSecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
}

function sendJson(res, status, data, extraHeaders = {}) {
  setSecurityHeaders(res)
  const payload = JSON.stringify(data)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  })
  res.end(payload)
}

function readJsonBody(req, maxBytes = MAX_JSON_BODY) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    req.on('data', (chunk) => {
      total += chunk.length
      if (total > maxBytes) {
        req.destroy()
        reject(Object.assign(new Error('Request payload too large.'), { statusCode: 413 }))
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({})
        return
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        reject(Object.assign(new Error('Invalid JSON payload.'), { statusCode: 400 }))
      }
    })
    req.on('error', reject)
  })
}

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for']
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim()
  }
  return req.socket?.remoteAddress || 'unknown'
}

function isSameOrigin(req) {
  const origin = req.headers.origin
  if (!origin) return true
  try {
    const originHost = new URL(origin).host
    const host = req.headers.host
    if (!host) return true
    if (originHost === host) return true
    // Allow Vite dev server proxies on localhost/127.0.0.1
    const isLocal = (h) => /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(h)
    return isLocal(originHost) && isLocal(host)
  } catch {
    return false
  }
}

function requireAuth(req, res) {
  const admin = getAuthenticatedAdmin(req)
  if (!admin) {
    sendJson(res, 401, { error: 'Authentication required. Please log in.' })
    return null
  }
  return admin
}

function formatDateLabel(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatDateInput(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toISOString().slice(0, 10)
}

function parsePublishedDate(rawDate, fallbackIso = null) {
  if (typeof rawDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawDate.trim())) {
    const parsed = new Date(`${rawDate.trim()}T09:00:00.000Z`)
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString()
  }
  if (typeof rawDate === 'string' && rawDate.trim()) {
    const parsed = new Date(rawDate.trim())
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString()
  }
  return fallbackIso
}

function parseSubheadingsJson(raw) {
  if (!raw || typeof raw !== 'string') return []
  try {
    return normalizeSubheadings(JSON.parse(raw))
  } catch {
    return []
  }
}

function mapBlogRow(row, images = [], categories = []) {
  const orderedImages = images
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => ({
      id: img.id,
      url: img.url,
      filename: img.filename,
      mimeType: img.mime_type,
      sizeBytes: Number(img.size_bytes),
    }))
  const explicitCover =
    typeof row.cover_image === 'string' && row.cover_image.trim() ? row.cover_image.trim() : ''
  const coverImage = explicitCover || orderedImages[0]?.url || '/images/hero-flatlay.webp'
  const mappedCategories = categories.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
  }))
  const primaryCat = mappedCategories[0]
  const effectivePublishedIso = row.published_at || row.updated_at || row.created_at
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    introduction: row.introduction || '',
    conclusion: row.conclusion || '',
    subheadings: parseSubheadingsJson(row.subheadings_json),
    contentHtml: row.content_html,
    categoryKey: primaryCat?.slug || row.category_key,
    categoryLabel: primaryCat?.name || row.category_label,
    categories: mappedCategories,
    readTime: row.read_time,
    status: row.status,
    publishedAt: row.published_at,
    publishedDate: formatDateInput(row.published_at || row.created_at),
    date: formatDateLabel(effectivePublishedIso),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    coverImage: explicitCover,
    image: coverImage,
    images: orderedImages,
  }
}

function getCategoriesForBlogIds(blogIds) {
  const map = new Map()
  if (blogIds.length === 0) return map
  const placeholders = blogIds.map(() => '?').join(', ')
  const rows = db
    .prepare(
      `SELECT bc.blog_id, c.id, c.slug, c.name
       FROM blog_categories bc
       JOIN categories c ON c.id = bc.category_id
       WHERE bc.blog_id IN (${placeholders})
       ORDER BY c.name COLLATE NOCASE ASC`
    )
    .all(...blogIds)
  for (const row of rows) {
    if (!map.has(row.blog_id)) map.set(row.blog_id, [])
    map.get(row.blog_id).push({ id: row.id, slug: row.slug, name: row.name })
  }
  return map
}

function ensureUniqueCategorySlug(name, excludeId = null) {
  const base = slugify(name)
  let candidate = base
  let suffix = 2
  while (true) {
    const existing = excludeId
      ? db.prepare('SELECT id FROM categories WHERE slug = ? AND id != ?').get(candidate, excludeId)
      : db.prepare('SELECT id FROM categories WHERE slug = ?').get(candidate)
    if (!existing) return candidate
    candidate = `${base}-${suffix}`
    suffix += 1
  }
}

function syncBlogCategories(blogId, categoryIds, fallbackKey, fallbackLabel) {
  const uniqueIds = Array.isArray(categoryIds)
    ? [...new Set(categoryIds.filter((v) => typeof v === 'string' && v.trim()))]
    : []

  let resolved = []
  if (uniqueIds.length > 0) {
    const placeholders = uniqueIds.map(() => '?').join(', ')
    resolved = db
      .prepare(`SELECT id, slug, name FROM categories WHERE id IN (${placeholders})`)
      .all(...uniqueIds)
  }

  if (resolved.length === 0 && fallbackKey) {
    const key = String(fallbackKey).trim().toLowerCase()
    const match = db.prepare('SELECT id, slug, name FROM categories WHERE slug = ?').get(key)
    if (match) {
      resolved = [match]
    } else if (fallbackLabel) {
      const catId = crypto.randomUUID()
      const now = new Date().toISOString()
      const slug = ensureUniqueCategorySlug(fallbackLabel)
      db.prepare(
        'INSERT INTO categories (id, slug, name, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
      ).run(catId, slug, fallbackLabel, now, now)
      resolved = [{ id: catId, slug, name: fallbackLabel }]
    }
  }

  if (resolved.length === 0) {
    const general = db.prepare("SELECT id, slug, name FROM categories WHERE slug = 'general'").get()
    if (general) resolved = [general]
  }

  db.prepare('DELETE FROM blog_categories WHERE blog_id = ?').run(blogId)
  const insertLink = db.prepare(
    'INSERT OR IGNORE INTO blog_categories (blog_id, category_id) VALUES (?, ?)'
  )
  for (const cat of resolved) {
    insertLink.run(blogId, cat.id)
  }
  return resolved
}

function getCombinedReadTime(introduction, contentHtml, subheadings, conclusion) {
  const parts = [
    introduction || '',
    contentHtml || '',
    ...(Array.isArray(subheadings)
      ? subheadings.map((s) => `${s.heading || ''} ${s.content || ''}`)
      : []),
    conclusion || '',
  ]
  return estimateReadTime(parts.join(' '))
}

function getImagesForBlogIds(blogIds) {
  const map = new Map()
  if (blogIds.length === 0) return map
  const placeholders = blogIds.map(() => '?').join(', ')
  const rows = db
    .prepare(`SELECT * FROM blog_images WHERE blog_id IN (${placeholders}) ORDER BY sort_order ASC`)
    .all(...blogIds)
  for (const row of rows) {
    if (!map.has(row.blog_id)) map.set(row.blog_id, [])
    map.get(row.blog_id).push(row)
  }
  return map
}

function ensureUniqueSlug(baseTitle, excludeBlogId = null) {
  const base = slugify(baseTitle)
  let candidate = base
  let suffix = 2
  while (true) {
    const existing = excludeBlogId
      ? db.prepare('SELECT id FROM blogs WHERE slug = ? AND id != ?').get(candidate, excludeBlogId)
      : db.prepare('SELECT id FROM blogs WHERE slug = ?').get(candidate)
    if (!existing) return candidate
    candidate = `${base}-${suffix}`
    suffix += 1
  }
}

function serveUploadedFile(res, urlPath) {
  const rawName = urlPath.slice('/uploads/'.length)
  const safeName = path.basename(rawName)
  if (!safeName || safeName !== rawName || !/^[a-f0-9-]+\.(jpg|png|gif|webp)$/i.test(safeName)) {
    sendJson(res, 404, { error: 'Not found.' })
    return
  }
  const filePath = path.join(UPLOADS_DIR, safeName)
  if (!filePath.startsWith(UPLOADS_DIR) || !fs.existsSync(filePath)) {
    sendJson(res, 404, { error: 'Not found.' })
    return
  }
  const ext = path.extname(safeName).toLowerCase()
  const mime =
    ext === '.jpg'
      ? 'image/jpeg'
      : ext === '.png'
        ? 'image/png'
        : ext === '.gif'
          ? 'image/gif'
          : 'image/webp'
  setSecurityHeaders(res)
  res.writeHead(200, {
    'Content-Type': mime,
    'Cache-Control': 'public, max-age=31536000, immutable',
  })
  fs.createReadStream(filePath).pipe(res)
}

function removeUploadedFileIfUnused(url) {
  if (!url || !url.startsWith('/uploads/')) return
  const usage = db.prepare('SELECT COUNT(*) AS count FROM blog_images WHERE url = ?').get(url)
  if (Number(usage.count) > 0) return
  const coverUsage = db.prepare('SELECT COUNT(*) AS count FROM blogs WHERE cover_image = ?').get(url)
  if (Number(coverUsage.count) > 0) return
  const htmlUsage = db
    .prepare('SELECT COUNT(*) AS count FROM blogs WHERE content_html LIKE ?')
    .get(`%${url}%`)
  if (Number(htmlUsage.count) > 0) return
  const safeName = path.basename(url)
  const filePath = path.join(UPLOADS_DIR, safeName)
  if (filePath.startsWith(UPLOADS_DIR) && fs.existsSync(filePath)) {
    fs.unlink(filePath, () => {})
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
    const pathname = reqUrl.pathname
    const method = (req.method || 'GET').toUpperCase()

    if (pathname.startsWith('/uploads/') && (method === 'GET' || method === 'HEAD')) {
      serveUploadedFile(res, pathname)
      return
    }

    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && pathname.startsWith('/api/')) {
      if (!isSameOrigin(req)) {
        sendJson(res, 403, { error: 'Cross-origin request denied.' })
        return
      }
    }

    // ---- Health ----
    if (pathname === '/api/health' && method === 'GET') {
      sendJson(res, 200, { ok: true })
      return
    }

    // ---- Public Contact Form ----
    if (pathname === '/api/contact' && method === 'POST') {
      const body = await readJsonBody(req, 64 * 1024)
      const result = await handleContactSubmission(body, {
        clientIp: getClientIp(req),
        origin: String(req.headers.origin || ''),
      })
      sendJson(res, result.status, result.body, result.headers || {})
      return
    }

    // ---- Auth: Login ----
    if (pathname === '/api/auth/login' && method === 'POST') {
      const ip = getClientIp(req)
      const rate = checkLoginRateLimit(ip)
      if (!rate.allowed) {
        sendJson(
          res,
          429,
          { error: `Too many failed attempts. Try again in ${Math.ceil(rate.retryAfterSec / 60)} minute(s).` },
          { 'Retry-After': String(rate.retryAfterSec) }
        )
        return
      }

      const body = await readJsonBody(req)
      const emailCheck = validateEmail(body.email)
      if (!emailCheck.ok || typeof body.password !== 'string' || body.password.length === 0) {
        recordLoginFailure(ip)
        sendJson(res, 400, { error: 'Please enter a valid email address and password.' })
        return
      }

      const admin = db
        .prepare('SELECT id, email, password_hash, created_at, updated_at FROM admins WHERE email = ?')
        .get(emailCheck.value)

      if (!admin || !verifyPassword(body.password, admin.password_hash)) {
        recordLoginFailure(ip)
        sendJson(res, 401, { error: 'Invalid email address or password.' })
        return
      }

      clearLoginFailures(ip)
      const { token } = createSession(admin.id)
      sendJson(
        res,
        200,
        {
          admin: {
            id: admin.id,
            email: admin.email,
            createdAt: admin.created_at,
            updatedAt: admin.updated_at,
          },
        },
        { 'Set-Cookie': buildSessionCookie(token) }
      )
      return
    }

    // ---- Auth: Logout ----
    if (pathname === '/api/auth/logout' && method === 'POST') {
      const admin = getAuthenticatedAdmin(req)
      if (admin) {
        deleteSessionByToken(admin.token)
      }
      sendJson(res, 200, { ok: true }, { 'Set-Cookie': buildClearSessionCookie() })
      return
    }

    // ---- Auth: Current Admin ----
    if (pathname === '/api/auth/me' && method === 'GET') {
      const admin = getAuthenticatedAdmin(req)
      if (!admin) {
        sendJson(res, 401, { error: 'Not authenticated.' })
        return
      }
      sendJson(res, 200, {
        admin: {
          id: admin.id,
          email: admin.email,
          createdAt: admin.createdAt,
          updatedAt: admin.updatedAt,
        },
      })
      return
    }

    // ---- Public Categories ----
    if (pathname === '/api/categories' && method === 'GET') {
      const rows = db
        .prepare(
          `SELECT c.id, c.slug, c.name, c.created_at, c.updated_at,
                  COUNT(CASE WHEN b.status = 'published' THEN 1 END) AS post_count
           FROM categories c
           LEFT JOIN blog_categories bc ON bc.category_id = c.id
           LEFT JOIN blogs b ON b.id = bc.blog_id
           GROUP BY c.id
           ORDER BY c.name COLLATE NOCASE ASC`
        )
        .all()
      sendJson(res, 200, {
        categories: rows.map((r) => ({
          id: r.id,
          slug: r.slug,
          name: r.name,
          postCount: Number(r.post_count || 0),
          createdAt: r.created_at,
          updatedAt: r.updated_at,
        })),
      })
      return
    }

    // ---- Public Blogs ----
    if (pathname === '/api/blogs' && method === 'GET') {
      const categorySlug = (reqUrl.searchParams.get('category') || '').trim().toLowerCase()
      const rows =
        categorySlug && categorySlug !== 'all'
          ? db
              .prepare(
                `SELECT DISTINCT b.*
                 FROM blogs b
                 JOIN blog_categories bc ON bc.blog_id = b.id
                 JOIN categories c ON c.id = bc.category_id
                 WHERE b.status = 'published' AND LOWER(c.slug) = ?
                 ORDER BY COALESCE(b.published_at, b.updated_at) DESC`
              )
              .all(categorySlug)
          : db
              .prepare(
                `SELECT * FROM blogs
                 WHERE status = 'published'
                 ORDER BY COALESCE(published_at, updated_at) DESC`
              )
              .all()
      const ids = rows.map((r) => r.id)
      const imagesByBlog = getImagesForBlogIds(ids)
      const catsByBlog = getCategoriesForBlogIds(ids)
      sendJson(res, 200, {
        blogs: rows.map((row) =>
          mapBlogRow(row, imagesByBlog.get(row.id) || [], catsByBlog.get(row.id) || [])
        ),
      })
      return
    }

    // ---- Admin Categories CRUD (Protected) ----
    if (pathname === '/api/admin/categories' && method === 'GET') {
      const currentAdmin = requireAuth(req, res)
      if (!currentAdmin) return
      const rows = db
        .prepare(
          `SELECT c.id, c.slug, c.name, c.created_at, c.updated_at,
                  COUNT(bc.blog_id) AS post_count
           FROM categories c
           LEFT JOIN blog_categories bc ON bc.category_id = c.id
           GROUP BY c.id
           ORDER BY c.name COLLATE NOCASE ASC`
        )
        .all()
      sendJson(res, 200, {
        categories: rows.map((r) => ({
          id: r.id,
          slug: r.slug,
          name: r.name,
          postCount: Number(r.post_count || 0),
          createdAt: r.created_at,
          updatedAt: r.updated_at,
        })),
      })
      return
    }

    if (pathname === '/api/admin/categories' && method === 'POST') {
      const currentAdmin = requireAuth(req, res)
      if (!currentAdmin) return
      const body = await readJsonBody(req)
      const check = validateCategoryName(body.name)
      if (!check.ok) {
        sendJson(res, 400, { error: check.error })
        return
      }
      const existing = db.prepare('SELECT id FROM categories WHERE name = ?').get(check.value)
      if (existing) {
        sendJson(res, 409, { error: `Category "${check.value}" already exists.` })
        return
      }
      const id = crypto.randomUUID()
      const slug = ensureUniqueCategorySlug(check.value)
      const now = new Date().toISOString()
      db.prepare(
        'INSERT INTO categories (id, slug, name, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
      ).run(id, slug, check.value, now, now)
      sendJson(res, 201, {
        category: { id, slug, name: check.value, postCount: 0, createdAt: now, updatedAt: now },
      })
      return
    }

    const catIdMatch = pathname.match(/^\/api\/admin\/categories\/([a-zA-Z0-9-]+)$/)
    if (catIdMatch && method === 'PATCH') {
      const currentAdmin = requireAuth(req, res)
      if (!currentAdmin) return
      const catId = catIdMatch[1]
      const target = db.prepare('SELECT * FROM categories WHERE id = ?').get(catId)
      if (!target) {
        sendJson(res, 404, { error: 'Category not found.' })
        return
      }
      const body = await readJsonBody(req)
      const check = validateCategoryName(body.name)
      if (!check.ok) {
        sendJson(res, 400, { error: check.error })
        return
      }
      const conflict = db
        .prepare('SELECT id FROM categories WHERE name = ? AND id != ?')
        .get(check.value, catId)
      if (conflict) {
        sendJson(res, 409, { error: `Category "${check.value}" already exists.` })
        return
      }
      const newSlug = ensureUniqueCategorySlug(check.value, catId)
      const now = new Date().toISOString()
      db.prepare('UPDATE categories SET name = ?, slug = ?, updated_at = ? WHERE id = ?').run(
        check.value,
        newSlug,
        now,
        catId
      )
      // Keep legacy primary category columns in sync
      db.prepare('UPDATE blogs SET category_key = ?, category_label = ? WHERE category_key = ?').run(
        newSlug,
        check.value,
        target.slug
      )
      const countRow = db
        .prepare('SELECT COUNT(*) AS count FROM blog_categories WHERE category_id = ?')
        .get(catId)
      sendJson(res, 200, {
        category: {
          id: catId,
          slug: newSlug,
          name: check.value,
          postCount: Number(countRow.count || 0),
          createdAt: target.created_at,
          updatedAt: now,
        },
      })
      return
    }

    if (catIdMatch && method === 'DELETE') {
      const currentAdmin = requireAuth(req, res)
      if (!currentAdmin) return
      const catId = catIdMatch[1]
      const target = db.prepare('SELECT * FROM categories WHERE id = ?').get(catId)
      if (!target) {
        sendJson(res, 404, { error: 'Category not found.' })
        return
      }
      const affectedBlogs = db
        .prepare('SELECT blog_id FROM blog_categories WHERE category_id = ?')
        .all(catId)
        .map((r) => r.blog_id)
      db.prepare('DELETE FROM categories WHERE id = ?').run(catId)
      // Reassign primary legacy columns on affected blogs
      for (const bId of affectedBlogs) {
        const nextCat = db
          .prepare(
            `SELECT c.slug, c.name
             FROM blog_categories bc
             JOIN categories c ON c.id = bc.category_id
             WHERE bc.blog_id = ?
             ORDER BY c.name COLLATE NOCASE ASC
             LIMIT 1`
          )
          .get(bId)
        if (nextCat) {
          db.prepare('UPDATE blogs SET category_key = ?, category_label = ? WHERE id = ?').run(
            nextCat.slug,
            nextCat.name,
            bId
          )
        } else {
          db.prepare('UPDATE blogs SET category_key = ?, category_label = ? WHERE id = ?').run(
            'general',
            'General',
            bId
          )
        }
      }
      sendJson(res, 200, { ok: true })
      return
    }

    // ---- Admin Management (Protected) ----
    if (pathname === '/api/admin/admins' && method === 'GET') {
      const currentAdmin = requireAuth(req, res)
      if (!currentAdmin) return
      const rows = db
        .prepare('SELECT id, email, created_at, updated_at FROM admins ORDER BY created_at ASC')
        .all()
      sendJson(res, 200, {
        admins: rows.map((r) => ({
          id: r.id,
          email: r.email,
          createdAt: r.created_at,
          updatedAt: r.updated_at,
          isCurrent: r.id === currentAdmin.id,
        })),
      })
      return
    }

    if (pathname === '/api/admin/admins' && method === 'POST') {
      const currentAdmin = requireAuth(req, res)
      if (!currentAdmin) return
      const body = await readJsonBody(req)
      const emailCheck = validateEmail(body.email)
      if (!emailCheck.ok) {
        sendJson(res, 400, { error: emailCheck.error })
        return
      }
      const passwordCheck = validatePassword(body.password)
      if (!passwordCheck.ok) {
        sendJson(res, 400, { error: passwordCheck.error })
        return
      }
      const existing = db.prepare('SELECT id FROM admins WHERE email = ?').get(emailCheck.value)
      if (existing) {
        sendJson(res, 409, { error: 'An admin with that email address already exists.' })
        return
      }
      const id = crypto.randomUUID()
      const now = new Date().toISOString()
      db.prepare(
        'INSERT INTO admins (id, email, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
      ).run(id, emailCheck.value, hashPassword(passwordCheck.value), now, now)

      sendJson(res, 201, {
        admin: { id, email: emailCheck.value, createdAt: now, updatedAt: now, isCurrent: false },
      })
      return
    }

    const adminIdMatch = pathname.match(/^\/api\/admin\/admins\/([a-zA-Z0-9-]+)$/)
    if (adminIdMatch && method === 'PATCH') {
      const currentAdmin = requireAuth(req, res)
      if (!currentAdmin) return
      const targetId = adminIdMatch[1]
      const target = db
        .prepare('SELECT id, email, created_at, updated_at FROM admins WHERE id = ?')
        .get(targetId)
      if (!target) {
        sendJson(res, 404, { error: 'Admin not found.' })
        return
      }

      const body = await readJsonBody(req)
      const updates = []
      const params = []
      let newEmail = target.email
      let passwordChanged = false

      if (body.email !== undefined) {
        const emailCheck = validateEmail(body.email)
        if (!emailCheck.ok) {
          sendJson(res, 400, { error: emailCheck.error })
          return
        }
        const conflict = db
          .prepare('SELECT id FROM admins WHERE email = ? AND id != ?')
          .get(emailCheck.value, targetId)
        if (conflict) {
          sendJson(res, 409, { error: 'That email address is already in use by another admin.' })
          return
        }
        newEmail = emailCheck.value
        updates.push('email = ?')
        params.push(newEmail)
      }

      if (body.password !== undefined && body.password !== '') {
        const passwordCheck = validatePassword(body.password)
        if (!passwordCheck.ok) {
          sendJson(res, 400, { error: passwordCheck.error })
          return
        }
        updates.push('password_hash = ?')
        params.push(hashPassword(passwordCheck.value))
        passwordChanged = true
      }

      if (updates.length === 0) {
        sendJson(res, 400, { error: 'Provide a new email address or password to update.' })
        return
      }

      const now = new Date().toISOString()
      updates.push('updated_at = ?')
      params.push(now, targetId)

      db.prepare(`UPDATE admins SET ${updates.join(', ')} WHERE id = ?`).run(...params)

      // Invalidate old sessions when resetting another admin's password
      if (passwordChanged && targetId !== currentAdmin.id) {
        db.prepare('DELETE FROM sessions WHERE admin_id = ?').run(targetId)
      }

      sendJson(res, 200, {
        admin: {
          id: targetId,
          email: newEmail,
          createdAt: target.created_at,
          updatedAt: now,
          isCurrent: targetId === currentAdmin.id,
        },
      })
      return
    }

    if (adminIdMatch && method === 'DELETE') {
      const currentAdmin = requireAuth(req, res)
      if (!currentAdmin) return
      const targetId = adminIdMatch[1]
      const target = db.prepare('SELECT id FROM admins WHERE id = ?').get(targetId)
      if (!target) {
        sendJson(res, 404, { error: 'Admin not found.' })
        return
      }
      if (targetId === currentAdmin.id) {
        sendJson(res, 400, { error: 'You cannot delete the admin account you are currently logged in as.' })
        return
      }
      const total = Number(db.prepare('SELECT COUNT(*) AS count FROM admins').get().count)
      if (total <= 1) {
        sendJson(res, 400, { error: 'At least one admin account must remain.' })
        return
      }
      db.prepare('DELETE FROM admins WHERE id = ?').run(targetId)
      sendJson(res, 200, { ok: true })
      return
    }

    // ---- Image Upload (Protected) ----
    if (pathname === '/api/admin/uploads' && method === 'POST') {
      const currentAdmin = requireAuth(req, res)
      if (!currentAdmin) return
      const body = await readJsonBody(req)
      const dataUrl = body.dataUrl
      const originalName = typeof body.filename === 'string' ? path.basename(body.filename) : 'image'

      if (typeof dataUrl !== 'string') {
        sendJson(res, 400, { error: 'Image data is required.' })
        return
      }
      const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/)
      if (!match) {
        sendJson(res, 400, { error: 'Invalid image format. Only JPEG, PNG, GIF, and WebP are allowed.' })
        return
      }
      const mimeType = match[1].toLowerCase()
      const spec = ALLOWED_IMAGE_MIMES.get(mimeType)
      if (!spec) {
        sendJson(res, 400, { error: 'Unsupported image type. Allowed types: JPEG, PNG, GIF, WebP.' })
        return
      }

      const buffer = Buffer.from(match[2], 'base64')
      if (buffer.length === 0) {
        sendJson(res, 400, { error: 'Uploaded image is empty.' })
        return
      }
      if (buffer.length > MAX_IMAGE_BYTES) {
        sendJson(res, 400, { error: 'Image exceeds the maximum allowed size of 5 MB.' })
        return
      }
      if (!spec.check(buffer)) {
        sendJson(res, 400, { error: 'File contents do not match the declared image type.' })
        return
      }

      const storedFilename = `${crypto.randomUUID()}${spec.ext}`
      const destPath = path.join(UPLOADS_DIR, storedFilename)
      fs.writeFileSync(destPath, buffer)

      const url = `/uploads/${storedFilename}`
      sendJson(res, 201, {
        image: {
          url,
          filename: originalName.slice(0, 120),
          mimeType,
          sizeBytes: buffer.length,
        },
      })
      return
    }

    // ---- Admin Blogs CRUD (Protected) ----
    if (pathname === '/api/admin/blogs' && method === 'GET') {
      const currentAdmin = requireAuth(req, res)
      if (!currentAdmin) return
      const rows = db
        .prepare('SELECT * FROM blogs ORDER BY updated_at DESC')
        .all()
      const ids = rows.map((r) => r.id)
      const imagesByBlog = getImagesForBlogIds(ids)
      const catsByBlog = getCategoriesForBlogIds(ids)
      sendJson(res, 200, {
        blogs: rows.map((row) =>
          mapBlogRow(row, imagesByBlog.get(row.id) || [], catsByBlog.get(row.id) || [])
        ),
      })
      return
    }

    if (pathname === '/api/admin/blogs' && method === 'POST') {
      const currentAdmin = requireAuth(req, res)
      if (!currentAdmin) return
      const body = await readJsonBody(req)
      const title = typeof body.title === 'string' ? body.title.trim() : ''
      if (!title || title.length > 200) {
        sendJson(res, 400, { error: 'Blog title is required (maximum 200 characters).' })
        return
      }
      const introduction =
        typeof body.introduction === 'string' ? body.introduction.trim().slice(0, 2000) : ''
      const conclusion =
        typeof body.conclusion === 'string' ? body.conclusion.trim().slice(0, 4000) : ''
      const subheadings = normalizeSubheadings(body.subheadings)
      const cleanHtml = sanitizeBlogHtml(body.contentHtml || '')
      if (!stripHtml(cleanHtml) && !introduction && subheadings.length === 0) {
        sendJson(res, 400, { error: 'Blog content is required.' })
        return
      }
      const status = body.status === 'published' ? 'published' : 'draft'
      const fallbackCatKey = Object.prototype.hasOwnProperty.call(CATEGORY_LABELS, body.categoryKey)
        ? body.categoryKey
        : 'general'
      const fallbackCatLabel = CATEGORY_LABELS[fallbackCatKey] || 'General'
      const coverImage =
        typeof body.coverImage === 'string' && isValidImageUrl(body.coverImage)
          ? body.coverImage.trim()
          : ''
      const rawImages = Array.isArray(body.images) ? body.images.slice(0, MAX_IMAGES_PER_BLOG) : []
      const validImages = rawImages.filter((img) => img && isValidImageUrl(img.url))

      const excerptText =
        typeof body.excerpt === 'string' && body.excerpt.trim()
          ? body.excerpt.trim().slice(0, 320)
          : introduction
            ? introduction.slice(0, 220)
            : stripHtml(cleanHtml).slice(0, 180)
      const readTime = getCombinedReadTime(introduction, cleanHtml, subheadings, conclusion)
      const id = crypto.randomUUID()
      const slug = ensureUniqueSlug(title)
      const now = new Date().toISOString()
      const publishedAt =
        parsePublishedDate(body.publishedDate || body.publishedAt, status === 'published' ? now : null)

      db.prepare(
        `INSERT INTO blogs (
          id, slug, title, excerpt, introduction, conclusion, subheadings_json, cover_image,
          content_html, category_key, category_label, read_time, status, author_admin_id,
          published_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        id,
        slug,
        title,
        excerptText,
        introduction,
        conclusion,
        JSON.stringify(subheadings),
        coverImage,
        cleanHtml,
        fallbackCatKey,
        fallbackCatLabel,
        readTime,
        status,
        currentAdmin.id,
        publishedAt,
        now,
        now
      )

      const linkedCats = syncBlogCategories(id, body.categoryIds, fallbackCatKey, fallbackCatLabel)
      if (linkedCats[0]) {
        db.prepare('UPDATE blogs SET category_key = ?, category_label = ? WHERE id = ?').run(
          linkedCats[0].slug,
          linkedCats[0].name,
          id
        )
      }

      const insertImg = db.prepare(
        `INSERT INTO blog_images (
          id, blog_id, url, filename, mime_type, size_bytes, sort_order, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      validImages.forEach((img, index) => {
        insertImg.run(
          crypto.randomUUID(),
          id,
          img.url.trim(),
          typeof img.filename === 'string' ? img.filename.slice(0, 120) : path.basename(img.url),
          typeof img.mimeType === 'string' ? img.mimeType.slice(0, 60) : 'image/jpeg',
          Number.isFinite(Number(img.sizeBytes)) ? Math.max(0, Number(img.sizeBytes)) : 0,
          index,
          now
        )
      })

      const row = db.prepare('SELECT * FROM blogs WHERE id = ?').get(id)
      const imgs = db
        .prepare('SELECT * FROM blog_images WHERE blog_id = ? ORDER BY sort_order ASC')
        .all(id)
      const cats = getCategoriesForBlogIds([id]).get(id) || []
      sendJson(res, 201, { blog: mapBlogRow(row, imgs, cats) })
      return
    }

    const blogIdMatch = pathname.match(/^\/api\/admin\/blogs\/([a-zA-Z0-9-]+)$/)
    if (blogIdMatch && method === 'PUT') {
      const currentAdmin = requireAuth(req, res)
      if (!currentAdmin) return
      const blogId = blogIdMatch[1]
      const existing = db.prepare('SELECT * FROM blogs WHERE id = ?').get(blogId)
      if (!existing) {
        sendJson(res, 404, { error: 'Blog post not found.' })
        return
      }

      const body = await readJsonBody(req)
      const title = typeof body.title === 'string' ? body.title.trim() : ''
      if (!title || title.length > 200) {
        sendJson(res, 400, { error: 'Blog title is required (maximum 200 characters).' })
        return
      }
      const introduction =
        typeof body.introduction === 'string'
          ? body.introduction.trim().slice(0, 2000)
          : existing.introduction || ''
      const conclusion =
        typeof body.conclusion === 'string'
          ? body.conclusion.trim().slice(0, 4000)
          : existing.conclusion || ''
      const subheadings = Array.isArray(body.subheadings)
        ? normalizeSubheadings(body.subheadings)
        : parseSubheadingsJson(existing.subheadings_json)
      const cleanHtml = sanitizeBlogHtml(body.contentHtml || '')
      if (!stripHtml(cleanHtml) && !introduction && subheadings.length === 0) {
        sendJson(res, 400, { error: 'Blog content is required.' })
        return
      }
      const status = body.status === 'published' ? 'published' : 'draft'
      const fallbackCatKey = Object.prototype.hasOwnProperty.call(CATEGORY_LABELS, body.categoryKey)
        ? body.categoryKey
        : existing.category_key
      const fallbackCatLabel = CATEGORY_LABELS[fallbackCatKey] || existing.category_label
      const coverImage =
        body.coverImage === ''
          ? ''
          : typeof body.coverImage === 'string' && isValidImageUrl(body.coverImage)
            ? body.coverImage.trim()
            : existing.cover_image || ''
      const excerptText =
        typeof body.excerpt === 'string' && body.excerpt.trim()
          ? body.excerpt.trim().slice(0, 320)
          : introduction
            ? introduction.slice(0, 220)
            : stripHtml(cleanHtml).slice(0, 180)
      const readTime = getCombinedReadTime(introduction, cleanHtml, subheadings, conclusion)
      const slug = title !== existing.title ? ensureUniqueSlug(title, blogId) : existing.slug
      const now = new Date().toISOString()
      const publishedAt =
        parsePublishedDate(
          body.publishedDate || body.publishedAt,
          status === 'published' ? existing.published_at || now : existing.published_at || null
        )

      const oldCover = existing.cover_image || ''
      const oldImgs = db.prepare('SELECT url FROM blog_images WHERE blog_id = ?').all(blogId)

      db.prepare(
        `UPDATE blogs SET
          slug = ?, title = ?, excerpt = ?, introduction = ?, conclusion = ?,
          subheadings_json = ?, cover_image = ?, content_html = ?, category_key = ?,
          category_label = ?, read_time = ?, status = ?, published_at = ?, updated_at = ?
         WHERE id = ?`
      ).run(
        slug,
        title,
        excerptText,
        introduction,
        conclusion,
        JSON.stringify(subheadings),
        coverImage,
        cleanHtml,
        fallbackCatKey,
        fallbackCatLabel,
        readTime,
        status,
        publishedAt,
        now,
        blogId
      )

      if (Array.isArray(body.categoryIds)) {
        const linkedCats = syncBlogCategories(
          blogId,
          body.categoryIds,
          fallbackCatKey,
          fallbackCatLabel
        )
        if (linkedCats[0]) {
          db.prepare('UPDATE blogs SET category_key = ?, category_label = ? WHERE id = ?').run(
            linkedCats[0].slug,
            linkedCats[0].name,
            blogId
          )
        }
      }

      if (Array.isArray(body.images)) {
        const validImages = body.images
          .slice(0, MAX_IMAGES_PER_BLOG)
          .filter((img) => img && isValidImageUrl(img.url))
        db.prepare('DELETE FROM blog_images WHERE blog_id = ?').run(blogId)
        const insertImg = db.prepare(
          `INSERT INTO blog_images (
            id, blog_id, url, filename, mime_type, size_bytes, sort_order, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        validImages.forEach((img, index) => {
          insertImg.run(
            crypto.randomUUID(),
            blogId,
            img.url.trim(),
            typeof img.filename === 'string' ? img.filename.slice(0, 120) : path.basename(img.url),
            typeof img.mimeType === 'string' ? img.mimeType.slice(0, 60) : 'image/jpeg',
            Number.isFinite(Number(img.sizeBytes)) ? Math.max(0, Number(img.sizeBytes)) : 0,
            index,
            now
          )
        })
        for (const old of oldImgs) {
          removeUploadedFileIfUnused(old.url)
        }
      }
      if (oldCover && oldCover !== coverImage) {
        removeUploadedFileIfUnused(oldCover)
      }

      const row = db.prepare('SELECT * FROM blogs WHERE id = ?').get(blogId)
      const imgs = db
        .prepare('SELECT * FROM blog_images WHERE blog_id = ? ORDER BY sort_order ASC')
        .all(blogId)
      const cats = getCategoriesForBlogIds([blogId]).get(blogId) || []
      sendJson(res, 200, { blog: mapBlogRow(row, imgs, cats) })
      return
    }

    if (blogIdMatch && method === 'DELETE') {
      const currentAdmin = requireAuth(req, res)
      if (!currentAdmin) return
      const blogId = blogIdMatch[1]
      const existing = db.prepare('SELECT id, cover_image FROM blogs WHERE id = ?').get(blogId)
      if (!existing) {
        sendJson(res, 404, { error: 'Blog post not found.' })
        return
      }
      const oldImgs = db.prepare('SELECT url FROM blog_images WHERE blog_id = ?').all(blogId)
      db.prepare('DELETE FROM blogs WHERE id = ?').run(blogId)
      for (const old of oldImgs) {
        removeUploadedFileIfUnused(old.url)
      }
      if (existing.cover_image) {
        removeUploadedFileIfUnused(existing.cover_image)
      }
      sendJson(res, 200, { ok: true })
      return
    }

    sendJson(res, 404, { error: 'Endpoint not found.' })
  } catch (err) {
    const status = err?.statusCode && Number.isInteger(err.statusCode) ? err.statusCode : 500
    const message = status >= 500 ? 'Internal server error.' : err.message || 'Request failed.'
    if (status >= 500) {
      console.error('[server-error]', err)
    }
    sendJson(res, status, { error: message })
  }
})

server.listen(PORT, HOST, () => {
  console.log(`[pixelarc-api] Listening on http://${HOST}:${PORT}`)
})
