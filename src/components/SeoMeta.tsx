import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { buildRouteJsonLd, getRouteSeo } from '../data/seoRoutes'
import { SITE_URL } from '../lib/siteConfig'

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let tag = document.querySelector(`meta[${attr}="${key}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attr, key)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

function setLinkTag(rel: string, href: string) {
  let tag = document.querySelector(`link[rel="${rel}"]`)
  if (!tag) {
    tag = document.createElement('link')
    tag.setAttribute('rel', rel)
    document.head.appendChild(tag)
  }
  tag.setAttribute('href', href)
}

export function SeoMeta() {
  const { pathname } = useLocation()

  useEffect(() => {
    const cleanPath = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/'
    const isAdminRoute = cleanPath === '/admin' || cleanPath.startsWith('/admin/')
    const isPreviewHost =
      typeof window !== 'undefined' && window.location.hostname.endsWith('.vercel.app')
    const baseUrl = SITE_URL

    const removeIndexableTags = () => {
      document.querySelector('link[rel="canonical"]')?.remove()
      document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove())
      document.querySelector('meta[property="og:url"]')?.remove()
      document.querySelectorAll('script[type="application/ld+json"]').forEach((el) => el.remove())
    }

    // Remove redundant en-IN / en-ZA hreflang alternates if present
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove())

    if (isAdminRoute) {
      const title = 'Admin Portal | Pixel Arc Digital Innovations'
      const desc = 'Internal administration portal for Pixel Arc Digital Innovations.'
      document.title = title
      setMetaTag('name', 'robots', 'noindex, nofollow')
      setMetaTag('name', 'description', desc)
      setMetaTag('property', 'og:type', 'website')
      setMetaTag('property', 'og:title', title)
      setMetaTag('property', 'og:description', desc)
      setMetaTag('name', 'twitter:title', title)
      setMetaTag('name', 'twitter:description', desc)
      removeIndexableTags()
      document.documentElement.removeAttribute('data-route')
      return
    }

    const entry = getRouteSeo(cleanPath)

    if (!entry) {
      const title = 'Page Not Found | Pixel Arc Digital Innovations'
      const desc = 'The page you requested could not be found.'
      document.title = title
      setMetaTag('name', 'robots', 'noindex, nofollow')
      setMetaTag('name', 'description', desc)
      setMetaTag('property', 'og:type', 'website')
      setMetaTag('property', 'og:title', title)
      setMetaTag('property', 'og:description', desc)
      setMetaTag('name', 'twitter:title', title)
      setMetaTag('name', 'twitter:description', desc)
      removeIndexableTags()
      document.documentElement.removeAttribute('data-route')
      return
    }

    const fullUrl = `${baseUrl}${entry.route}`
    const fullImage = `${baseUrl}${entry.ogImage}`
    const robotsValue = isPreviewHost ? 'noindex, nofollow' : entry.robots || 'index, follow'

    document.title = entry.title
    setMetaTag('name', 'description', entry.description)
    setMetaTag('name', 'robots', robotsValue)

    setMetaTag('property', 'og:type', entry.ogType)
    setMetaTag('property', 'og:title', entry.title)
    setMetaTag('property', 'og:description', entry.description)
    setMetaTag('property', 'og:url', fullUrl)
    setMetaTag('property', 'og:image', fullImage)
    setMetaTag('property', 'og:image:secure_url', fullImage)
    setMetaTag('property', 'og:image:type', 'image/jpeg')
    setMetaTag('property', 'og:image:width', String(entry.ogImageWidth))
    setMetaTag('property', 'og:image:height', String(entry.ogImageHeight))
    setMetaTag('property', 'og:image:alt', entry.ogImageAlt)

    setMetaTag('name', 'twitter:card', 'summary_large_image')
    setMetaTag('name', 'twitter:title', entry.title)
    setMetaTag('name', 'twitter:description', entry.description)
    setMetaTag('name', 'twitter:image', fullImage)
    setMetaTag('name', 'twitter:image:alt', entry.ogImageAlt)

    setLinkTag('canonical', fullUrl)

    if (cleanPath === '/') {
      document.documentElement.setAttribute('data-route', '/')
    } else {
      document.documentElement.removeAttribute('data-route')
    }

    // Replace/update the SINGLE JSON-LD script block (prevents duplicates after hydration)
    const jsonLdData = JSON.stringify(buildRouteJsonLd(entry, baseUrl))
    const allLd = document.querySelectorAll('script[type="application/ld+json"]')
    let primaryLd = document.getElementById('pixelarc-jsonld') as HTMLScriptElement | null
    allLd.forEach((el) => {
      if (el !== primaryLd) el.remove()
    })
    if (!primaryLd) {
      primaryLd = document.createElement('script')
      primaryLd.id = 'pixelarc-jsonld'
      primaryLd.type = 'application/ld+json'
      document.head.appendChild(primaryLd)
    }
    if (primaryLd.textContent !== jsonLdData) {
      primaryLd.textContent = jsonLdData
    }
  }, [pathname])

  return null
}
