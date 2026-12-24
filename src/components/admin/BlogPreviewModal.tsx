import { useRef } from 'react'
import type { BlogSubheading, UploadedImage } from '../../lib/adminApi'
import { sanitizeHtml } from '../../lib/sanitizeHtml'
import { useDialogA11y } from '../../lib/useDialogA11y'

interface BlogPreviewModalProps {
  open: boolean
  title: string
  categoryLabels: string[]
  publishedDate: string
  coverImage: string
  introduction: string
  contentHtml: string
  subheadings: BlogSubheading[]
  conclusion: string
  images: UploadedImage[]
  status: 'draft' | 'published'
  onClose: () => void
}

export function BlogPreviewContent({
  title,
  categoryLabels,
  publishedDate,
  coverImage,
  introduction,
  contentHtml,
  subheadings,
  conclusion,
  images,
}: Omit<BlogPreviewModalProps, 'open' | 'onClose' | 'status'>) {
  const safeHtml = sanitizeHtml(contentHtml)
  const formattedDate = publishedDate
    ? new Date(`${publishedDate}T12:00:00`).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })

  const displayCover = coverImage || images[0]?.url || ''
  const extraImages = images.filter((img) => img.url !== displayCover)

  return (
    <div>
      {categoryLabels.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="eyebrow-sq" aria-hidden="true" />
          <span className="extra-small-text uppercase tracking-wider text-[#D81B38] font-medium">
            {categoryLabels.join(' · ')}
          </span>
        </div>
      )}

      <h2 className="text-[7vw] sm:text-[2.2vw] font-normal leading-[1.08] tracking-[-0.04em] m-0 mb-2">
        {title || 'Untitled blog post'}
      </h2>
      <p className="extra-small-text text-[#11110F]/50 mb-6 m-0">
        By Pixel Arc team &middot; {formattedDate}
      </p>

      {displayCover && (
        <figure className="w-full aspect-[16/9] rounded-[4px] overflow-hidden bg-[#11110F] mb-6 m-0">
          <img
            src={displayCover}
            alt={title || 'Cover image preview'}
            width={1344}
            height={756}
            decoding="async"
            className="w-full h-full object-cover"
          />
        </figure>
      )}

      {introduction.trim() && (
        <p className="text-body font-medium text-[#11110F] leading-relaxed mb-6 pb-5 border-b border-[#11110F]/10 m-0">
          {introduction}
        </p>
      )}

      <div
        className="text-body text-[#11110F]/85 space-y-4 [&_h1]:text-2xl [&_h1]:font-medium [&_h1]:text-[#11110F] [&_h1]:mt-6 [&_h2]:text-xl [&_h2]:font-medium [&_h2]:text-[#11110F] [&_h2]:mt-6 [&_h3]:text-lg [&_h3]:font-medium [&_h3]:text-[#11110F] [&_h3]:mt-5 [&_h4]:text-base [&_h4]:font-medium [&_h4]:text-[#11110F] [&_h4]:mt-4 [&_p]:m-0 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-2 [&_blockquote]:border-[#FFD83D] [&_blockquote]:pl-4 [&_blockquote]:italic [&_a]:text-[#D81B38] [&_a]:underline [&_img]:w-full [&_img]:rounded-[4px] [&_img]:my-4"
        dangerouslySetInnerHTML={{
          __html: safeHtml || '<p class="opacity-45">Main content will appear here…</p>',
        }}
      />

      {subheadings.length > 0 && (
        <div className="mt-8 space-y-6">
          {subheadings.map(
            (section) =>
              (section.heading.trim() || section.content.trim()) && (
                <section key={section.id} className="space-y-2">
                  {section.heading.trim() && (
                    <h3 className="text-lg font-medium text-[#11110F] m-0">{section.heading}</h3>
                  )}
                  {section.content.trim() && (
                    <p className="text-body text-[#11110F]/80 whitespace-pre-line m-0">
                      {section.content}
                    </p>
                  )}
                </section>
              )
          )}
        </div>
      )}

      {extraImages.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-8">
          {extraImages.map((img) => (
            <div
              key={img.url}
              className="aspect-[16/10] rounded-[4px] overflow-hidden bg-[#11110F]"
            >
              <img
                src={img.url}
                alt={img.filename || title}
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

      {conclusion.trim() && (
        <div className="mt-8 p-5 rounded-[4px] bg-[#11110F]/[0.03] border-l-2 border-[#FFD83D]">
          <p className="extra-small-text uppercase tracking-wider text-[#11110F]/60 font-medium mb-2 m-0">
            Conclusion
          </p>
          <p className="text-body text-[#11110F]/85 whitespace-pre-line m-0">{conclusion}</p>
        </div>
      )}
    </div>
  )
}

export function BlogPreviewModal({
  open,
  title,
  categoryLabels,
  publishedDate,
  coverImage,
  introduction,
  contentHtml,
  subheadings,
  conclusion,
  images,
  status,
  onClose,
}: BlogPreviewModalProps) {
  const dialogRef = useRef<HTMLElement | null>(null)
  useDialogA11y({ open, dialogRef, onClose })

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[380] bg-[#11110F]/60 backdrop-blur-sm flex justify-end"
      onClick={onClose}
    >
      <aside
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Blog post preview"
        data-lenis-prevent=""
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:w-[700px] h-dvh bg-[#FFFFFF] text-[#11110F] p-6 sm:p-10 overflow-y-auto shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 pb-5 mb-8 border-b border-[#11110F]/10">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 extra-small-text uppercase tracking-wider text-[#11110F]/70 font-medium">
              <span className="eyebrow-sq" />
              <span>Full Preview</span>
            </span>
            <span
              className={`text-[11px] uppercase tracking-wider px-2 py-0.5 rounded-[3px] font-medium ${
                status === 'published'
                  ? 'bg-[#FFD83D] text-[#11110F]'
                  : 'bg-[#11110F]/10 text-[#11110F]/70'
              }`}
            >
              {status}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-3 rounded-[4px] border border-[#11110F]/15 bg-transparent text-xs text-[#11110F]/70 hover:text-[#11110F] cursor-pointer"
          >
            Close preview
          </button>
        </div>

        <BlogPreviewContent
          title={title}
          categoryLabels={categoryLabels}
          publishedDate={publishedDate}
          coverImage={coverImage}
          introduction={introduction}
          contentHtml={contentHtml}
          subheadings={subheadings}
          conclusion={conclusion}
          images={images}
        />
      </aside>
    </div>
  )
}
