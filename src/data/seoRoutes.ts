import { BLOG_POSTS, FAQ_ITEMS, SERVICES_LIST, SITE_INFO } from './pixelarcData'

export interface RouteSeoEntry {
  route: string
  title: string
  description: string
  breadcrumbName?: string
  ogType: 'website' | 'article'
  ogImage: string
  ogImageWidth: number
  ogImageHeight: number
  ogImageAlt: string
  lastmod: string
  changefreq: 'weekly' | 'monthly' | 'yearly'
  priority: string
  robots?: string
  article?: {
    headline: string
    datePublished: string
    dateModified?: string
    coverImage: string
  }
}

const DEFAULT_OG_IMAGE = '/images/og-home.jpg'
const DEFAULT_OG_ALT = 'Pixel Arc engineers and designers collaborating in the studio'

// Existing verified publish dates from the repository (update dateModified when an article is revised)
const BLOG_SEO_EXTRAS: Record<
  string,
  {
    title: string
    description: string
    ogImage: string
    datePublished: string
    // TODO: Set distinct dateModified whenever an article's copy is revised
    dateModified?: string
  }
> = {
  'website-launch-is-only-the-beginning': {
    title: 'Why a website launch is only the beginning | Pixel Arc',
    description:
      'A site is the start of the work, not the end. Learn how discovery, enquiry and follow-up connect to turn traffic into pipeline.',
    ogImage: '/images/og-website-launch.jpg',
    datePublished: '2026-12-01',
    dateModified: '2026-12-01',
  },
  'making-your-business-visible-in-ai-answers': {
    title: 'Making your business visible in AI answers | Pixel Arc',
    description:
      'How buyers find businesses across search and AI assistants, and how clear structure, schema, and authority earn citations.',
    ogImage: '/images/og-ai-answers.jpg',
    datePublished: '2026-12-01',
    dateModified: '2026-12-01',
  },
  'from-enquiry-to-customer': {
    title: 'Connecting your sales process end to end | Pixel Arc',
    description:
      'See where enquiries go cold between contact form and conversation, and how connected CRM routing and WhatsApp flows help teams close faster.',
    ogImage: '/images/og-enquiry-crm.jpg',
    datePublished: '2026-12-01',
    dateModified: '2026-12-01',
  },
  'design-systems-that-survive-handoff': {
    title: 'Design systems that survive handoff | Pixel Arc',
    description:
      'Why static brand guidelines collect dust, and how shared design tokens and WCAG checks keep product and marketing aligned.',
    ogImage: '/images/og-design-systems.jpg',
    datePublished: '2026-11-28',
    dateModified: '2026-11-28',
  },
  'practical-ai-automation-without-black-box-risk': {
    title: 'Practical AI automation without risk | Pixel Arc',
    description:
      'Learn how operations teams deploy human-in-the-loop document triage and RAG lookup with strict data boundaries and measurable time savings.',
    ogImage: '/images/og-ai-automation.jpg',
    datePublished: '2026-11-24',
    dateModified: '2026-11-24',
  },
  'replacing-fragile-spreadsheets': {
    title: 'Replacing fragile spreadsheets safely | Pixel Arc',
    description:
      'A phased parallel-run approach to migrating billing, dispatch and inventory off legacy tools without halting operations.',
    ogImage: '/images/og-home.jpg',
    datePublished: '2026-11-19',
    dateModified: '2026-11-19',
  },
}

