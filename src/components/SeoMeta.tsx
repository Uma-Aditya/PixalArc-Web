import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const FALLBACK_BASE_URL = 'https://website-redesign-pixelarc-jfzs.vercel.app'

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
      'Pixel Arc connects AI agents, software engineering, branding, and growth into one dedicated pod built for lasting scale.',
    canonicalPath: '/',
  },
  '/about': {
    title: 'About Pixel Arc | Four Companies, One Front Door',
    description:
      'Meet Pixel Arc Digital Innovations, our operating philosophy, and the four-company ecosystem built across Hyderabad and Cape Town.',
    canonicalPath: '/about',
  },
  '/services': {
    title: 'Services | AI Agents, Engineering, Brand & Growth',
    description:
      'Explore six connected capabilities spanning AI automation, web and mobile engineering, branding, GEO/SEO discovery, and revenue systems.',
    canonicalPath: '/services',
  },
  '/work': {
    title: 'Selected Work | Pixel Arc Digital Innovations',
    description:
      'See how Pixel Arc builds brand identities, digital platforms, and scalable systems across 12 industries worldwide.',
    canonicalPath: '/work',
  },
  '/process': {
    title: 'Our Process | Connected Pods from Day 1 to Day 365',
    description:
      'Discover how our dedicated 5 to 6 person pods architect, build, launch, and continuously optimise your digital systems.',
    canonicalPath: '/process',
  },
  '/blogs': {
    title: 'Blogs & Journal | Pixel Arc Digital Innovations',
    description:
      'Practical insights on AI automation, software engineering, GEO/AEO search visibility, brand craft, and connected sales growth.',
    canonicalPath: '/blogs',
  },
  '/blog': {
    title: 'Blogs & Journal | Pixel Arc Digital Innovations',
    description:
      'Practical insights on AI automation, software engineering, GEO/AEO search visibility, brand craft, and connected sales growth.',
    canonicalPath: '/blogs',
  },
  '/insights': {
    title: 'Blogs & Journal | Pixel Arc Digital Innovations',
    description:
      'Practical insights on AI automation, software engineering, GEO/AEO search visibility, brand craft, and connected sales growth.',
    canonicalPath: '/blogs',
  },
  '/contact': {
    title: 'Contact Pixel Arc | Start a Conversation Today',
    description:
      'Talk to our Hyderabad and Cape Town teams about AI automation, custom software engineering, branding, or growth systems.',
    canonicalPath: '/contact',
  },
  '/privacy': {
    title: 'Privacy Policy | Pixel Arc Digital Innovations',
    description:
      'Read how Pixel Arc Digital Innovations collects, protects, and handles personal information across our website and services.',
    canonicalPath: '/privacy',
  },
  '/terms': {
    title: 'Terms of Use | Pixel Arc Digital Innovations',
    description:
      'Review the terms and conditions governing the use of Pixel Arc Digital Innovations websites, content, and digital services.',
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
    const baseUrl =
      typeof window !== 'undefined' && window.location.origin.startsWith('http')
        ? window.location.origin
        : FALLBACK_BASE_URL

    if (!knownSeo && !isBlogPostRoute) {
      document.title = 'Page Not Found | Pixel Arc Digital Innovations'
      setMetaTag('name', 'robots', 'noindex, nofollow')
      setMetaTag('name', 'description', 'The page you requested could not be found.')
      document.getElementById('pixelarc-breadcrumb-jsonld')?.remove()
      document.documentElement.removeAttribute('data-route')
      return
    }

    const seo = knownSeo || ROUTE_SEO['/blogs']
    const fullUrl = `${baseUrl}${seo.canonicalPath}`

    document.title = seo.title
    setMetaTag('name', 'description', seo.description)
    setMetaTag('name', 'robots', seo.robots || 'index, follow')
    setMetaTag('property', 'og:title', seo.title)
    setMetaTag('property', 'og:description', seo.description)
    setMetaTag('property', 'og:url', fullUrl)
    setMetaTag('name', 'twitter:title', seo.title)
    setMetaTag('name', 'twitter:description', seo.description)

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

    // Dynamic BreadcrumbList JSON-LD on inner routes (skips /admin and /blogs/:slug which sets its own)
    const bcId = 'pixelarc-breadcrumb-jsonld'
    const existingBc = document.getElementById(bcId)
    if (pathname === '/' || pathname === '/admin' || pathname.startsWith('/blogs/')) {
      existingBc?.remove()
      return
    }
    const labelMap: Record<string, string> = {
      '/about': 'About',
      '/services': 'Services',
      '/work': 'Work',
      '/process': 'Process',
      '/blogs': 'Blogs',
      '/blog': 'Blogs',
      '/insights': 'Blogs',
      '/contact': 'Contact',
      '/privacy': 'Privacy Policy',
      '/terms': 'Terms of Use',
    }
    const label = labelMap[pathname]
    if (!label) {
      existingBc?.remove()
      return
    }
    const bcScript = (existingBc as HTMLScriptElement | null) || document.createElement('script')
    bcScript.id = bcId
    bcScript.type = 'application/ld+json'
    bcScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
        { '@type': 'ListItem', position: 2, name: label, item: fullUrl },
      ],
    })
    if (!existingBc) document.head.appendChild(bcScript)
  }, [pathname])

  return null
}
