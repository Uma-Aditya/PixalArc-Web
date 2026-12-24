import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { MainButton } from '../components/MainButton'
import { NotFoundPage } from './NotFoundPage'
import { BLOG_POSTS, type BlogPost } from '../data/pixelarcData'
import {
  adminApi,
  type BlogCategory,
  type BlogSubheading,
  type UploadedImage,
} from '../lib/adminApi'
import { sanitizeHtml } from '../lib/sanitizeHtml'
import { SITE_URL } from '../lib/siteConfig'

interface DisplayBlogPost extends Omit<BlogPost, 'categoryKey'> {
  categoryKey: string
  categories?: BlogCategory[]
  introduction?: string
  conclusion?: string
  subheadings?: BlogSubheading[]
  contentHtml?: string
  images?: UploadedImage[]
}

function toIsoDate(value?: string): string {
  if (!value) return '2026-12-01'
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10)
  const parsed = Date.parse(value)
  if (!Number.isNaN(parsed)) return new Date(parsed).toISOString().slice(0, 10)
  return '2026-12-01'
}

interface BlogPageProps {
  onHeaderStateChange: (visible: boolean, isDark: boolean, activeSection?: string) => void
}

const PAGE_SIZE_OPTIONS = [5, 10, 15] as const

function buildPageNumbers(currentPage: number, totalPages: number): (number | 'ellipsis')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }
  const pages: (number | 'ellipsis')[] = [1]
  if (currentPage > 3) pages.push('ellipsis')
  const start = Math.max(2, currentPage - 1)
  const end = Math.min(totalPages - 1, currentPage + 1)
  for (let i = start; i <= end; i += 1) {
    pages.push(i)
  }
  if (currentPage < totalPages - 2) pages.push('ellipsis')
  pages.push(totalPages)
  return pages
}