const STATIC_PAGE_ROUTES: RouteSeoEntry[] = [
  {
    route: '/',
    title: 'Pixel Arc Digital | AI, Engineering & Growth Studio',
    description:
      'Pixel Arc connects AI agents, software engineering, branding, and growth into one dedicated pod built for lasting scale.',
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: DEFAULT_OG_ALT,
    lastmod: '2026-12-23',
    changefreq: 'weekly',
    priority: '1.0',
  },
  {
    route: '/about',
    title: 'About Pixel Arc | Four Companies, One Front Door',
    description:
      'Meet Pixel Arc Digital Innovations, our operating philosophy, and the four-company ecosystem built across Hyderabad and Cape Town.',
    breadcrumbName: 'About',
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: DEFAULT_OG_ALT,
    lastmod: '2026-12-23',
    changefreq: 'monthly',
    priority: '0.9',
  },
  {
    route: '/services',
    title: 'Services | AI Agents, Engineering & Growth | Pixel Arc',
    description:
      'Explore six connected capabilities spanning AI automation, web and mobile engineering, branding, GEO/SEO discovery, and revenue systems.',
    breadcrumbName: 'Services',
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: DEFAULT_OG_ALT,
    lastmod: '2026-12-23',
    changefreq: 'monthly',
    priority: '0.9',
  },
  {
    route: '/work',
    title: 'Selected Work Across 12 Industries | Pixel Arc',
    description:
      'Explore selected Pixel Arc engagements across branding, web platforms, and enterprise systems in 12 industries across India and South Africa.',
    breadcrumbName: 'Work',
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: DEFAULT_OG_ALT,
    lastmod: '2026-12-23',
    changefreq: 'monthly',
    priority: '0.8',
  },
  {
    route: '/process',
    title: 'Our Process | Day 1 to Day 365 Pods | Pixel Arc',
    description:
      'Discover how our dedicated 5 to 6 person pods architect, build, switch over, and continuously optimise your digital systems from day one to day 365.',
    breadcrumbName: 'Process',
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: DEFAULT_OG_ALT,
    lastmod: '2026-12-23',
    changefreq: 'monthly',
    priority: '0.8',
  },
  {
    route: '/blogs',
    title: 'Blogs & Journal | Pixel Arc Digital',
    description:
      'Practical insights on AI automation, software engineering, GEO/AEO search visibility, brand craft, and connected sales growth.',
    breadcrumbName: 'Blogs',
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: DEFAULT_OG_ALT,
    lastmod: '2026-12-23',
    changefreq: 'weekly',
    priority: '0.9',
  },
  {
    route: '/contact',
    title: 'Contact Pixel Arc | Start a Conversation',
    description:
      'Talk to our Hyderabad and Cape Town teams about AI automation, custom software engineering, branding, or growth systems.',
    breadcrumbName: 'Contact',
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: DEFAULT_OG_ALT,
    lastmod: '2026-12-23',
    changefreq: 'monthly',
    priority: '0.8',
  },
  {
    route: '/privacy',
    title: 'Privacy Policy | Pixel Arc Digital',
    description:
      'Read how Pixel Arc Digital Innovations collects, protects, and handles personal information across our website and services.',
    breadcrumbName: 'Privacy Policy',
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: DEFAULT_OG_ALT,
    lastmod: '2026-12-23',
    changefreq: 'yearly',
    priority: '0.3',
  },
  {
    route: '/terms',
    title: 'Terms of Use | Pixel Arc Digital',
    description:
      'Review the terms and conditions governing the use of Pixel Arc Digital Innovations websites, content, and digital services.',
    breadcrumbName: 'Terms of Use',
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: DEFAULT_OG_ALT,
    lastmod: '2026-12-23',
    changefreq: 'yearly',
    priority: '0.3',
  },
]

const BLOG_PAGE_ROUTES: RouteSeoEntry[] = BLOG_POSTS.map((post) => {
  const extra = BLOG_SEO_EXTRAS[post.slug]
  const datePublished = extra?.datePublished || '2026-12-01'
  return {
    route: `/blogs/${post.slug}`,
    title: extra?.title || `${post.title} | Pixel Arc`,
    description: extra?.description || post.excerpt.slice(0, 155),
    breadcrumbName: post.title,
    ogType: 'article',
    ogImage: extra?.ogImage || DEFAULT_OG_IMAGE,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: post.title,
    lastmod: extra?.dateModified || datePublished,
    changefreq: 'monthly',
    priority: '0.7',
    article: {
      headline: post.title,
      datePublished,
      dateModified: extra?.dateModified,
      coverImage: extra?.ogImage || DEFAULT_OG_IMAGE,
    },
  }
})

export const PUBLIC_ROUTES: RouteSeoEntry[] = [...STATIC_PAGE_ROUTES, ...BLOG_PAGE_ROUTES]

export const ROUTE_SEO_MAP: Record<string, RouteSeoEntry> = Object.fromEntries(
  PUBLIC_ROUTES.map((entry) => [entry.route, entry])
)

export function getRouteSeo(pathname: string): RouteSeoEntry | null {
  const clean = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/'
  return ROUTE_SEO_MAP[clean] || null
}

