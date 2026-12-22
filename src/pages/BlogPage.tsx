import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MainButton } from '../components/MainButton'
import { BLOG_POSTS, type BlogPost } from '../data/pixelarcData'

interface BlogPageProps {
  onHeaderStateChange: (visible: boolean, isDark: boolean, activeSection?: string) => void
}

const CATEGORIES = [
  { key: 'all', label: 'All Categories' },
  { key: 'engineering', label: 'Engineering & Growth' },
  { key: 'seo', label: 'Discovery & SEO' },
  { key: 'sales', label: 'Sales Acceleration' },
  { key: 'brand', label: 'Brand & Craft' },
  { key: 'ai', label: 'AI & Automation' },
] as const

export function BlogPage({ onHeaderStateChange }: BlogPageProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<(typeof CATEGORIES)[number]['key']>('all')
  const [activePost, setActivePost] = useState<BlogPost | null>(null)

  useEffect(() => {
    onHeaderStateChange(true, false, 'blogs')
  }, [onHeaderStateChange])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePost(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const filteredPosts =
    selectedCategory === 'all'
      ? BLOG_POSTS
      : BLOG_POSTS.filter((p) => p.categoryKey === selectedCategory)

  return (
    <div className="bg-[#FFFFFF] text-[#11110F] pt-[24vw] sm:pt-[11vw]">
      {/* Main Two-Column Blogs Layout */}
      <section aria-labelledby="blogs-title" className="pb-[10vw] sm:pb-[7vw]">
        <div className="layout-grid items-start gap-y-12">
          {/* Left Main Column */}
          <div className="col-span-6 sm:col-span-8">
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
              <div className="space-y-12">
                {filteredPosts.map((post, idx) => (
                  <article
                    key={post.id}
                    className="post-card pb-10 border-b border-[#11110F]/10 last:border-b-0 group"
                  >
                    <button
                      type="button"
                      onClick={() => setActivePost(post)}
                      className="w-full text-left bg-transparent border-0 p-0 cursor-pointer flex flex-col sm:flex-row gap-6 items-start"
                    >
                      <div className="w-full sm:w-[38%] aspect-[16/10] rounded-[4px] overflow-hidden bg-[#11110F] shrink-0">
                        <img
                          src={post.image}
                          alt={post.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="extra-small-text uppercase tracking-wider text-[#11110F]/55 mb-2 m-0">
                          <span>{post.date}</span>
                          <span> &middot; </span>
                          <span className={idx % 2 === 1 ? 'text-[#D81B38] font-medium' : 'font-medium'}>
                            {post.categoryLabel}
                          </span>
                        </p>
                        <h3 className="text-medium sm:text-[1.85vw] leading-[1.12] font-normal text-[#11110F] group-hover:text-[#D81B38] transition-colors m-0">
                          {post.title}
                        </h3>
                        <p className="text-body text-[#11110F]/75 mt-2.5 m-0">
                          {post.excerpt}
                        </p>
                      </div>
                    </button>
                  </article>
                ))}
              </div>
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
              <button
                type="button"
                onClick={() => setActivePost(BLOG_POSTS[0])}
                className="text-small text-[#FFFFFF] hover:text-[#FFD83D] link-underline bg-transparent border-0 p-0 cursor-pointer text-left"
              >
                The Power of Clear Systems →
              </button>
            </div>

            {/* Category Filters */}
            <div className="p-6 rounded-[6px] bg-[#11110F]/[0.03] border border-[#11110F]/10">
              <h3 className="text-small text-[#11110F] m-0 mb-4">All Categories</h3>
              <ul role="list" className="space-y-1.5 list-none p-0 m-0">
                {CATEGORIES.map((cat) => {
                  const active = cat.key === selectedCategory
                  return (
                    <li key={cat.key}>
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedCategory(cat.key)}
                        className={`w-full min-h-[44px] px-3 py-2 rounded-[4px] text-left extra-small-text font-medium flex items-center justify-between transition-colors cursor-pointer border-0 ${
                          active
                            ? 'bg-[#FFD83D] text-[#11110F]'
                            : 'bg-transparent text-[#11110F]/75 hover:bg-[#11110F]/[0.05]'
                        }`}
                      >
                        <span>{cat.label}</span>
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

      {/* Article Reader Drawer (matching article.html structure) */}
      {activePost && (
        <div
          className="fixed inset-0 z-[250] bg-[#11110F]/55 backdrop-blur-sm flex justify-end"
          onClick={() => setActivePost(null)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={activePost.title}
            data-lenis-prevent=""
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:w-[600px] h-dvh bg-[#FFFFFF] text-[#11110F] p-6 sm:p-10 overflow-y-auto shadow-2xl flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-8">
                <span className="inline-flex items-center gap-2 extra-small-text uppercase tracking-wider text-[#D81B38] font-medium">
                  <span className="eyebrow-sq" />
                  <span>{activePost.categoryLabel}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setActivePost(null)}
                  className="min-h-[44px] px-2 text-xs text-[#11110F]/45 hover:text-[#11110F] bg-transparent border-0 cursor-pointer"
                >
                  &apos;esc&apos; to close
                </button>
              </div>

              <h2 className="text-medium sm:text-[2.4vw] font-normal leading-[1.06] tracking-[-0.04em] m-0 mb-3">
                {activePost.title}
              </h2>
              <p className="extra-small-text text-[#11110F]/50 mb-6 m-0">
                By Pixel Arc team &middot; Published {activePost.date}
              </p>

              <figure className="w-full sm:w-1/2 aspect-[21/10] rounded-[4px] overflow-hidden bg-[#11110F] mb-6 m-0">
                <img
                  src={activePost.image}
                  alt={activePost.title}
                  className="w-full h-full object-cover"
                />
              </figure>

              <div className="space-y-5 text-body text-[#11110F]/80">
                {activePost.body.map((para, i) => (
                  <p key={i} className="m-0">
                    {para}
                  </p>
                ))}
              </div>

              <div className="mt-8">
                <Link
                  to="/services"
                  onClick={() => setActivePost(null)}
                  className="extra-small-text font-medium text-[#D81B38] link-underline no-underline"
                >
                  See how we connect discovery, engineering and growth →
                </Link>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#11110F]/10 flex items-center justify-between gap-4">
              <span className="extra-small-text text-[#11110F]/55">Want to talk about this?</span>
              <MainButton
                label="Start a Conversation"
                to="/contact"
                onClick={() => setActivePost(null)}
              />
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
