import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { SITE_URL } from '../lib/siteConfig'

interface RouteSeo {
  title: string
  description: string
  canonicalPath: string
  robots?: string
}

const ROUTE_SEO: Record<string, RouteSeo> = {
  '/': {
    title: 'Pixel Arc Digital | AI, Engineering & Growth Studio',
    description:
      'Pixel Arc connects AI agents, software engineering, branding, GEO/SEO discovery, and revenue systems into one dedicated pod built for day-365 scale.',
    canonicalPath: '/',
  },
  '/about': {
    title: 'About Pixel Arc | Four Companies, One Front Door',
    description:
      'Meet Pixel Arc Digital Innovations, our day-365 engineering philosophy, and the four-company ecosystem operating across Hyderabad and Cape Town.',
    canonicalPath: '/about',
  },
  '/services': {
    title: 'Services | AI Agents, Engineering, Brand & Growth',
    description:
      'Explore six connected capabilities spanning AI automation, full-stack software engineering, brand identity, GEO/SEO discovery, and revenue systems.',
    canonicalPath: '/services',
  },
  '/work': {
    title: 'Selected Work | Pixel Arc Digital Innovations',
    description:
      'See how Pixel Arc builds brand identities, digital platforms, and scalable enterprise systems for clients across 12+ industries worldwide.',
    canonicalPath: '/work',
  },
  '/process': {
    title: 'Our Process | Connected Pods from Day 1 to Day 365',
    description:
      'Discover how our dedicated 5 to 6 person pods architect, build, launch, and continuously optimise your digital systems from day one to day 365.',
    canonicalPath: '/process',
  },
  '/blogs': {
    title: 'Blogs & Journal | Pixel Arc Digital Innovations',
    description:
      'Practical insights on AI automation, software engineering, GEO/AEO search visibility, durable design systems, and connected B2B sales growth.',
    canonicalPath: '/blogs',
  },
  '/contact': {
    title: 'Contact Pixel Arc | Start a Conversation Today',
    description:
      'Talk to our Hyderabad and Cape Town teams about AI automation, custom software engineering, brand identity, or connected digital growth systems.',
    canonicalPath: '/contact',
  },
  '/privacy': {
    title: 'Privacy Policy | Pixel Arc Digital Innovations',
    description:
      'Read how Pixel Arc Digital Innovations collects, protects, uses, and retains personal information across our website, forms, and digital services.',
    canonicalPath: '/privacy',
  },
  '/terms': {
    title: 'Terms of Use | Pixel Arc Digital Innovations',
    description:
      'Review the terms and conditions governing access to and use of Pixel Arc Digital Innovations websites, editorial content, and digital services.',
    canonicalPath: '/terms',
  },
  '/admin': {
    title: 'Admin Portal | Pixel Arc Digital Innovations',
    description: 'Internal administration portal for Pixel Arc Digital Innovations.',
    canonicalPath: '/admin',
    robots: 'noindex, nofollow',
  },
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let tag = document.querySelector(`meta[${attr}="${key}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attr, key)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

function setLinkTag(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`
  let tag = document.querySelector(selector)
  if (!tag) {
    tag = document.createElement('link')
    tag.setAttribute('rel', rel)
    if (hreflang) tag.setAttribute('hreflang', hreflang)
    document.head.appendChild(tag)
  }
  tag.setAttribute('href', href)
}

export function SeoMeta() {
  const { pathname } = useLocation()

  useEffect(() => {
    const knownSeo = ROUTE_SEO[pathname]
    const isBlogPostRoute = pathname.startsWith('/blogs/')
    const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/')
    const baseUrl = SITE_URL
    const defaultOgImage = `${baseUrl}/images/hero-studio.jpg`
    const defaultOgAlt = 'Pixel Arc engineers and designers collaborating in the studio'

    const removeIndexableTags = () => {
      document.querySelector('link[rel="canonical"]')?.remove()
      document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove())
      document.querySelector('meta[property="og:url"]')?.remove()
      document.getElementById('pixelarc-breadcrumb-jsonld')?.remove()
    }

    if (!knownSeo && !isBlogPostRoute) {
      document.title = 'Page Not Found | Pixel Arc Digital Innovations'
      setMetaTag('name', 'robots', 'noindex, nofollow')
      setMetaTag('name', 'description', 'The page you requested could not be found.')
      setMetaTag('property', 'og:type', 'website')
      setMetaTag('property', 'og:title', 'Page Not Found | Pixel Arc Digital Innovations')
      setMetaTag('property', 'og:description', 'The page you requested could not be found.')
      setMetaTag('name', 'twitter:title', 'Page Not Found | Pixel Arc Digital Innovations')
      setMetaTag('name', 'twitter:description', 'The page you requested could not be found.')
      removeIndexableTags()
      document.documentElement.removeAttribute('data-route')
      return
    }

    const seo = knownSeo || ROUTE_SEO['/blogs']
    const fullUrl = `${baseUrl}${seo.canonicalPath}`
    const robotsValue = isAdminRoute ? 'noindex, nofollow' : seo.robots || 'index, follow'

    document.title = seo.title
    setMetaTag('name', 'description', seo.description)
    setMetaTag('name', 'robots', robotsValue)
    setMetaTag('property', 'og:type', isBlogPostRoute ? 'article' : 'website')
    setMetaTag('property', 'og:title', seo.title)
    setMetaTag('property', 'og:description', seo.description)
    setMetaTag('property', 'og:image', defaultOgImage)
    setMetaTag('property', 'og:image:secure_url', defaultOgImage)
    setMetaTag('property', 'og:image:type', 'image/jpeg')
    setMetaTag('property', 'og:image:width', '1344')
    setMetaTag('property', 'og:image:height', '756')
    setMetaTag('property', 'og:image:alt', defaultOgAlt)
    setMetaTag('name', 'twitter:title', seo.title)
    setMetaTag('name', 'twitter:description', seo.description)
    setMetaTag('name', 'twitter:image', defaultOgImage)
    setMetaTag('name', 'twitter:image:alt', defaultOgAlt)

    if (isAdminRoute) {
      removeIndexableTags()
      document.documentElement.removeAttribute('data-route')
      return
    }

    setMetaTag('property', 'og:url', fullUrl)
    setLinkTag('canonical', fullUrl)
    setLinkTag('alternate', fullUrl, 'en')
    setLinkTag('alternate', fullUrl, 'en-IN')
    setLinkTag('alternate', fullUrl, 'en-ZA')
    setLinkTag('alternate', fullUrl, 'x-default')

    if (pathname === '/') {
      document.documentElement.setAttribute('data-route', '/')
    } else {
      document.documentElement.removeAttribute('data-route')
    }

    // Dynamic WebPage + BreadcrumbList (+ Service on /services) JSON-LD on inner routes
    const bcId = 'pixelarc-breadcrumb-jsonld'
    const existingBc = document.getElementById(bcId)
    if (pathname === '/' || pathname.startsWith('/blogs/')) {
      existingBc?.remove()
      return
    }
    const labelMap: Record<string, string> = {
      '/about': 'About',
      '/services': 'Services',
      '/work': 'Work',
      '/process': 'Process',
      '/blogs': 'Blogs',
      '/contact': 'Contact',
      '/privacy': 'Privacy Policy',
      '/terms': 'Terms of Use',
    }
    const label = labelMap[pathname]
    if (!label) {
      existingBc?.remove()
      return
    }
    const graph: Record<string, unknown>[] = [
      {
        '@type': 'WebPage',
        '@id': `${fullUrl}#webpage`,
        url: fullUrl,
        name: seo.title,
        description: seo.description,
        isPartOf: { '@id': `${baseUrl}/#website` },
        about: { '@id': `${baseUrl}/#organization` },
        inLanguage: 'en',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
          { '@type': 'ListItem', position: 2, name: label, item: fullUrl },
        ],
      },
    ]
    if (pathname === '/services') {
      graph.push({
        '@type': 'Service',
        '@id': `${fullUrl}#service`,
        name: 'AI, Software Engineering, Branding & Growth Services',
        serviceType: 'Digital Transformation & Engineering',
        provider: { '@id': `${baseUrl}/#organization` },
        areaServed: ['India', 'South Africa'],
        url: fullUrl,
      })
    }
    const bcScript = (existingBc as HTMLScriptElement | null) || document.createElement('script')
    bcScript.id = bcId
    bcScript.type = 'application/ld+json'
    bcScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    })
    if (!existingBc) document.head.appendChild(bcScript)
  }, [pathname])

  return null
}