export function BlogPage({ onHeaderStateChange }: BlogPageProps) {
  const { slug: routeSlug } = useParams<{ slug?: string }>()
  const navigate = useNavigate()
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [categories, setCategories] = useState<BlogCategory[]>([])
  const [posts, setPosts] = useState<DisplayBlogPost[]>(BLOG_POSTS)
  const [postsLoaded, setPostsLoaded] = useState(false)

  const activePost = useMemo(() => {
    if (!routeSlug) return null
    return posts.find((p) => p.slug === routeSlug) || null
  }, [posts, routeSlug])

  const [currentPage, setCurrentPage] = useState(1)
  const [perPage, setPerPage] = useState<(typeof PAGE_SIZE_OPTIONS)[number]>(5)

  const listingTopRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    onHeaderStateChange(true, false, 'blogs')
  }, [onHeaderStateChange])

  useEffect(() => {
    let active = true
    Promise.allSettled([adminApi.listPublicBlogs(), adminApi.listPublicCategories()]).then(
      ([blogsResult, catsResult]) => {
        if (!active) return
        if (blogsResult.status === 'fulfilled') {
          const mapped: DisplayBlogPost[] = blogsResult.value.blogs.map((b) => ({
            id: b.id,
            slug: b.slug,
            categoryKey: b.categoryKey,
            categoryLabel: b.categoryLabel,
            categories: b.categories || [],
            date: b.date,
            readTime: b.readTime,
            title: b.title,
            excerpt: b.excerpt,
            introduction: b.introduction,
            conclusion: b.conclusion,
            subheadings: b.subheadings,
            image: b.image,
            body: [],
            contentHtml: b.contentHtml,
            images: b.images,
          }))
          setPosts(mapped)
        }
        if (catsResult.status === 'fulfilled') {
          setCategories(catsResult.value.categories)
        }
        setPostsLoaded(true)
      }
    )
    return () => {
      active = false
    }
  }, [])

  // Update per-article SEO metadata + WebPage, BlogPosting & BreadcrumbList JSON-LD on /blogs/:slug
  useEffect(() => {
    const schemaId = 'pixelarc-blogposting-jsonld'
    const existing = document.getElementById(schemaId)
    if (!activePost) {
      existing?.remove()
      return
    }
    const baseUrl = SITE_URL
    const postUrl = `${baseUrl}/blogs/${activePost.slug}`
    const imageUrl = activePost.image.startsWith('http')
      ? activePost.image
      : `${baseUrl}${activePost.image}`
    const title = `${activePost.title} | Pixel Arc`
    const desc = (activePost.seoDescription || activePost.excerpt || activePost.title).slice(0, 160)
    const datePublished = activePost.publishedIso || toIsoDate(activePost.date)
    const dateModified = activePost.updatedIso || toIsoDate(activePost.updatedDate) || datePublished
    const authorName = activePost.author || 'Pixel Arc Digital Innovations'

    document.title = title
    const setMeta = (attr: 'name' | 'property', key: string, value: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`)
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute(attr, key)
        document.head.appendChild(el)
      }
      el.setAttribute('content', value)
    }
    setMeta('name', 'description', desc)
    setMeta('name', 'robots', 'index, follow')
    setMeta('property', 'og:type', 'article')
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', desc)
    setMeta('property', 'og:url', postUrl)
    setMeta('property', 'og:image', imageUrl)
    setMeta('property', 'og:image:secure_url', imageUrl)
    setMeta('property', 'og:image:type', imageUrl.endsWith('.webp') ? 'image/webp' : 'image/jpeg')
    setMeta('property', 'og:image:width', '1344')
    setMeta('property', 'og:image:height', '756')
    setMeta('property', 'og:image:alt', activePost.title)
    setMeta('name', 'twitter:title', title)
    setMeta('name', 'twitter:description', desc)
    setMeta('name', 'twitter:image', imageUrl)
    setMeta('name', 'twitter:image:alt', activePost.title)

    const canonical = document.querySelector('link[rel="canonical"]')
    if (canonical) canonical.setAttribute('href', postUrl)
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => {
      el.setAttribute('href', postUrl)
    })

    const script = (existing as HTMLScriptElement | null) || document.createElement('script')
    script.id = schemaId
    script.type = 'application/ld+json'
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${postUrl}#webpage`,
          url: postUrl,
          name: title,
          description: desc,
          isPartOf: { '@id': `${baseUrl}/#website` },
          inLanguage: 'en',
        },
        {
          '@type': 'BlogPosting',
          '@id': `${postUrl}#article`,
          headline: activePost.title,
          description: desc,
          image: imageUrl,
          url: postUrl,
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': postUrl,
          },
          datePublished,
          dateModified,
          author: {
            '@type': 'Organization',
            name: authorName,
            url: `${baseUrl}/`,
          },
          publisher: {
            '@type': 'Organization',
            name: 'Pixel Arc Digital Innovations',
            url: `${baseUrl}/`,
            logo: {
              '@type': 'ImageObject',
              url: `${baseUrl}/apple-touch-icon.png`,
              width: 180,
              height: 180,
            },
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
            { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${baseUrl}/blogs` },
            { '@type': 'ListItem', position: 3, name: activePost.title, item: postUrl },
          ],
        },
      ],
    })
    if (!existing) document.head.appendChild(script)
    return () => {
      document.getElementById(schemaId)?.remove()
    }
  }, [activePost])

  // Derive fallback dynamic categories from loaded posts if backend categories endpoint is unavailable
  const filterCategories = useMemo<BlogCategory[]>(() => {
    if (categories.length > 0) return categories
    const seen = new Map<string, BlogCategory>()
    for (const post of posts) {
      if (post.categories && post.categories.length > 0) {
        for (const c of post.categories) {
          if (!seen.has(c.slug)) seen.set(c.slug, c)
        }
      } else if (post.categoryKey && !seen.has(post.categoryKey)) {
        seen.set(post.categoryKey, {
          id: post.categoryKey,
          slug: post.categoryKey,
          name: post.categoryLabel,
        })
      }
    }
    return Array.from(seen.values())
  }, [categories, posts])

  const filteredPosts = useMemo(() => {
    if (selectedCategory === 'all') return posts
    return posts.filter((p) => {
      if (p.categories && p.categories.length > 0) {
        return p.categories.some((c) => c.slug === selectedCategory)
      }
      return p.categoryKey === selectedCategory
    })
  }, [posts, selectedCategory])

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / perPage))
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * perPage
  const endIndex = Math.min(filteredPosts.length, startIndex + perPage)
  const paginatedPosts = filteredPosts.slice(startIndex, endIndex)
  const pageNumbers = useMemo(() => buildPageNumbers(safePage, totalPages), [safePage, totalPages])

  const scrollToListingTop = () => {
    const scroller = document.getElementById('swup')
    const topEl = listingTopRef.current
    if (scroller && topEl) {
      const targetTop =
        topEl.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 96
      scroller.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' })
    } else if (topEl) {
      topEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug)
    setCurrentPage(1)
  }

  const handlePageChange = (page: number) => {
    const next = Math.max(1, Math.min(totalPages, page))
    if (next === safePage) return
    setCurrentPage(next)
    scrollToListingTop()
  }

  const handlePerPageChange = (nextSize: (typeof PAGE_SIZE_OPTIONS)[number]) => {
    setPerPage(nextSize)
    setCurrentPage(1)
    scrollToListingTop()
  }

  const getPostCategoryLabels = (post: DisplayBlogPost): string[] => {
    if (post.categories && post.categories.length > 0) {
      return post.categories.map((c) => c.name)
    }
    return post.categoryLabel ? [post.categoryLabel] : []
  }

  if (routeSlug && !activePost) {
    if (!postsLoaded) {
      return (
        <div className="min-h-[70svh] bg-[#FFFFFF] text-[#11110F] flex items-center justify-center pt-[24vw] sm:pt-[11vw]">
          <p className="text-body text-[#11110F]/60">Loading article…</p>
        </div>
      )
    }
    return (
      <NotFoundPage
        onHeaderStateChange={onHeaderStateChange}
        title="Article not found."
        description="The article you requested does not exist or may have been removed."
      />
    )
  }

  if (routeSlug && activePost) {
    const labels = getPostCategoryLabels(activePost)
    const authorName = activePost.author || 'Pixel Arc Digital Innovations'
    const publishedText = activePost.date
    const updatedText = activePost.updatedDate || activePost.date
    const relatedPosts = posts.filter((p) => p.slug !== activePost.slug).slice(0, 3)

    return (
      <div className="bg-[#FFFFFF] text-[#11110F] pt-[24vw] sm:pt-[11vw]">
        <article className="pb-[10vw] sm:pb-[7vw]">
          <div className="layout-grid items-start gap-y-12">
            {/* Main Article Column */}
            <div className="col-span-6 sm:col-span-8">
              <nav aria-label="Breadcrumb" className="mb-6">
                <ol
                  role="list"
                  className="flex flex-wrap items-center gap-2 list-none p-0 m-0 extra-small-text text-[#11110F]/60"
                >
                  <li>
                    <Link to="/" className="text-current no-underline hover:text-[#11110F]">
                      Home
                    </Link>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li>
                    <Link to="/blogs" className="text-current no-underline hover:text-[#11110F]">
                      Blogs
                    </Link>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li aria-current="page" className="text-[#11110F] font-medium truncate max-w-[36ch]">
                    {activePost.title}
                  </li>
                </ol>
              </nav>

              <header className="mb-8 pb-8 border-b border-[#11110F]/10">
                {labels.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    <span className="eyebrow-sq" aria-hidden="true" />
                    {labels.map((label) => (
                      <span
                        key={label}
                        className="extra-small-text uppercase tracking-wider text-[#D81B38] font-medium"
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                )}

                <h1 className="text-[9.5vw] sm:text-[4.2vw] leading-[1.02] tracking-[-0.04em] font-normal m-0 mb-5">
                  {activePost.title}
                </h1>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 extra-small-text text-[#11110F]/65">
                  <span>
                    By <strong className="font-medium text-[#11110F]">{authorName}</strong>
                  </span>
                  <span aria-hidden="true">&middot;</span>
                  <span>
                    Published{' '}
                    <time dateTime={activePost.publishedIso || toIsoDate(activePost.date)}>
                      {publishedText}
                    </time>
                  </span>
                  <span aria-hidden="true">&middot;</span>
                  <span>
                    Updated{' '}
                    <time
                      dateTime={
                        activePost.updatedIso || toIsoDate(activePost.updatedDate || activePost.date)
                      }
                    >
                      {updatedText}
                    </time>
                  </span>
                  {activePost.readTime && (
                    <>
                      <span aria-hidden="true">&middot;</span>
                      <span>{activePost.readTime}</span>
                    </>
                  )}
                </div>
              </header>

              <figure className="w-full aspect-[16/9] rounded-[4px] overflow-hidden bg-[#11110F] mb-8 m-0">
                <img
                  src={activePost.image}
                  alt={activePost.title}
                  width={1344}
                  height={756}
                  loading="eager"
                  fetchPriority="high"
                  className="w-full h-full object-cover"
                />
              </figure>

              {activePost.introduction && (
                <p className="text-body font-medium text-[#11110F] leading-relaxed mb-6 pb-5 border-b border-[#11110F]/10 m-0">
                  {activePost.introduction}
                </p>
              )}

              {activePost.contentHtml ? (
                <div
                  className="space-y-4 text-body text-[#11110F]/85 [&_h1]:text-2xl [&_h1]:font-medium [&_h1]:text-[#11110F] [&_h1]:mt-6 [&_h2]:text-xl [&_h2]:font-medium [&_h2]:text-[#11110F] [&_h2]:mt-6 [&_h3]:text-lg [&_h3]:font-medium [&_h3]:text-[#11110F] [&_h3]:mt-5 [&_h4]:text-base [&_h4]:font-medium [&_h4]:text-[#11110F] [&_h4]:mt-4 [&_p]:m-0 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-2 [&_blockquote]:border-[#FFD83D] [&_blockquote]:pl-4 [&_blockquote]:italic [&_a]:text-[#D81B38] [&_a]:underline [&_img]:w-full [&_img]:rounded-[4px] [&_img]:my-4"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(activePost.contentHtml) }}
                />
              ) : (
                <div className="space-y-5 text-body text-[#11110F]/85 leading-relaxed">
                  {activePost.body.map((para, i) => (
                    <p key={i} className="m-0">
                      {para}
                    </p>
                  ))}
                </div>
              )}

              {activePost.subheadings && activePost.subheadings.length > 0 && (
                <div className="mt-8 space-y-6">
                  {activePost.subheadings.map((section) => (
                    <section key={section.id} className="space-y-2">
                      {section.heading && (
                        <h2 className="text-xl font-medium text-[#11110F] m-0">
                          {section.heading}
                        </h2>
                      )}
                      {section.content && (
                        <p className="text-body text-[#11110F]/80 whitespace-pre-line m-0">
                          {section.content}
                        </p>
                      )}
                    </section>
                  ))}
                </div>
              )}

              {activePost.images && activePost.images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-8">
                  {activePost.images
                    .filter((img) => img.url !== activePost.image)
                    .map((img) => (
                      <div
                        key={img.url}
                        className="aspect-[16/10] rounded-[4px] overflow-hidden bg-[#11110F]"
                      >
                        <img
                          src={img.url}
                          alt={img.filename || activePost.title}
                          width={1344}
                          height={756}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                </div>
              )}

              {activePost.conclusion && (
                <div className="mt-8 p-5 rounded-[4px] bg-[#11110F]/[0.03] border-l-2 border-[#FFD83D]">
                  <p className="extra-small-text uppercase tracking-wider text-[#11110F]/60 font-medium mb-2 m-0">
                    Conclusion
                  </p>
                  <p className="text-body text-[#11110F]/85 whitespace-pre-line m-0">
                    {activePost.conclusion}
                  </p>
                </div>
              )}

              {/* Internal Links to Services & Contact */}
              <div className="mt-10 pt-8 border-t border-[#11110F]/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-2">
                  <p className="extra-small-text uppercase tracking-wider text-[#11110F]/55 m-0">
                    Explore related capabilities
                  </p>
                  <div className="flex flex-wrap items-center gap-4">
                    <Link
                      to="/services"
                      className="extra-small-text font-medium text-[#D81B38] link-underline no-underline"
                    >
                      Explore our Services →
                    </Link>
                    <Link
                      to="/process"
                      className="extra-small-text font-medium text-[#11110F] link-underline no-underline"
                    >
                      See our Pod Process →
                    </Link>
                    <Link
                      to="/blogs"
                      className="extra-small-text font-medium text-[#11110F]/70 link-underline no-underline"
                    >
                      ← All Blogs
                    </Link>
                  </div>
                </div>
                <MainButton label="Talk to our team" to="/contact" />
              </div>
            </div>

            {/* Right Sidebar */}
            <aside
              aria-label="Related articles and services"
              className="col-span-6 sm:col-span-4 sm:sticky sm:top-[7vw] space-y-6"
            >
              <div className="p-6 rounded-[6px] bg-[#11110F] text-[#FFFFFF]">
                <p className="extra-small-text uppercase tracking-wider text-[#FFD83D] m-0 mb-2">
                  Need a connected pod?
                </p>
                <p className="text-body text-[#FFFFFF]/80 m-0 mb-4">
                  Pixel Arc pairs AI agents, software engineering, brand craft, and GEO/SEO in one
                  dedicated team.
                </p>
                <div className="flex flex-col gap-2">
                  <Link
                    to="/services"
                    className="text-small text-[#FFFFFF] hover:text-[#FFD83D] link-underline no-underline"
                  >
                    View Services &amp; Capabilities →
                  </Link>
                  <Link
                    to="/contact"
                    className="text-small text-[#FFD83D] hover:text-[#FFFFFF] link-underline no-underline"
                  >
                    Start a Conversation →
                  </Link>
                </div>
              </div>

              {relatedPosts.length > 0 && (
                <div className="p-6 rounded-[6px] bg-[#11110F]/[0.03] border border-[#11110F]/10">
                  <h2 className="text-small text-[#11110F] m-0 mb-4">More from the Journal</h2>
                  <ul role="list" className="space-y-4 list-none p-0 m-0">
                    {relatedPosts.map((rel) => (
                      <li key={rel.id} className="pb-4 border-b border-[#11110F]/10 last:border-b-0 last:pb-0">
                        <Link
                          to={`/blogs/${rel.slug}`}
                          className="no-underline text-[#11110F] hover:text-[#D81B38] transition-colors block"
                        >
                          <span className="extra-small-text text-[#11110F]/55 block mb-1">
                            {rel.date}
                          </span>
                          <span className="text-small font-medium leading-snug block">
                            {rel.title}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        </article>

        {/* Bottom CTA Band */}
        <section
          aria-labelledby="blog-article-cta-heading"
          className="bg-[#11110F] text-[#FFFFFF] py-[10vw] sm:py-[6vw]"
        >
          <div className="layout-grid items-center gap-y-6">
            <div className="col-span-6 sm:col-span-8">
              <h2
                id="blog-article-cta-heading"
                className="text-[8vw] sm:text-[3.8vw] font-normal leading-[1.02] tracking-[-0.04em] m-0"
              >
                Let&apos;s build something remarkable together.
              </h2>
            </div>
            <div className="col-span-6 sm:col-span-4 flex sm:justify-end">
              <MainButton label="Start a Conversation" to="/contact" />
            </div>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="bg-[#FFFFFF] text-[#11110F] pt-[24vw] sm:pt-[11vw]">
      {/* Main Two-Column Blogs Layout */}
      <section aria-labelledby="blogs-title" className="pb-[10vw] sm:pb-[7vw]">
        <div className="layout-grid items-start gap-y-12">
          {/* Left Main Column */}
          <div ref={listingTopRef} className="col-span-6 sm:col-span-8">
            <header className="mb-10 pb-8 border-b border-[#11110F]/10">
              <div className="flex items-center gap-2 text-small mb-3">
                <span className="eyebrow-sq" />
                <span>Editorial</span>
              </div>
              <h1
                id="blogs-title"
                className="text-[12vw] sm:text-[6.2vw] leading-[0.95] tracking-[-0.04em] font-normal m-0"
              >
                Blogs
              </h1>
              <p className="text-body text-[#11110F]/70 mt-4 max-w-[54ch] m-0">
                Practical thinking on building, growing and improving a business with technology.
              </p>
            </header>

            <h2 className="sr-only">Articles</h2>

            {filteredPosts.length === 0 ? (
              <p className="text-body text-[#11110F]/65 py-8">
                No articles published in this category yet. Select &ldquo;All Categories&rdquo; to
                view all dispatches.
              </p>
            ) : (
              <>
                <div className="space-y-12">
                  {paginatedPosts.map((post, idx) => {
                    const labels = getPostCategoryLabels(post)
                    return (
                      <article
                        key={post.id}
                        className="post-card pb-10 border-b border-[#11110F]/10 last:border-b-0 group"
                      >
                        <Link
                          to={`/blogs/${post.slug}`}
                          className="w-full text-left no-underline text-current flex flex-col sm:flex-row gap-6 items-start"
                        >
                          <div className="w-full sm:w-[38%] aspect-[16/10] rounded-[4px] overflow-hidden bg-[#11110F] shrink-0">
                            <img
                              src={post.image}
                              alt={post.title}
                              width={1344}
                              height={756}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="extra-small-text uppercase tracking-wider text-[#11110F]/55 mb-2 m-0 flex flex-wrap items-center gap-x-1.5 gap-y-1">
                              <span>{post.date}</span>
                              {labels.length > 0 && (
                                <>
                                  <span>&middot;</span>
                                  <span
                                    className={
                                      idx % 2 === 1 ? 'text-[#D81B38] font-medium' : 'font-medium'
                                    }
                                  >
                                    {labels.join(', ')}
                                  </span>
                                </>
                              )}
                            </p>
                            <h3 className="text-medium sm:text-[1.85vw] leading-[1.12] font-normal text-[#11110F] group-hover:text-[#D81B38] transition-colors m-0">
                              {post.title}
                            </h3>
                            <p className="text-body text-[#11110F]/75 mt-2.5 m-0">
                              {post.excerpt}
                            </p>
                          </div>
                        </Link>
                      </article>
                    )
                  })}
                </div>

                {/* Pagination Controls */}
                <nav
                  aria-label="Blog pagination"
                  className="mt-12 pt-6 border-t border-[#11110F]/10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center justify-between sm:justify-start gap-3 flex-wrap">
                    <span className="extra-small-text text-[#11110F]/60">
                      Showing {startIndex + 1}–{endIndex} of {filteredPosts.length}
                    </span>
                    <label className="inline-flex items-center gap-2 extra-small-text text-[#11110F]/70">
                      <span>Per page</span>
                      <select
                        value={perPage}
                        onChange={(e) =>
                          handlePerPageChange(Number(e.target.value) as (typeof PAGE_SIZE_OPTIONS)[number])
                        }
                        aria-label="Blogs per page"
                        className="min-h-[38px] px-2.5 py-1 rounded-[4px] border border-[#11110F]/15 bg-[#FFFFFF] text-[#11110F] extra-small-text font-medium cursor-pointer focus:border-[#11110F] focus:outline-none"
                      >
                        {PAGE_SIZE_OPTIONS.map((size) => (
                          <option key={size} value={size}>
                            {size} blogs
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="flex items-center justify-center sm:justify-end gap-1.5 flex-wrap">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => handlePageChange(safePage - 1)}
                      className="min-h-[40px] px-3 rounded-[4px] border border-[#11110F]/15 bg-[#FFFFFF] text-xs font-medium text-[#11110F] hover:bg-[#11110F]/[0.05] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                    >
                      ← Prev
                    </button>

                    {pageNumbers.map((item, i) =>
                      item === 'ellipsis' ? (
                        <span
                          key={`ellipsis-${i}`}
                          className="min-w-[28px] text-center text-xs text-[#11110F]/45"
                          aria-hidden="true"
                        >
                          …
                        </span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          aria-current={item === safePage ? 'page' : undefined}
                          aria-label={`Page ${item}`}
                          onClick={() => handlePageChange(item)}
                          className={`min-w-[40px] min-h-[40px] px-2.5 rounded-[4px] text-xs font-medium transition-colors cursor-pointer border ${
                            item === safePage
                              ? 'bg-[#FFD83D] border-[#FFD83D] text-[#11110F]'
                              : 'bg-[#FFFFFF] border-[#11110F]/15 text-[#11110F]/80 hover:bg-[#11110F]/[0.05]'
                          }`}
                        >
                          {item}
                        </button>
                      )
                    )}

                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => handlePageChange(safePage + 1)}
                      className="min-h-[40px] px-3 rounded-[4px] border border-[#11110F]/15 bg-[#FFFFFF] text-xs font-medium text-[#11110F] hover:bg-[#11110F]/[0.05] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                    >
                      Next →
                    </button>
                  </div>
                </nav>
              </>
            )}
          </div>

          {/* Right Sticky Sidebar (.insights-sidebar) */}
          <aside
            aria-label="Blog Categories"
            className="col-span-6 sm:col-span-4 sm:sticky sm:top-[7vw] space-y-8"
          >
            {/* Studio Dispatch Spotlight */}
            <div className="p-6 rounded-[6px] bg-[#11110F] text-[#FFFFFF]">
              <p className="extra-small-text uppercase tracking-wider text-[#FFD83D] m-0">
                Studio Dispatch
              </p>
              <p className="text-body text-[#FFFFFF]/70 mt-1 mb-4 m-0">
                The Pixel Arc Journal
              </p>
              {posts[0] && (
                <Link
                  to={`/blogs/${posts[0].slug}`}
                  className="text-small text-[#FFFFFF] hover:text-[#FFD83D] link-underline no-underline inline-block text-left"
                >
                  {posts[0].title} →
                </Link>
              )}
            </div>

            {/* Dynamic Category Filters */}
            <div className="p-6 rounded-[6px] bg-[#11110F]/[0.03] border border-[#11110F]/10">
              <h3 className="text-small text-[#11110F] m-0 mb-4">All Categories</h3>
              <ul role="list" className="space-y-1.5 list-none p-0 m-0">
                <li>
                  <button
                    type="button"
                    aria-pressed={selectedCategory === 'all'}
                    onClick={() => handleCategoryChange('all')}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-[4px] text-left extra-small-text font-medium flex items-center justify-between transition-colors cursor-pointer border-0 ${
                      selectedCategory === 'all'
                        ? 'bg-[#FFD83D] text-[#11110F]'
                        : 'bg-transparent text-[#11110F]/75 hover:bg-[#11110F]/[0.05]'
                    }`}
                  >
                    <span>All Categories</span>
                    {selectedCategory === 'all' && (
                      <span className="w-2 h-2 rounded-full bg-[#D81B38]" aria-hidden="true" />
                    )}
                  </button>
                </li>
                {filterCategories.map((cat) => {
                  const active = cat.slug === selectedCategory
                  return (
                    <li key={cat.id}>
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleCategoryChange(cat.slug)}
                        className={`w-full min-h-[44px] px-3 py-2 rounded-[4px] text-left extra-small-text font-medium flex items-center justify-between transition-colors cursor-pointer border-0 ${
                          active
                            ? 'bg-[#FFD83D] text-[#11110F]'
                            : 'bg-transparent text-[#11110F]/75 hover:bg-[#11110F]/[0.05]'
                        }`}
                      >
                        <span>{cat.name}</span>
                        {active && (
                          <span className="w-2 h-2 rounded-full bg-[#D81B38]" aria-hidden="true" />
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      {/* Bottom CTA Band (.cta-band) */}
      <section
        aria-labelledby="blogs-cta-heading"
        className="bg-[#11110F] text-[#FFFFFF] py-[10vw] sm:py-[6vw]"
      >
        <div className="layout-grid items-center gap-y-6">
          <div className="col-span-6 sm:col-span-8">
            <h2
              id="blogs-cta-heading"
              className="text-[8vw] sm:text-[3.8vw] font-normal leading-[1.02] tracking-[-0.04em] m-0"
            >
              Let&apos;s build something remarkable together.
            </h2>
          </div>
          <div className="col-span-6 sm:col-span-4 flex sm:justify-end">
            <MainButton label="Start a Conversation" to="/contact" />
          </div>
        </div>
      </section>
    </div>
  )
}