/**
 * Single JSON-LD @graph builder shared by static prerendering and client hydration.
 * - Organization + WebSite appear site-wide on public indexable pages.
 * - ProfessionalService appears only on / and /services (where services are shown).
 * - FAQPage appears only on / (where the FAQ section is visible).
 * - BreadcrumbList appears on inner public pages.
 * - BlogPosting appears only on /blogs/:slug.
 */
export function buildRouteJsonLd(entry: RouteSeoEntry, siteUrl: string) {
  const base = siteUrl.replace(/\/+$/, '')
  const pageUrl = `${base}${entry.route}`
  const isBlogPost = entry.route.startsWith('/blogs/')

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': `${base}/#organization`,
      name: SITE_INFO.fullBrand,
      alternateName: 'Pixel Arc',
      url: `${base}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${base}/apple-touch-icon.png`,
        width: 180,
        height: 180,
      },
      image: `${base}${DEFAULT_OG_IMAGE}`,
      description:
        'Pixel Arc connects AI agents, software engineering, branding, discovery, and revenue systems into one dedicated pod built for lasting scale.',
      email: SITE_INFO.email,
      telephone: '+917993338071',
      address: [
        {
          '@type': 'PostalAddress',
          // TODO: Verify exact Hyderabad street address & postalCode before production launch
          streetAddress: 'Jayabheri Silicon Towers, Hitech City',
          addressLocality: 'Hyderabad',
          addressRegion: 'Telangana',
          postalCode: '500081',
          addressCountry: 'IN',
        },
        {
          '@type': 'PostalAddress',
          // TODO: Add verified Cape Town streetAddress & postalCode when confirmed
          addressLocality: 'Cape Town',
          addressRegion: 'Western Cape',
          addressCountry: 'ZA',
        },
      ],
      sameAs: [SITE_INFO.linkedin, SITE_INFO.instagram, SITE_INFO.x, SITE_INFO.facebook],
    },
    {
      '@type': 'WebSite',
      '@id': `${base}/#website`,
      url: `${base}/`,
      name: SITE_INFO.fullBrand,
      publisher: { '@id': `${base}/#organization` },
      inLanguage: 'en',
    },
  ]

  if (entry.route === '/' || entry.route === '/services') {
    graph.push({
      '@type': 'ProfessionalService',
      '@id': `${base}/#service`,
      name: SITE_INFO.fullBrand,
      url: `${base}/services`,
      image: `${base}${DEFAULT_OG_IMAGE}`,
      telephone: '+917993338071',
      email: SITE_INFO.email,
      areaServed: [
        { '@type': 'Country', name: 'India' },
        { '@type': 'Country', name: 'South Africa' },
      ],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Digital Innovation Services',
        itemListElement: SERVICES_LIST.map((svc) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: svc.label,
            description: svc.summary,
          },
        })),
      },
    })
  }

  if (entry.route === '/') {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: FAQ_ITEMS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    })
  }

  if (entry.route !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: isBlogPost
        ? [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/` },
            { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${base}/blogs` },
            {
              '@type': 'ListItem',
              position: 3,
              name: entry.breadcrumbName || entry.title,
              item: pageUrl,
            },
          ]
        : [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: entry.breadcrumbName || entry.title,
              item: pageUrl,
            },
          ],
    })
  }

  if (entry.article) {
    const posting: Record<string, unknown> = {
      '@type': 'BlogPosting',
      headline: entry.article.headline,
      description: entry.description,
      url: pageUrl,
      mainEntityOfPage: pageUrl,
      datePublished: entry.article.datePublished,
      image: `${base}${entry.article.coverImage}`,
      author: {
        '@type': 'Organization',
        name: SITE_INFO.fullBrand,
        url: `${base}/`,
      },
      publisher: {
        '@type': 'Organization',
        name: SITE_INFO.fullBrand,
        logo: {
          '@type': 'ImageObject',
          url: `${base}/apple-touch-icon.png`,
          width: 180,
          height: 180,
        },
      },
    }
    if (entry.article.dateModified) {
      posting.dateModified = entry.article.dateModified
    }
    graph.push(posting)
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  }
}

export function getBlogSeoDate(slug: string): string {
  return BLOG_SEO_EXTRAS[slug]?.datePublished || '2026-12-01'
}
