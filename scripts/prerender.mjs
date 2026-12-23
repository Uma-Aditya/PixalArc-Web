import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const distDir = path.join(rootDir, 'dist')
const ssrDir = path.join(rootDir, 'dist-ssr')
const publicDir = path.join(rootDir, 'public')

const DEFAULT_SITE_URL = 'https://pixelarc.co.in'
const siteUrl = (process.env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '')
const isPreviewBuild = process.env.VERCEL_ENV === 'preview'
const buildTimestamp = new Date().toISOString()

function escapeAttr(val) {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function buildHeadTags(entry) {
  const fullUrl = `${siteUrl}${entry.route}`
  const fullImage = `${siteUrl}${entry.ogImage}`
  const safeTitle = escapeAttr(entry.title)
  const safeDesc = escapeAttr(entry.description)
  const safeAlt = escapeAttr(entry.ogImageAlt)

  const preloadHero =
    entry.route === '/'
      ? `\n  <link rel="preload" as="image" type="image/webp" href="/images/hero-studio.webp" imagesrcset="/images/hero-studio-640w.webp 640w, /images/hero-studio-960w.webp 960w, /images/hero-studio.webp 1344w" imagesizes="(max-width: 639px) 46vw, 34vw" fetchpriority="high" />`
      : ''

  return `  <link rel="canonical" href="${escapeAttr(fullUrl)}" />
  <meta property="og:type" content="${entry.ogType}" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content="${safeDesc}" />
  <meta property="og:url" content="${escapeAttr(fullUrl)}" />
  <meta property="og:image" content="${escapeAttr(fullImage)}" />
  <meta property="og:image:secure_url" content="${escapeAttr(fullImage)}" />
  <meta property="og:image:type" content="image/jpeg" />
  <meta property="og:image:width" content="${entry.ogImageWidth}" />
  <meta property="og:image:height" content="${entry.ogImageHeight}" />
  <meta property="og:image:alt" content="${safeAlt}" />
  <meta property="og:updated_time" content="${buildTimestamp}" />
  <meta name="twitter:title" content="${safeTitle}" />
  <meta name="twitter:description" content="${safeDesc}" />
  <meta name="twitter:image" content="${escapeAttr(fullImage)}" />
  <meta name="twitter:image:alt" content="${safeAlt}" />${preloadHero}`
}

function buildNoindexShell(template, title, description, heading, bodyCopy) {
  const safeTitle = escapeAttr(title)
  const safeDesc = escapeAttr(description)
  const fullImage = `${siteUrl}/images/og-home.jpg`
  const headTags = `  <meta property="og:type" content="website" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content="${safeDesc}" />
  <meta property="og:image" content="${escapeAttr(fullImage)}" />
  <meta name="twitter:title" content="${safeTitle}" />
  <meta name="twitter:description" content="${safeDesc}" />
  <meta name="twitter:image" content="${escapeAttr(fullImage)}" />`

  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(
      /<meta name="description" content="[^"]*"\s*\/?>/,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<meta name="robots" content="[^"]*"\s*\/?>/,
      '<meta name="robots" content="noindex, nofollow" />'
    )
    .replace('<!--ssr-head-->', headTags)
    .replace(
      '<div id="root"><!--ssr-html--></div>',
      `<div id="root">\n    <main style="max-width:640px;margin:0 auto;padding:64px 24px;font-family:'DM Sans',system-ui,-apple-system,sans-serif;">\n      <h1>${escapeAttr(heading)}</h1>\n      <p>${escapeAttr(bodyCopy)}</p>\n    </main>\n  </div>`
    )
}

function buildSitemapXml(routes) {
  const urls = routes
    .map(
      (r) => `  <url>
    <loc>${escapeAttr(siteUrl + r.route)}</loc>
    <lastmod>${r.lastmod}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
    )
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

async function main() {
  const templatePath = path.join(distDir, 'index.html')
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Missing built template at ${templatePath}`)
  }
  const template = fs.readFileSync(templatePath, 'utf8')

  const serverEntryUrl = pathToFileURL(path.join(ssrDir, 'entry-server.js')).href
  const { render, PUBLIC_ROUTES, buildRouteJsonLd } = await import(serverEntryUrl)

  console.log(`Prerendering ${PUBLIC_ROUTES.length} public routes with SITE_URL=${siteUrl}...`)

  for (const entry of PUBLIC_ROUTES) {
    const appHtml = render(entry.route)
    const jsonLd = JSON.stringify(buildRouteJsonLd(entry, siteUrl))
    const headTags = `${buildHeadTags(entry)}\n  <script id="pixelarc-jsonld" type="application/ld+json">${jsonLd}</script>`

    let html = template
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttr(entry.title)}</title>`)
      .replace(
        /<meta name="description" content="[^"]*"\s*\/?>/,
        `<meta name="description" content="${escapeAttr(entry.description)}" />`
      )
      .replace(
        /<meta name="robots" content="[^"]*"\s*\/?>/,
        `<meta name="robots" content="${isPreviewBuild ? 'noindex, nofollow' : entry.robots || 'index, follow'}" />`
      )
      .replace('<!--ssr-head-->', headTags)
      .replace(
        '<div id="root"><!--ssr-html--></div>',
        `<div id="root" data-ssr="1">${appHtml}</div>`
      )

    if (entry.route === '/') {
      html = html.replace('<html lang="en">', '<html lang="en" data-route="/">')
      fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf8')
    } else {
      const outDir = path.join(distDir, entry.route.replace(/^\//, ''))
      fs.mkdirSync(outDir, { recursive: true })
      fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8')
    }
    console.log(`  rendered ${entry.route} (${Buffer.byteLength(html, 'utf8')} bytes)`)
  }

  // Generate sitemap.xml from the exact same PUBLIC_ROUTES list
  const sitemapXml = buildSitemapXml(PUBLIC_ROUTES)
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8')

  // Align robots.txt & llms.txt with SITE_URL
  for (const fileName of ['robots.txt', 'llms.txt']) {
    const srcFile = path.join(publicDir, fileName)
    if (fs.existsSync(srcFile)) {
      const content = fs.readFileSync(srcFile, 'utf8').replaceAll(DEFAULT_SITE_URL, siteUrl)
      fs.writeFileSync(path.join(distDir, fileName), content, 'utf8')
    }
  }

  // Emit clean noindex shells for 404.html and /admin/index.html
  fs.writeFileSync(
    path.join(distDir, '404.html'),
    buildNoindexShell(
      template,
      'Page Not Found | Pixel Arc Digital Innovations',
      'The page you requested could not be found.',
      'Page not found',
      'The page you requested does not exist or may have moved.'
    ),
    'utf8'
  )

  const adminDir = path.join(distDir, 'admin')
  fs.mkdirSync(adminDir, { recursive: true })
  fs.writeFileSync(
    path.join(adminDir, 'index.html'),
    buildNoindexShell(
      template,
      'Admin Portal | Pixel Arc Digital Innovations',
      'Internal administration portal for Pixel Arc Digital Innovations.',
      'Admin Portal',
      'Sign in required to access the Pixel Arc Digital Innovations administration portal.'
    ),
    'utf8'
  )

  // Clean up temporary SSR bundle directory
  fs.rmSync(ssrDir, { recursive: true, force: true })
  console.log('Prerender complete. sitemap.xml, 404.html, and admin/index.html emitted.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
