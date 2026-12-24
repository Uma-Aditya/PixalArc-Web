import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const DEFAULT_SITE_URL = 'https://website-redesign-pixelarc-jfzs.vercel.app'

interface StaticRouteMeta {
  route: string
  title: string
  description: string
  h1: string
  lead: string
  breadcrumbName: string
  articleDate?: string
  articleModified?: string
  articleAuthor?: string
  articleImage?: string
  articleBody?: string[]
}

const STATIC_ROUTES: StaticRouteMeta[] = [
  {
    route: '/about',
    title: 'About Pixel Arc | Four Companies, One Front Door',
    description:
      'Meet Pixel Arc Digital Innovations, our day-365 engineering philosophy, and the four-company ecosystem operating across Hyderabad and Cape Town.',
    h1: 'Four companies. One front door.',
    lead: 'Pixel Arc leads client transformation and growth alongside GrayMatter Technologies, Forgent Global, and Pyramid Innovations across Hyderabad and Cape Town.',
    breadcrumbName: 'About',
  },
  {
    route: '/services',
    title: 'Services | AI Agents, Engineering, Brand & Growth',
    description:
      'Explore six connected capabilities spanning AI automation, full-stack software engineering, brand identity, GEO/SEO discovery, and revenue systems.',
    h1: 'Services — AI, Engineering, Brand & Growth',
    lead: 'Six core capabilities and 15 specialist practices across Units A through E, delivered by one connected pod.',
    breadcrumbName: 'Services',
  },
  {
    route: '/work',
    title: 'Selected Work | Pixel Arc Digital Innovations',
    description:
      'See how Pixel Arc builds brand identities, digital platforms, and scalable enterprise systems for clients across 12+ industries worldwide.',
    h1: 'Selected Work Across 12 Industries',
    lead: 'Scope across Crystal Decors, SLV Scaffolding, River Express Trading, and Gray Matter Technologies spanning education, healthcare, manufacturing, real estate, and more.',
    breadcrumbName: 'Work',
  },
  {
    route: '/process',
    title: 'Our Process | Connected Pods from Day 1 to Day 365',
    description:
      'Discover how our dedicated 5 to 6 person pods architect, build, launch, and continuously optimise your digital systems from day one to day 365.',
    h1: 'One pod. Connected from day one to day 365.',
    lead: 'First call, written proposal, small pilot, full-stack build, zero-downtime switch-over, and ongoing compounding optimisation.',
    breadcrumbName: 'Process',
  },
  {
    route: '/blogs',
    title: 'Blogs & Journal | Pixel Arc Digital Innovations',
    description:
      'Practical insights on AI automation, software engineering, GEO/AEO search visibility, durable design systems, and connected B2B sales growth.',
    h1: 'Pixel Arc Blogs & Journal',
    lead: 'Practical thinking on building, growing, and improving a business with technology, AI workflows, and durable systems.',
    breadcrumbName: 'Blogs',
  },
  {
    route: '/contact',
    title: 'Contact Pixel Arc | Start a Conversation Today',
    description:
      'Talk to our Hyderabad and Cape Town teams about AI automation, custom software engineering, brand identity, or connected digital growth systems.',
    h1: 'Talk to Pixel Arc',
    lead: 'Reach our teams in Hyderabad (Jayabheri Silicon Towers, Hitech City) and Cape Town at hello@pixelarc.co.in or +91 79933 38071.',
    breadcrumbName: 'Contact',
  },
  {
    route: '/privacy',
    title: 'Privacy Policy | Pixel Arc Digital Innovations',
    description:
      'Read how Pixel Arc Digital Innovations collects, protects, uses, and retains personal information across our website, forms, and digital services.',
    h1: 'Privacy Policy',
    lead: 'How Pixel Arc Digital Innovations collects, uses, protects, and retains personal data submitted through our website.',
    breadcrumbName: 'Privacy Policy',
  },
  {
    route: '/terms',
    title: 'Terms of Use | Pixel Arc Digital Innovations',
    description:
      'Review the terms and conditions governing access to and use of Pixel Arc Digital Innovations websites, editorial content, and digital services.',
    h1: 'Terms of Use',
    lead: 'Terms governing access to and use of Pixel Arc Digital Innovations websites, editorial content, and digital services.',
    breadcrumbName: 'Terms of Use',
  },
  {
    route: '/blogs/website-launch-is-only-the-beginning',
    title: 'Why a website launch is only the beginning | Pixel Arc',
    description:
      'A website launch is the start of growth, not the finish line. Learn how discovery, CRM routing, and follow-up connect to turn organic traffic into pipeline.',
    h1: 'Why a website launch is only the beginning',
    lead: 'From discovery and qualification to CRM routing, onboarding, and analytics, every step after launch determines whether a digital presence produces measurable growth.',
    breadcrumbName: 'Why a website launch is only the beginning',
    articleDate: '2026-12-01',
    articleModified: '2026-12-23',
    articleAuthor: 'Pixel Arc Engineering Team',
    articleImage: '/images/hero-flatlay.webp',
    articleBody: [
      'A website only earns its keep when prospective customers find it through search, understand what you do, submit a clear enquiry, and receive a timely, informed follow-up.',
      'From discovery and qualification to CRM routing, onboarding and analytics, every step after launch determines whether a digital presence produces measurable growth.',
      'At Pixel Arc, we pair rapid build velocity with disciplined system architecture so every component survives day 365, not just day 1.',
    ],
  },
  {
    route: '/blogs/making-your-business-visible-in-ai-answers',
    title: 'Making your business visible in AI answers | Pixel Arc',
    description:
      'How buyers discover businesses across Google and AI assistants, and how clear entity structure, schema markup, and verified authority earn citations.',
    h1: 'Making your business visible in AI answers',
    lead: 'Generative Engine Optimisation (GEO) and Answer Engine Optimisation (AEO) focus on entity clarity, structured knowledge graphs, and verifiable authority.',
    breadcrumbName: 'Making your business visible in AI answers',
    articleDate: '2026-12-01',
    articleModified: '2026-12-23',
    articleAuthor: 'Pixel Arc Search & GEO Team',
    articleImage: '/images/hero-architecture.webp',
    articleBody: [
      'Buyers increasingly ask AI assistants for shortlists before they ever click ten blue links. If your positioning, schema, and proof points are vague, your business is invisible.',
      'Generative Engine Optimisation (GEO) and Answer Engine Optimisation (AEO) focus on entity clarity, structured knowledge graphs, and authoritative documentation that models can verify and cite.',
    ],
  },
  {
    route: '/blogs/from-enquiry-to-customer',
    title: 'From enquiry to customer: connecting your sales process | Pixel Arc',
    description:
      'Where high-intent leads go cold between a contact form and a sales call, and how connected CRM routing and structured handoffs help teams close faster.',
    h1: 'From enquiry to customer: connecting your sales process',
    lead: 'Connected CRM routing and Click-to-WhatsApp qualification cut response times from hours to seconds so high-intent enquiries never go cold.',
    breadcrumbName: 'From enquiry to customer',
    articleDate: '2026-12-01',
    articleModified: '2026-12-23',
    articleAuthor: 'Pixel Arc Revenue Systems Team',
    articleImage: '/images/pod-review.webp',
    articleBody: [
      'High-intent enquiries go cold when they sit unrouted in a shared inbox. Connected CRM routing and Click-to-WhatsApp qualification cut response times from hours to seconds.',
      'Every enquiry should arrive with full context: what the buyer needs, where they came from, and which pod or salesperson owns the next step.',
    ],
  },
  {
    route: '/blogs/design-systems-that-survive-handoff',
    title: 'Design systems that survive handoff | Pixel Arc',
    description:
      'Why static PDF brand guidelines collect dust, and how shared design tokens, WCAG contrast checks, and component libraries keep product and marketing aligned.',
    h1: 'Design systems that survive handoff to engineering',
    lead: 'When typography, spacing, contrast, and motion rules live in code, every new page inherits the same craft automatically.',
    breadcrumbName: 'Design systems that survive handoff',
    articleDate: '2026-11-28',
    articleModified: '2026-12-23',
    articleAuthor: 'Pixel Arc Brand & Design Team',
    articleImage: '/images/brand-showcase.webp',
    articleBody: [
      'Static PDF brand books break the moment a product team ships under deadline. Shared CSS tokens, accessible component primitives, and clear motion rules keep engineering and brand in lockstep.',
      'When typography, spacing, and contrast live in code, every new page inherits the same craft automatically.',
    ],
  },
  {
    route: '/blogs/practical-ai-automation-without-black-box-risk',
    title: 'Practical AI automation without black-box risk | Pixel Arc',
    description:
      'How operations teams deploy human-in-the-loop document triage and RAG knowledge lookup with strict data boundaries and measurable time savings.',
    h1: 'Practical AI automation without black-box risk',
    lead: 'Production AI systems need clear data boundaries, retrieval-augmented grounding over verified records, and human review on high-stakes actions.',
    breadcrumbName: 'Practical AI automation without black-box risk',
    articleDate: '2026-11-24',
    articleModified: '2026-12-23',
    articleAuthor: 'Pixel Arc AI Systems Team',
    articleImage: '/images/studio-setup.webp',
    articleBody: [
      'We love AI, but we never blindly trust it. Production AI systems need clear data boundaries, retrieval-augmented grounding over verified records, and human review on high-stakes actions.',
      'The result is faster response times for customers and fewer repetitive manual tasks for your team, without losing accountability.',
    ],
  },
  {
    route: '/blogs/replacing-fragile-spreadsheets',
    title: 'Replacing fragile spreadsheets safely | Pixel Arc',
    description:
      'A phased parallel-run approach to migrating billing, dispatch, and inventory off fragile spreadsheets and legacy tools without halting daily operations.',
    h1: 'Replacing fragile spreadsheets without halting operations',
    lead: 'A phased parallel-run migration lets teams validate billing, dispatch, and inventory data alongside existing tools before zero-downtime switch-over.',
    breadcrumbName: 'Replacing fragile spreadsheets',
    articleDate: '2026-11-19',
    articleModified: '2026-12-23',
    articleAuthor: 'Pixel Arc Engineering Team',
    articleImage: '/images/hero-studio.webp',
    articleBody: [
      'Growing teams outgrow spreadsheets long before they can afford operational downtime. A phased parallel-run migration lets teams validate real billing, dispatch, and inventory data alongside existing tools.',
      'Once every workflow is verified in production, switch-over happens cleanly without halting the floor.',
    ],
  },
]

