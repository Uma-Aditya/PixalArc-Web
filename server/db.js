import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const SERVER_DIR = __dirname
export const DATA_DIR = path.join(__dirname, 'data')
export const UPLOADS_DIR = path.join(__dirname, 'uploads')
export const DB_PATH = process.env.PIXELARC_DB_PATH || path.join(DATA_DIR, 'pixelarc.db')

fs.mkdirSync(DATA_DIR, { recursive: true })
fs.mkdirSync(UPLOADS_DIR, { recursive: true })

export const db = new DatabaseSync(DB_PATH)
db.exec('PRAGMA journal_mode = WAL;')
db.exec('PRAGMA foreign_keys = ON;')

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

export function verifyPassword(password, storedHash) {
  if (typeof password !== 'string' || typeof storedHash !== 'string') return false
  const parts = storedHash.split(':')
  if (parts.length !== 2) return false
  const [salt, expectedHex] = parts
  if (!salt || !expectedHex) return false
  const expectedBuf = Buffer.from(expectedHex, 'hex')
  const derivedBuf = crypto.scryptSync(password, salt, expectedBuf.length)
  if (expectedBuf.length !== derivedBuf.length) return false
  return crypto.timingSafeEqual(expectedBuf, derivedBuf)
}

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      admin_id TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_admin_id ON sessions(admin_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

    CREATE TABLE IF NOT EXISTS blogs (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      excerpt TEXT NOT NULL DEFAULT '',
      content_html TEXT NOT NULL,
      category_key TEXT NOT NULL DEFAULT 'engineering',
      category_label TEXT NOT NULL DEFAULT 'Engineering & Growth',
      read_time TEXT NOT NULL DEFAULT '4 min read',
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
      author_admin_id TEXT,
      published_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (author_admin_id) REFERENCES admins(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_blogs_status ON blogs(status);

    CREATE TABLE IF NOT EXISTS blog_images (
      id TEXT PRIMARY KEY,
      blog_id TEXT,
      url TEXT NOT NULL,
      filename TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (blog_id) REFERENCES blogs(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_blog_images_blog_id ON blog_images(blog_id);

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL UNIQUE COLLATE NOCASE,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS blog_categories (
      blog_id TEXT NOT NULL,
      category_id TEXT NOT NULL,
      PRIMARY KEY (blog_id, category_id),
      FOREIGN KEY (blog_id) REFERENCES blogs(id) ON DELETE CASCADE,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_blog_categories_blog_id ON blog_categories(blog_id);
    CREATE INDEX IF NOT EXISTS idx_blog_categories_category_id ON blog_categories(category_id);
  `)

  // Non-destructive column migrations for existing blogs table
  const blogCols = new Set(db.prepare('PRAGMA table_info(blogs)').all().map((c) => c.name))
  if (!blogCols.has('introduction')) {
    db.exec("ALTER TABLE blogs ADD COLUMN introduction TEXT NOT NULL DEFAULT ''")
  }
  if (!blogCols.has('conclusion')) {
    db.exec("ALTER TABLE blogs ADD COLUMN conclusion TEXT NOT NULL DEFAULT ''")
  }
  if (!blogCols.has('subheadings_json')) {
    db.exec("ALTER TABLE blogs ADD COLUMN subheadings_json TEXT NOT NULL DEFAULT '[]'")
  }
  if (!blogCols.has('cover_image')) {
    db.exec("ALTER TABLE blogs ADD COLUMN cover_image TEXT NOT NULL DEFAULT ''")
  }

  // Upgrade bundled static image URLs from JPEG to WebP non-destructively
  db.exec(`
    UPDATE blog_images
    SET url = REPLACE(url, '.jpg', '.webp'),
        filename = REPLACE(filename, '.jpg', '.webp'),
        mime_type = 'image/webp'
    WHERE url LIKE '/images/%.jpg';
    UPDATE blogs
    SET cover_image = REPLACE(cover_image, '.jpg', '.webp')
    WHERE cover_image LIKE '/images/%.jpg';
  `)
}

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

const INITIAL_BLOGS = [
  {
    id: 'b1',
    slug: 'website-launch-is-only-the-beginning',
    categoryKey: 'engineering',
    categoryLabel: 'Engineering & Growth',
    publishedAt: '2026-12-01T09:00:00.000Z',
    readTime: '5 min read',
    title: 'Why a website launch is only the beginning',
    excerpt:
      'A site is the start of the work, not the end of it. Here is how discovery, enquiry and follow-up connect to turn traffic into measurable pipeline.',
    image: '/images/hero-flatlay.webp',
    body: [
      'A website only earns its keep when prospective customers find it through search, understand what you do, submit a clear enquiry, and receive a timely, informed follow-up.',
      'From discovery and qualification to CRM routing, onboarding and analytics, every step after launch determines whether a digital presence produces measurable growth.',
      'At Pixel Arc, we pair rapid build velocity with disciplined system architecture so every component survives day 365, not just day 1.',
    ],
  },
  {
    id: 'b2',
    slug: 'making-your-business-visible-in-ai-answers',
    categoryKey: 'seo',
    categoryLabel: 'Discovery & SEO',
    publishedAt: '2026-12-01T08:00:00.000Z',
    readTime: '4 min read',
    title: 'Making your business visible in AI answers',
    excerpt:
      'How people now find businesses across search and AI assistants, and what clear structure, semantic markup and verified authority do for you.',
    image: '/images/hero-architecture.webp',
    body: [
      'Buyers increasingly ask AI assistants for shortlists before they ever click ten blue links. If your positioning, schema, and proof points are vague, your business is invisible.',
      'Generative Engine Optimisation (GEO) and Answer Engine Optimisation (AEO) focus on entity clarity, structured knowledge graphs, and authoritative documentation that models can verify and cite.',
    ],
  },
  {
    id: 'b3',
    slug: 'from-enquiry-to-customer',
    categoryKey: 'sales',
    categoryLabel: 'Sales Acceleration',
    publishedAt: '2026-12-01T07:00:00.000Z',
    readTime: '5 min read',
    title: 'From enquiry to customer: connecting your sales process',
    excerpt:
      'Where leads go cold between a contact form and a conversation, and how connected CRM routing and structured handoffs help teams close faster.',
    image: '/images/pod-review.webp',
    body: [
      'High-intent enquiries go cold when they sit unrouted in a shared inbox. Connected CRM routing and Click-to-WhatsApp qualification cut response times from hours to seconds.',
      'Every enquiry should arrive with full context: what the buyer needs, where they came from, and which pod or salesperson owns the next step.',
    ],
  },
  {
    id: 'b4',
    slug: 'design-systems-that-survive-handoff',
    categoryKey: 'brand',
    categoryLabel: 'Brand & Craft',
    publishedAt: '2026-11-28T09:00:00.000Z',
    readTime: '4 min read',
    title: 'Design systems that survive handoff to engineering',
    excerpt:
      'Why static brand guidelines collect dust, and how shared design tokens, WCAG contrast checks and component libraries keep product and marketing aligned.',
    image: '/images/brand-showcase.webp',
    body: [
      'Static PDF brand books break the moment a product team ships under deadline. Shared CSS tokens, accessible component primitives, and clear motion rules keep engineering and brand in lockstep.',
      'When typography, spacing, and contrast live in code, every new page inherits the same craft automatically.',
    ],
  },
  {
    id: 'b5',
    slug: 'practical-ai-automation-without-black-box-risk',
    categoryKey: 'ai',
    categoryLabel: 'AI & Automation',
    publishedAt: '2026-11-24T09:00:00.000Z',
    readTime: '6 min read',
    title: 'Practical AI automation without black-box risk',
    excerpt:
      'How operations teams use human-in-the-loop document triage and internal knowledge lookup with strict data boundaries and measurable time savings.',
    image: '/images/studio-setup.webp',
    body: [
      'We love AI, but we never blindly trust it. Production AI systems need clear data boundaries, retrieval-augmented grounding over verified records, and human review on high-stakes actions.',
      'The result is faster response times for customers and fewer repetitive manual tasks for your team, without losing accountability.',
    ],
  },
  {
    id: 'b6',
    slug: 'replacing-fragile-spreadsheets',
    categoryKey: 'engineering',
    categoryLabel: 'Engineering & Growth',
    publishedAt: '2026-11-19T09:00:00.000Z',
    readTime: '5 min read',
    title: 'Replacing fragile spreadsheets without halting operations',
    excerpt:
      'A phased parallel-run approach to migrating billing, dispatch and inventory off legacy tools while keeping daily teams running at full speed.',
    image: '/images/hero-studio.webp',
    body: [
      'Growing teams outgrow spreadsheets long before they can afford operational downtime. A phased parallel-run migration lets teams validate real billing, dispatch, and inventory data alongside existing tools.',
      'Once every workflow is verified in production, switch-over happens cleanly without halting the floor.',
    ],
  },
]

export function seedDatabase() {
  const adminCountRow = db.prepare('SELECT COUNT(*) AS count FROM admins').get()
  let bootstrappedCredentials = null

  if (Number(adminCountRow.count) === 0) {
    const email = (process.env.ADMIN_EMAIL || 'admin@pixelarc.co.in').trim().toLowerCase()
    const providedPassword = process.env.ADMIN_PASSWORD
    const password =
      providedPassword && providedPassword.length >= 8
        ? providedPassword
        : 'PixelArc!2026'
    const now = new Date().toISOString()
    const id = crypto.randomUUID()
    db.prepare(
      'INSERT INTO admins (id, email, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
    ).run(id, email, hashPassword(password), now, now)

    bootstrappedCredentials = {
      email,
      passwordSource: providedPassword ? 'ADMIN_PASSWORD env var' : 'default initial bootstrap',
    }
    if (!providedPassword) {
      console.log(
        `[admin-seed] Initial admin created -> email: ${email} | password: ${password} (change immediately after login or set ADMIN_EMAIL/ADMIN_PASSWORD env vars)`
      )
    } else {
      console.log(`[admin-seed] Initial admin created -> email: ${email} (password from env)`)
    }
  }

  const blogCountRow = db.prepare('SELECT COUNT(*) AS count FROM blogs').get()
  if (Number(blogCountRow.count) === 0) {
    const insertBlog = db.prepare(`
      INSERT INTO blogs (
        id, slug, title, excerpt, content_html, category_key, category_label,
        read_time, status, author_admin_id, published_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published', NULL, ?, ?, ?)
    `)
    const insertImage = db.prepare(`
      INSERT INTO blog_images (
        id, blog_id, url, filename, mime_type, size_bytes, sort_order, created_at
      ) VALUES (?, ?, ?, ?, ?, 0, 0, ?)
    `)

    for (const post of INITIAL_BLOGS) {
      const html = post.body.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n')
      insertBlog.run(
        post.id,
        post.slug,
        post.title,
        post.excerpt,
        html,
        post.categoryKey,
        post.categoryLabel,
        post.readTime,
        post.publishedAt,
        post.publishedAt,
        post.publishedAt
      )
      insertImage.run(
        crypto.randomUUID(),
        post.id,
        post.image,
        path.basename(post.image),
        'image/jpeg',
        post.publishedAt
      )
    }
  }

  // Seed default dynamic categories once when table is empty
  const categoryCountRow = db.prepare('SELECT COUNT(*) AS count FROM categories').get()
  if (Number(categoryCountRow.count) === 0) {
    const now = new Date().toISOString()
    const insertCat = db.prepare(
      'INSERT OR IGNORE INTO categories (id, slug, name, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
    )
    const defaultCategories = [
      { slug: 'environment', name: 'Environment' },
      { slug: 'technology', name: 'Technology' },
      { slug: 'education', name: 'Education' },
      { slug: 'healthcare', name: 'Healthcare' },
      { slug: 'lifestyle', name: 'Lifestyle' },
      { slug: 'general', name: 'General' },
    ]
    for (const cat of defaultCategories) {
      insertCat.run(crypto.randomUUID(), cat.slug, cat.name, now, now)
    }
  }

  // Backfill blog_categories for any existing blog rows that don't have links yet
  const unlinkedBlogs = db
    .prepare(
      `SELECT b.id, b.category_key, b.category_label
       FROM blogs b
       LEFT JOIN blog_categories bc ON bc.blog_id = b.id
       WHERE bc.blog_id IS NULL`
    )
    .all()

  if (unlinkedBlogs.length > 0) {
    const now = new Date().toISOString()
    const findCatBySlug = db.prepare('SELECT id FROM categories WHERE slug = ?')
    const findCatByName = db.prepare('SELECT id FROM categories WHERE name = ?')
    const insertCat = db.prepare(
      'INSERT INTO categories (id, slug, name, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
    )
    const linkCat = db.prepare(
      'INSERT OR IGNORE INTO blog_categories (blog_id, category_id) VALUES (?, ?)'
    )

    for (const blog of unlinkedBlogs) {
      const slug = (blog.category_key || 'general').trim().toLowerCase()
      const name = (blog.category_label || 'General').trim()
      let cat = findCatBySlug.get(slug) || findCatByName.get(name)
      if (!cat) {
        const newCatId = crypto.randomUUID()
        insertCat.run(newCatId, slug, name, now, now)
        cat = { id: newCatId }
      }
      linkCat.run(blog.id, cat.id)
    }
  }

  return bootstrappedCredentials
}
