import { useRef, useState, type ChangeEvent } from 'react'
import {
  ACCEPTED_IMAGE_TYPES,
  adminApi,
  MAX_IMAGE_SIZE_BYTES,
  type BlogCategory,
  type BlogStatus,
  type BlogSubheading,
  type ManagedBlog,
  type UploadedImage,
} from '../../lib/adminApi'
import { BlogPreviewContent, BlogPreviewModal } from './BlogPreviewModal'
import { ConfirmDialog } from './ConfirmDialog'
import { RichTextEditor, type RichTextEditorHandle } from './RichTextEditor'

interface BlogManagementPanelProps {
  blogs: ManagedBlog[]
  categories: BlogCategory[]
  onRefresh: () => Promise<void>
  onUnauthorized: () => void
  onFeedback: (type: 'success' | 'error', message: string) => void
}

function getTodayDateString(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function stripText(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function createSubheading(heading = '', content = ''): BlogSubheading {
  return {
    id: `sec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    heading,
    content,
  }
}

export function BlogManagementPanel({
  blogs,
  categories,
  onRefresh,
  onUnauthorized,
  onFeedback,
}: BlogManagementPanelProps) {
  const coverInputRef = useRef<HTMLInputElement | null>(null)
  const additionalInputRef = useRef<HTMLInputElement | null>(null)
  const editorRef = useRef<RichTextEditorHandle | null>(null)

  const [editingBlogId, setEditingBlogId] = useState<string | null>(null)
  const [showEditor, setShowEditor] = useState(false)
  const [showLivePreview, setShowLivePreview] = useState(false)

  // Template fields
  const [title, setTitle] = useState('')
  const [publishedDate, setPublishedDate] = useState(getTodayDateString())
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([])
  const [newCategoryName, setNewCategoryName] = useState('')
  const [creatingCategory, setCreatingCategory] = useState(false)
  const [coverImage, setCoverImage] = useState('')
  const [introduction, setIntroduction] = useState('')
  const [contentHtml, setContentHtml] = useState('')
  const [subheadings, setSubheadings] = useState<BlogSubheading[]>([])
  const [images, setImages] = useState<UploadedImage[]>([])
  const [conclusion, setConclusion] = useState('')
  const [currentStatus, setCurrentStatus] = useState<BlogStatus>('draft')

  const [uploadingCover, setUploadingCover] = useState(false)
  const [uploadingAdditional, setUploadingAdditional] = useState(false)
  const [saving, setSaving] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<ManagedBlog | null>(null)
  const [deleting, setDeleting] = useState(false)

  const handleApiError = (err: unknown, fallback: string) => {
    const status = (err as { status?: number })?.status
    if (status === 401) {
      onUnauthorized()
      return
    }
    onFeedback('error', err instanceof Error ? err.message : fallback)
  }

  const openCreateForm = () => {
    setEditingBlogId(null)
    setTitle('')
    setPublishedDate(getTodayDateString())
    const generalCat = categories.find((c) => c.slug === 'general') || categories[0]
    setSelectedCategoryIds(generalCat ? [generalCat.id] : [])
    setNewCategoryName('')
    setCoverImage('')
    setIntroduction('')
    setContentHtml('<p>Write your main article content here…</p>')
    setSubheadings([createSubheading('', '')])
    setImages([])
    setConclusion('')
    setCurrentStatus('draft')
    setShowLivePreview(false)
    setShowEditor(true)
  }

  const openEditForm = (blog: ManagedBlog) => {
    setEditingBlogId(blog.id)
    setTitle(blog.title)
    setPublishedDate(blog.publishedDate || getTodayDateString())
    setSelectedCategoryIds(
      blog.categories && blog.categories.length > 0 ? blog.categories.map((c) => c.id) : []
    )
    setNewCategoryName('')
    setCoverImage(blog.coverImage || '')
    setIntroduction(blog.introduction || '')
    setContentHtml(blog.contentHtml || '')
    setSubheadings(blog.subheadings && blog.subheadings.length > 0 ? blog.subheadings : [])
    setImages(blog.images || [])
    setConclusion(blog.conclusion || '')
    setCurrentStatus(blog.status)
    setShowLivePreview(false)
    setShowEditor(true)
  }

  const closeEditor = () => {
    setShowEditor(false)
    setEditingBlogId(null)
    setShowLivePreview(false)
  }

  const toggleCategory = (catId: string) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    )
  }

  const handleQuickCreateCategory = async () => {
    const trimmed = newCategoryName.trim()
    if (!trimmed) return
    setCreatingCategory(true)
    try {
      const res = await adminApi.createCategory(trimmed)
      setNewCategoryName('')
      await onRefresh()
      setSelectedCategoryIds((prev) =>
        prev.includes(res.category.id) ? prev : [...prev, res.category.id]
      )
      onFeedback('success', `Category "${res.category.name}" created and selected.`)
    } catch (err) {
      handleApiError(err, 'Failed to create category.')
    } finally {
      setCreatingCategory(false)
    }
  }

  const validateImageFile = (file: File): boolean => {
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      onFeedback(
        'error',
        `Invalid file type for "${file.name}". Only JPEG, PNG, GIF, and WebP are allowed.`
      )
      return false
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      onFeedback('error', `"${file.name}" exceeds the maximum allowed size of 5 MB.`)
      return false
    }
    return true
  }

  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !validateImageFile(file)) return

    setUploadingCover(true)
    try {
      const uploaded = await adminApi.uploadImage(file)
      setCoverImage(uploaded.url)
      onFeedback('success', `Cover image "${uploaded.filename}" uploaded.`)
    } catch (err) {
      handleApiError(err, 'Failed to upload cover image.')
    } finally {
      setUploadingCover(false)
    }
  }

  const handleAdditionalUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files
    if (!fileList || fileList.length === 0) return

    const files = Array.from(fileList)
    e.target.value = ''

    if (images.length + files.length > 10) {
      onFeedback('error', 'You can upload up to 10 additional images per blog post.')
      return
    }
    for (const file of files) {
      if (!validateImageFile(file)) return
    }

    setUploadingAdditional(true)
    try {
      const uploaded: UploadedImage[] = []
      for (const file of files) {
        const img = await adminApi.uploadImage(file)
        uploaded.push(img)
      }
      setImages((prev) => [...prev, ...uploaded])
      onFeedback(
        'success',
        uploaded.length === 1
          ? `Uploaded "${uploaded[0].filename}".`
          : `Uploaded ${uploaded.length} images.`
      )
    } catch (err) {
      handleApiError(err, 'Failed to upload image(s).')
    } finally {
      setUploadingAdditional(false)
    }
  }

  const handleInlineEditorUpload = async (file: File) => {
    try {
      const img = await adminApi.uploadImage(file)
      setImages((prev) => (prev.length < 10 ? [...prev, img] : prev))
      onFeedback('success', `Inserted "${img.filename}" into content.`)
      return { url: img.url, filename: img.filename }
    } catch (err) {
      handleApiError(err, 'Failed to upload image.')
      return null
    }
  }

  const removeAdditionalImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  const addSubheadingSection = () => {
    setSubheadings((prev) => [...prev, createSubheading('', '')])
  }

  const updateSubheading = (id: string, field: 'heading' | 'content', val: string) => {
    setSubheadings((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: val } : s)))
  }

  const removeSubheading = (id: string) => {
    setSubheadings((prev) => prev.filter((s) => s.id !== id))
  }

  const handleSave = async (targetStatus: BlogStatus) => {
    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      onFeedback('error', 'Please enter a blog title.')
      return
    }
    const cleanSubheadings = subheadings.filter((s) => s.heading.trim() || s.content.trim())
    if (!stripText(contentHtml) && !introduction.trim() && cleanSubheadings.length === 0) {
      onFeedback('error', 'Please add an introduction, main content, or subheading section.')
      return
    }

    setSaving(true)
    try {
      const payload = {
        title: trimmedTitle,
        publishedDate,
        categoryIds: selectedCategoryIds,
        coverImage,
        introduction: introduction.trim(),
        contentHtml,
        subheadings: cleanSubheadings,
        conclusion: conclusion.trim(),
        status: targetStatus,
        images,
      }
      if (editingBlogId) {
        await adminApi.updateBlog(editingBlogId, payload)
      } else {
        await adminApi.createBlog(payload)
      }
      await onRefresh()
      setShowEditor(false)
      setEditingBlogId(null)
      setShowLivePreview(false)
      onFeedback(
        'success',
        targetStatus === 'published'
          ? 'Blog post published successfully.'
          : 'Blog draft saved successfully.'
      )
    } catch (err) {
      handleApiError(err, 'Failed to save blog post.')
    } finally {
      setSaving(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await adminApi.deleteBlog(deleteTarget.id)
      const deletedTitle = deleteTarget.title
      setDeleteTarget(null)
      await onRefresh()
      onFeedback('success', `Deleted blog post "${deletedTitle}".`)
    } catch (err) {
      handleApiError(err, 'Failed to delete blog post.')
    } finally {
      setDeleting(false)
    }
  }

  const selectedCategoryLabels = categories
    .filter((c) => selectedCategoryIds.includes(c.id))
    .map((c) => c.name)

  const busy = saving || uploadingCover || uploadingAdditional

  if (showEditor) {
    return (
      <div className="space-y-6">
        {/* Top Header + Action Buttons */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={closeEditor}
              className="text-xs text-[#11110F]/60 hover:text-[#11110F] bg-transparent border-0 p-0 cursor-pointer mb-1"
            >
              ← Back to all blogs
            </button>
            <h2 className="text-medium font-normal m-0">
              {editingBlogId ? 'Edit Blog Post' : 'New Blog Post'}
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setShowLivePreview((prev) => !prev)}
              className={`min-h-[42px] px-3.5 rounded-[4px] border text-xs font-medium cursor-pointer transition-colors ${
                showLivePreview
                  ? 'bg-[#11110F] text-[#FFFFFF] border-[#11110F]'
                  : 'bg-transparent text-[#11110F] border-[#11110F]/15 hover:bg-[#11110F]/[0.05]'
              }`}
            >
              {showLivePreview ? 'Hide Live Preview' : 'Live Preview'}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={closeEditor}
              className="min-h-[42px] px-4 rounded-[4px] border border-[#11110F]/15 bg-transparent text-xs font-medium text-[#11110F]/75 hover:bg-[#11110F]/[0.05] cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="min-h-[42px] px-4 rounded-[4px] border border-[#11110F]/20 bg-[#FFFFFF] text-xs font-medium text-[#11110F] hover:bg-[#11110F]/[0.05] cursor-pointer"
            >
              Preview
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleSave('draft')}
              className="min-h-[42px] px-4 rounded-[4px] border border-[#11110F]/30 bg-[#FFFFFF] text-xs font-medium text-[#11110F] hover:bg-[#11110F]/[0.05] cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save as Draft'}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleSave('published')}
              className="min-h-[42px] px-5 rounded-[4px] border-0 bg-[#FFD83D] text-xs font-medium text-[#11110F] hover:brightness-95 cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Publishing…' : 'Publish Blog'}
            </button>
          </div>
        </div>

        <div className={`grid gap-6 ${showLivePreview ? 'xl:grid-cols-2' : 'grid-cols-1'}`}>
          {/* Structured Editable Blog Template */}
          <div className="space-y-6 p-5 sm:p-6 rounded-[6px] border border-[#11110F]/15 bg-[#FFFFFF]">
            {/* 1. Blog Title & 2. Publication Date */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-8">
                <label htmlFor="blog-title" className="block text-xs font-medium mb-1.5">
                  Blog Title *
                </label>
                <input
                  id="blog-title"
                  type="text"
                  maxLength={200}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter the main heading"
                  className="w-full min-h-[44px] bg-[#11110F]/[0.04] text-[#11110F] placeholder:text-[#11110F]/35 rounded-[4px] px-3.5 py-2.5 text-sm border border-transparent focus:border-[#11110F] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-4">
                <label htmlFor="blog-pub-date" className="block text-xs font-medium mb-1.5">
                  Publication Date
                </label>
                <input
                  id="blog-pub-date"
                  type="date"
                  value={publishedDate}
                  onChange={(e) => setPublishedDate(e.target.value)}
                  className="w-full min-h-[44px] bg-[#11110F]/[0.04] text-[#11110F] rounded-[4px] px-3 py-2.5 text-sm border border-transparent focus:border-[#11110F] focus:outline-none"
                />
              </div>
            </div>

            {/* 3. Category (Multi-select + inline create) */}
            <div className="space-y-2.5">
              <label className="block text-xs font-medium">
                Category (select one or multiple, or create a new one)
              </label>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const selected = selectedCategoryIds.includes(cat.id)
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleCategory(cat.id)}
                      className={`min-h-[36px] px-3 py-1.5 rounded-[4px] text-xs font-medium border cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[#FFD83D] border-[#FFD83D] text-[#11110F]'
                          : 'bg-[#FFFFFF] border-[#11110F]/15 text-[#11110F]/75 hover:bg-[#11110F]/[0.04]'
                      }`}
                    >
                      {selected ? '✓ ' : ''}
                      {cat.name}
                    </button>
                  )
                })}
                {categories.length === 0 && (
                  <span className="text-xs text-[#11110F]/50">
                    No categories yet. Create one below.
                  </span>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-2 max-w-[440px]">
                <input
                  type="text"
                  maxLength={60}
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      void handleQuickCreateCategory()
                    }
                  }}
                  placeholder="Create a new category…"
                  className="flex-1 min-h-[38px] bg-[#11110F]/[0.04] text-[#11110F] placeholder:text-[#11110F]/35 rounded-[4px] px-3 py-1.5 text-xs border border-transparent focus:border-[#11110F] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={creatingCategory || !newCategoryName.trim()}
                  onClick={handleQuickCreateCategory}
                  className="min-h-[38px] px-3.5 rounded-[4px] border border-[#11110F]/20 bg-[#FFFFFF] text-xs font-medium text-[#11110F] hover:bg-[#FFD83D] transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {creatingCategory ? 'Adding…' : '+ Add'}
                </button>
              </div>
            </div>

            {/* 4. Cover Image */}
            <div>
              <div className="flex items-center justify-between gap-4 mb-2">
                <label className="block text-xs font-medium">
                  Cover Image (JPEG, PNG, GIF, WebP · max 5 MB)
                </label>
                <div className="flex items-center gap-2">
                  {coverImage && (
                    <button
                      type="button"
                      onClick={() => setCoverImage('')}
                      className="min-h-[36px] px-3 rounded-[4px] border border-[#D81B38]/30 bg-transparent text-xs text-[#D81B38] hover:bg-[#D81B38] hover:text-[#FFFFFF] transition-colors cursor-pointer"
                    >
                      Remove Cover
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={uploadingCover}
                    onClick={() => coverInputRef.current?.click()}
                    className="min-h-[36px] px-3.5 rounded-[4px] border border-[#11110F]/20 bg-[#FFFFFF] text-xs font-medium text-[#11110F] hover:bg-[#FFD83D] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {uploadingCover
                      ? 'Uploading…'
                      : coverImage
                        ? 'Replace Cover'
                        : 'Upload Cover Image'}
                  </button>
                </div>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  onChange={handleCoverUpload}
                  className="hidden"
                />
              </div>

              {coverImage ? (
                <div className="relative w-full aspect-[16/9] max-h-[280px] rounded-[4px] overflow-hidden bg-[#11110F] border border-[#11110F]/15">
                  <img
                    src={coverImage}
                    alt="Featured cover preview"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-[2px] bg-[#FFD83D] text-[#11110F] font-medium">
                    Cover Preview
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  className="w-full py-8 px-4 rounded-[4px] border border-dashed border-[#11110F]/25 bg-[#11110F]/[0.02] text-sm text-[#11110F]/55 hover:border-[#11110F] hover:text-[#11110F] cursor-pointer transition-colors"
                >
                  Click to upload and preview a featured cover image
                </button>
              )}
            </div>

            {/* 5. Introduction */}
            <div>
              <label htmlFor="blog-intro" className="block text-xs font-medium mb-1.5">
                Introduction
              </label>
              <textarea
                id="blog-intro"
                rows={3}
                maxLength={2000}
                value={introduction}
                onChange={(e) => setIntroduction(e.target.value)}
                placeholder="Write a brief introduction summarizing what readers will learn…"
                className="w-full bg-[#11110F]/[0.04] text-[#11110F] placeholder:text-[#11110F]/35 rounded-[4px] px-3.5 py-2.5 text-sm border border-transparent focus:border-[#11110F] focus:outline-none resize-y"
              />
            </div>

            {/* 6. Main Content (Rich-Text Editor) */}
            <div>
              <label className="block text-xs font-medium mb-1.5">Main Content *</label>
              <RichTextEditor
                ref={editorRef}
                value={contentHtml}
                onChange={setContentHtml}
                onUploadImage={handleInlineEditorUpload}
                onError={(msg) => onFeedback('error', msg)}
              />
            </div>

            {/* 7. Subheadings / Sections */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <label className="block text-xs font-medium">
                  Subheadings &amp; Sections ({subheadings.length})
                </label>
                <button
                  type="button"
                  onClick={addSubheadingSection}
                  className="min-h-[36px] px-3.5 rounded-[4px] border border-[#11110F]/20 bg-[#FFFFFF] text-xs font-medium text-[#11110F] hover:bg-[#FFD83D] transition-colors cursor-pointer"
                >
                  + Add Subheading
                </button>
              </div>

              {subheadings.length === 0 ? (
                <p className="text-xs text-[#11110F]/50 m-0">
                  No additional subheading sections added yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {subheadings.map((section, idx) => (
                    <div
                      key={section.id}
                      className="p-4 rounded-[4px] border border-[#11110F]/12 bg-[#11110F]/[0.02] space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] uppercase tracking-wider text-[#11110F]/55 font-medium">
                          Section {idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeSubheading(section.id)}
                          className="text-xs text-[#D81B38] hover:underline bg-transparent border-0 p-0 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                      <input
                        type="text"
                        maxLength={200}
                        value={section.heading}
                        onChange={(e) => updateSubheading(section.id, 'heading', e.target.value)}
                        placeholder={`Subheading ${idx + 1}`}
                        className="w-full min-h-[40px] bg-[#FFFFFF] text-[#11110F] placeholder:text-[#11110F]/35 rounded-[4px] px-3 py-2 text-sm border border-[#11110F]/12 focus:border-[#11110F] focus:outline-none"
                      />
                      <textarea
                        rows={3}
                        value={section.content}
                        onChange={(e) => updateSubheading(section.id, 'content', e.target.value)}
                        placeholder="Write the section details…"
                        className="w-full bg-[#FFFFFF] text-[#11110F] placeholder:text-[#11110F]/35 rounded-[4px] px-3 py-2 text-sm border border-[#11110F]/12 focus:border-[#11110F] focus:outline-none resize-y"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 8. Additional Images */}
            <div>
              <div className="flex items-center justify-between gap-4 mb-2">
                <label className="block text-xs font-medium">
                  Additional Images ({images.length}/10 · insert directly into content)
                </label>
                <button
                  type="button"
                  disabled={uploadingAdditional || images.length >= 10}
                  onClick={() => additionalInputRef.current?.click()}
                  className="min-h-[36px] px-3.5 rounded-[4px] border border-[#11110F]/20 bg-[#FFFFFF] text-xs font-medium text-[#11110F] hover:bg-[#FFD83D] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {uploadingAdditional ? 'Uploading…' : '+ Upload Images'}
                </button>
                <input
                  ref={additionalInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  onChange={handleAdditionalUpload}
                  className="hidden"
                />
              </div>

              {images.length === 0 ? (
                <button
                  type="button"
                  onClick={() => additionalInputRef.current?.click()}
                  className="w-full py-6 px-4 rounded-[4px] border border-dashed border-[#11110F]/25 bg-[#11110F]/[0.02] text-sm text-[#11110F]/55 hover:border-[#11110F] hover:text-[#11110F] cursor-pointer transition-colors"
                >
                  Upload additional images to display in the gallery or insert into main content
                </button>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {images.map((img, idx) => (
                    <div
                      key={`${img.url}-${idx}`}
                      className="rounded-[4px] border border-[#11110F]/15 overflow-hidden bg-[#11110F]/[0.02] flex flex-col"
                    >
                      <div className="relative aspect-[16/10] bg-[#11110F]">
                        <img
                          src={img.url}
                          alt={img.filename}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-2 space-y-1.5 text-[11px]">
                        <div className="truncate text-[#11110F]/70" title={img.filename}>
                          {img.filename}
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              editorRef.current?.insertImage(img.url, img.filename)
                              onFeedback('success', `Inserted "${img.filename}" into main content.`)
                            }}
                            className="bg-transparent border-0 p-0 font-medium text-[#11110F] hover:text-[#D81B38] cursor-pointer"
                          >
                            + Insert
                          </button>
                          <button
                            type="button"
                            onClick={() => setCoverImage(img.url)}
                            className="bg-transparent border-0 p-0 text-[#11110F]/65 hover:text-[#11110F] cursor-pointer"
                          >
                            Set Cover
                          </button>
                          <button
                            type="button"
                            onClick={() => removeAdditionalImage(idx)}
                            className="bg-transparent border-0 p-0 text-[#D81B38] hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 9. Conclusion */}
            <div>
              <label htmlFor="blog-conclusion" className="block text-xs font-medium mb-1.5">
                Conclusion
              </label>
              <textarea
                id="blog-conclusion"
                rows={3}
                maxLength={4000}
                value={conclusion}
                onChange={(e) => setConclusion(e.target.value)}
                placeholder="Write the concluding takeaway or call to action…"
                className="w-full bg-[#11110F]/[0.04] text-[#11110F] placeholder:text-[#11110F]/35 rounded-[4px] px-3.5 py-2.5 text-sm border border-transparent focus:border-[#11110F] focus:outline-none resize-y"
              />
            </div>

            {/* Bottom Action Buttons */}
            <div className="pt-4 border-t border-[#11110F]/10 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={closeEditor}
                className="min-h-[42px] px-4 rounded-[4px] border border-[#11110F]/15 bg-transparent text-xs font-medium text-[#11110F]/75 hover:bg-[#11110F]/[0.05] cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="min-h-[42px] px-4 rounded-[4px] border border-[#11110F]/20 bg-[#FFFFFF] text-xs font-medium text-[#11110F] hover:bg-[#11110F]/[0.05] cursor-pointer"
              >
                Preview
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleSave('draft')}
                className="min-h-[42px] px-4 rounded-[4px] border border-[#11110F]/30 bg-[#FFFFFF] text-xs font-medium text-[#11110F] hover:bg-[#11110F]/[0.05] cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Saving…' : 'Save as Draft'}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleSave('published')}
                className="min-h-[42px] px-5 rounded-[4px] border-0 bg-[#FFD83D] text-xs font-medium text-[#11110F] hover:brightness-95 cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Publishing…' : 'Publish Blog'}
              </button>
            </div>
          </div>

          {/* Inline Live Preview Panel */}
          {showLivePreview && (
            <div className="p-5 sm:p-6 rounded-[6px] border border-[#11110F]/15 bg-[#FFFFFF] xl:sticky xl:top-[6.5vw] self-start max-h-[85dvh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 mb-5 border-b border-[#11110F]/10">
                <span className="extra-small-text uppercase tracking-wider text-[#11110F]/60 font-medium">
                  Live Preview
                </span>
                <span
                  className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-[3px] font-medium ${
                    currentStatus === 'published'
                      ? 'bg-[#FFD83D] text-[#11110F]'
                      : 'bg-[#11110F]/10 text-[#11110F]/70'
                  }`}
                >
                  {currentStatus}
                </span>
              </div>
              <BlogPreviewContent
                title={title}
                categoryLabels={selectedCategoryLabels}
                publishedDate={publishedDate}
                coverImage={coverImage}
                introduction={introduction}
                contentHtml={contentHtml}
                subheadings={subheadings}
                conclusion={conclusion}
                images={images}
              />
            </div>
          )}
        </div>

        <BlogPreviewModal
          open={previewOpen}
          title={title}
          categoryLabels={selectedCategoryLabels}
          publishedDate={publishedDate}
          coverImage={coverImage}
          introduction={introduction}
          contentHtml={contentHtml}
          subheadings={subheadings}
          conclusion={conclusion}
          images={images}
          status={currentStatus}
          onClose={() => setPreviewOpen(false)}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-medium font-normal m-0">Blog Management</h2>
          <p className="text-body text-[#11110F]/65 mt-1 m-0">
            Create drafts, upload images, preview, and publish articles to the public website.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="min-h-[44px] px-5 rounded-[4px] bg-[#FFD83D] text-[#11110F] text-sm font-medium border-0 cursor-pointer hover:brightness-95 transition-all shrink-0"
        >
          + New Blog Post
        </button>
      </div>

      {blogs.length === 0 ? (
        <div className="p-10 rounded-[6px] border border-[#11110F]/15 text-center bg-[#11110F]/[0.02]">
          <p className="text-body text-[#11110F]/65 m-0 mb-4">No blog posts created yet.</p>
          <button
            type="button"
            onClick={openCreateForm}
            className="min-h-[42px] px-4 rounded-[4px] bg-[#FFD83D] text-[#11110F] text-sm font-medium border-0 cursor-pointer"
          >
            Create your first post
          </button>
        </div>
      ) : (
        <div className="rounded-[6px] border border-[#11110F]/15 overflow-hidden bg-[#FFFFFF]">
          <ul role="list" className="divide-y divide-[#11110F]/10 list-none m-0 p-0">
            {blogs.map((blog) => {
              const catText =
                blog.categories && blog.categories.length > 0
                  ? blog.categories.map((c) => c.name).join(', ')
                  : blog.categoryLabel
              return (
                <li
                  key={blog.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#11110F]/[0.02] transition-colors"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-[88px] aspect-[16/10] rounded-[4px] overflow-hidden bg-[#11110F] shrink-0">
                      <img
                        src={blog.image}
                        alt={blog.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span
                          className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-[3px] font-medium ${
                            blog.status === 'published'
                              ? 'bg-[#FFD83D] text-[#11110F]'
                              : 'bg-[#11110F]/10 text-[#11110F]/70'
                          }`}
                        >
                          {blog.status}
                        </span>
                        <span className="text-xs text-[#11110F]/55">
                          {catText} &middot; {blog.date}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-medium text-[#11110F] m-0 truncate">
                        {blog.title}
                      </h3>
                      <p className="text-xs text-[#11110F]/55 mt-1 m-0">
                        {blog.images.length} image{blog.images.length === 1 ? '' : 's'} &middot;{' '}
                        {blog.readTime}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditForm(blog)}
                      className="min-h-[38px] px-3.5 rounded-[4px] border border-[#11110F]/15 bg-transparent text-xs font-medium text-[#11110F] hover:bg-[#11110F]/[0.05] cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(blog)}
                      className="min-h-[38px] px-3.5 rounded-[4px] border border-[#D81B38]/30 bg-transparent text-xs font-medium text-[#D81B38] hover:bg-[#D81B38] hover:text-[#FFFFFF] cursor-pointer transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete blog post?"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title || ''}"? This cannot be undone.`}
        confirmLabel="Delete Blog"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