function escapeAttr(val: string): string {
  return val.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function prerenderRoutesPlugin(siteUrl: string): Plugin {
  const buildTimestamp = new Date().toISOString()
  return {
    name: 'prerender-route-metadata',
    transformIndexHtml(html) {
      return html
        .replaceAll(DEFAULT_SITE_URL, siteUrl)
        .replace(
          /<meta property="og:updated_time" content="[^"]*"\s*\/?>/,
          `<meta property="og:updated_time" content="${buildTimestamp}" />`
        )
    },
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist')
      const publicDir = path.resolve(process.cwd(), 'public')
      const baseHtmlPath = path.join(distDir, 'index.html')
      if (!fs.existsSync(baseHtmlPath)) return
      const baseHtml = fs.readFileSync(baseHtmlPath, 'utf8')

      // Keep dist/sitemap.xml, dist/robots.txt, and dist/llms.txt aligned with the single SITE_URL
      for (const fileName of ['sitemap.xml', 'robots.txt', 'llms.txt']) {
        const srcFile = path.join(publicDir, fileName)
        const destFile = path.join(distDir, fileName)
        if (fs.existsSync(srcFile)) {
          const content = fs.readFileSync(srcFile, 'utf8').replaceAll(DEFAULT_SITE_URL, siteUrl)
          fs.writeFileSync(destFile, content, 'utf8')
        }
      }

      for (const meta of STATIC_ROUTES) {
        const fullUrl = `${siteUrl}${meta.route}`
        const isBlogPost = meta.route.startsWith('/blogs/')
        const safeTitle = escapeAttr(meta.title)
        const safeDesc = escapeAttr(meta.description)
        const routeImage = meta.articleImage ? `${siteUrl}${meta.articleImage}` : `${siteUrl}/images/hero-studio.jpg`
        const routeImageType = routeImage.endsWith('.webp') ? 'image/webp' : 'image/jpeg'
        const routeImageAlt = isBlogPost ? escapeAttr(meta.h1) : 'Pixel Arc engineers and designers collaborating in the studio'

        let html = baseHtml
          .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
          .replace(
            /<meta name="description" content="[^"]*"\s*\/?>/,
            `<meta name="description" content="${safeDesc}" />`
          )
          .replace(
            /<link rel="canonical" href="[^"]*"\s*\/?>/,
            `<link rel="canonical" href="${fullUrl}" />`
          )
          .replace(
            /<link rel="alternate" hreflang="([^"]+)" href="[^"]*"\s*\/?>/g,
            `<link rel="alternate" hreflang="$1" href="${fullUrl}" />`
          )
          .replace(
            /<meta property="og:type" content="[^"]*"\s*\/?>/,
            `<meta property="og:type" content="${isBlogPost ? 'article' : 'website'}" />`
          )
          .replace(
            /<meta property="og:title" content="[^"]*"\s*\/?>/,
            `<meta property="og:title" content="${safeTitle}" />`
          )
          .replace(
            /<meta property="og:description" content="[^"]*"\s*\/?>/,
            `<meta property="og:description" content="${safeDesc}" />`
          )
          .replace(
            /<meta property="og:url" content="[^"]*"\s*\/?>/,
            `<meta property="og:url" content="${fullUrl}" />`
          )
          .replace(
            /<meta property="og:image" content="[^"]*"\s*\/?>/,
            `<meta property="og:image" content="${routeImage}" />`
          )
          .replace(
            /<meta property="og:image:secure_url" content="[^"]*"\s*\/?>/,
            `<meta property="og:image:secure_url" content="${routeImage}" />`
          )
          .replace(
            /<meta property="og:image:type" content="[^"]*"\s*\/?>/,
            `<meta property="og:image:type" content="${routeImageType}" />`
          )
          .replace(
            /<meta property="og:image:alt" content="[^"]*"\s*\/?>/,
            `<meta property="og:image:alt" content="${routeImageAlt}" />`
          )
          .replace(
            /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
            `<meta name="twitter:title" content="${safeTitle}" />`
          )
          .replace(
            /<meta name="twitter:description" content="[^"]*"\s*\/?>/,
            `<meta name="twitter:description" content="${safeDesc}" />`
          )
          .replace(
            /<meta name="twitter:image" content="[^"]*"\s*\/?>/,
            `<meta name="twitter:image" content="${routeImage}" />`
          )
          .replace(
            /<meta name="twitter:image:alt" content="[^"]*"\s*\/?>/,
            `<meta name="twitter:image:alt" content="${routeImageAlt}" />`
          )

        // Strip homepage-only WebPage and FAQPage from inner routes' base JSON-LD
        html = html.replace(
          /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
          (_match, jsonStr: string) => {
            try {
              const parsed = JSON.parse(jsonStr) as { '@context': string; '@graph': Array<Record<string, unknown>> }
              if (Array.isArray(parsed['@graph'])) {
                parsed['@graph'] = parsed['@graph'].filter(
                  (node) => node['@type'] !== 'FAQPage' && node['@type'] !== 'WebPage'
                )
              }
              return `<script type="application/ld+json">${JSON.stringify(parsed)}</script>`
            } catch {
              return `<script type="application/ld+json">${jsonStr}</script>`
            }
          }
        )

        // Replace <main>...</main> inside .seo-fallback with route-specific crawlable HTML
        const mainHtml = isBlogPost
          ? `<main>
        <nav aria-label="Breadcrumb">
          <a href="/">Home</a> / <a href="/blogs">Blogs</a> / <span>${escapeAttr(meta.h1)}</span>
        </nav>
        <article>
          <h1>${escapeAttr(meta.h1)}</h1>
          <p>By ${escapeAttr(meta.articleAuthor || 'Pixel Arc Digital Innovations')} · Published ${escapeAttr(meta.articleDate || '2026-12-01')} · Updated ${escapeAttr(meta.articleModified || '2026-12-23')}</p>
          <p>${escapeAttr(meta.lead)}</p>
          <figure>
            <img src="${escapeAttr(meta.articleImage || '/images/hero-flatlay.webp')}" alt="${escapeAttr(meta.h1)}" width="1344" height="756" loading="eager" />
          </figure>
          ${(meta.articleBody || []).map((p) => `<p>${escapeAttr(p)}</p>`).join('\n          ')}
          <nav aria-label="Related links">
            <a href="/services">Explore our Services</a>
            <a href="/process">See our Pod Process</a>
            <a href="/contact">Contact Pixel Arc</a>
            <a href="/blogs">Back to all Blogs</a>
          </nav>
        </article>
      </main>`
          : `<main>
        <section>
          <h1>${escapeAttr(meta.h1)}</h1>
          <p>${escapeAttr(meta.lead)}</p>
          <nav aria-label="Related links">
            <a href="/services">Services</a>
            <a href="/work">Work</a>
            <a href="/process">Process</a>
            <a href="/blogs">Blogs</a>
            <a href="/contact">Contact</a>
          </nav>
        </section>
      </main>`

        html = html.replace(/<main>[\s\S]*?<\/main>/, mainHtml)

        const extraGraph: Record<string, unknown>[] = [
          {
            '@type': 'WebPage',
            '@id': `${fullUrl}#webpage`,
            url: fullUrl,
            name: meta.title,
            description: meta.description,
            isPartOf: { '@id': `${siteUrl}/#website` },
            about: { '@id': `${siteUrl}/#organization` },
            inLanguage: 'en',
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: isBlogPost
              ? [
                  { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
                  { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${siteUrl}/blogs` },
                  { '@type': 'ListItem', position: 3, name: meta.breadcrumbName, item: fullUrl },
                ]
              : [
                  { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
                  { '@type': 'ListItem', position: 2, name: meta.breadcrumbName, item: fullUrl },
                ],
          },
        ]

        if (meta.route === '/services') {
          extraGraph.push({
            '@type': 'Service',
            '@id': `${fullUrl}#service`,
            name: 'AI, Software Engineering, Branding & Growth Services',
            serviceType: 'Digital Transformation & Engineering',
            provider: { '@id': `${siteUrl}/#organization` },
            areaServed: ['India', 'South Africa'],
            url: fullUrl,
          })
        }

        if (isBlogPost) {
          extraGraph.push({
            '@type': 'BlogPosting',
            '@id': `${fullUrl}#article`,
            headline: meta.h1,
            description: meta.description,
            url: fullUrl,
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': fullUrl,
            },
            datePublished: meta.articleDate || buildTimestamp.slice(0, 10),
            dateModified: meta.articleModified || meta.articleDate || buildTimestamp.slice(0, 10),
            image: `${siteUrl}${meta.articleImage || '/images/hero-flatlay.webp'}`,
            author: {
              '@type': 'Organization',
              name: meta.articleAuthor || 'Pixel Arc Digital Innovations',
              url: `${siteUrl}/`,
            },
            publisher: {
              '@type': 'Organization',
              name: 'Pixel Arc Digital Innovations',
              url: `${siteUrl}/`,
              logo: {
                '@type': 'ImageObject',
                url: `${siteUrl}/apple-touch-icon.png`,
                width: 180,
                height: 180,
              },
            },
          })
        }

        const extraLd = `<script type="application/ld+json">${JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': extraGraph,
        })}</script>\n</head>`
        html = html.replace('</head>', extraLd)

        const outDir = path.join(distDir, meta.route.replace(/^\//, ''))
        fs.mkdirSync(outDir, { recursive: true })
        fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8')
      }

      const buildNoindexShell = (
        title: string,
        description: string,
        heading: string,
        bodyCopy: string
      ) =>
        baseHtml
          .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttr(title)}</title>`)
          .replace(
            /<meta name="description" content="[^"]*"\s*\/?>/,
            `<meta name="description" content="${escapeAttr(description)}" />`
          )
          .replace(
            /<meta name="robots" content="[^"]*"\s*\/?>/,
            '<meta name="robots" content="noindex, nofollow" />'
          )
          .replace(/\s*<link rel="canonical"[^>]*\/?>/gi, '')
          .replace(/\s*<link rel="alternate" hreflang="[^"]*"[^>]*\/?>/gi, '')
          .replace(/\s*<meta property="og:url"[^>]*\/?>/gi, '')
          .replace(
            /<meta property="og:title" content="[^"]*"\s*\/?>/,
            `<meta property="og:title" content="${escapeAttr(title)}" />`
          )
          .replace(
            /<meta property="og:description" content="[^"]*"\s*\/?>/,
            `<meta property="og:description" content="${escapeAttr(description)}" />`
          )
          .replace(
            /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
            `<meta name="twitter:title" content="${escapeAttr(title)}" />`
          )
          .replace(
            /<meta name="twitter:description" content="[^"]*"\s*\/?>/,
            `<meta name="twitter:description" content="${escapeAttr(description)}" />`
          )
          .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, '')
          .replace(/\s*<link rel="preload" as="image"[^>]*\/?>/gi, '')
          .replace(
            /<body>[\s\S]*?<\/body>/i,
            `<body>\n  <div id="root">\n    <main style="max-width:640px;margin:0 auto;padding:64px 24px;font-family:'DM Sans',system-ui,-apple-system,sans-serif;">\n      <h1>${escapeAttr(heading)}</h1>\n      <p>${escapeAttr(bodyCopy)}</p>\n    </main>\n  </div>\n</body>`
          )

      // Emit static 404.html with noindex, no canonical, no og:url, and no structured data
      fs.writeFileSync(
        path.join(distDir, '404.html'),
        buildNoindexShell(
          'Page Not Found | Pixel Arc Digital Innovations',
          'The page you requested could not be found.',
          'Page not found',
          'The page you requested does not exist or may have moved.'
        ),
        'utf8'
      )

      // Emit dedicated /admin/index.html with noindex, nofollow and no homepage metadata or schema
      const adminDir = path.join(distDir, 'admin')
      fs.mkdirSync(adminDir, { recursive: true })
      fs.writeFileSync(
        path.join(adminDir, 'index.html'),
        buildNoindexShell(
          'Admin Portal | Pixel Arc Digital Innovations',
          'Internal administration portal for Pixel Arc Digital Innovations.',
          'Admin Portal',
          'Sign in required to access the Pixel Arc Digital Innovations administration portal.'
        ),
        'utf8'
      )
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = (env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '')

  return {
    define: {
      __SITE_URL__: JSON.stringify(siteUrl),
    },
    plugins: [react(), tailwindcss(), prerenderRoutesPlugin(siteUrl)],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (
              id.includes('node_modules/react') ||
              id.includes('node_modules/react-dom') ||
              id.includes('node_modules/react-router')
            ) {
              return 'react-vendor'
            }
            if (id.includes('node_modules/gsap') || id.includes('node_modules/lenis')) {
              return 'motion-vendor'
            }
          },
        },
      },
    },
    server: {
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:3001',
          changeOrigin: false,
        },
        '/uploads': {
          target: 'http://127.0.0.1:3001',
          changeOrigin: false,
        },
      },
    },
  }
})
