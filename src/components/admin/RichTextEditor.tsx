import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type ChangeEvent } from 'react'
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES } from '../../lib/adminApi'

export interface RichTextEditorHandle {
  insertImage: (url: string, alt?: string) => void
  insertHtml: (html: string) => void
  focus: () => void
}

interface RichTextEditorProps {
  value: string
  onChange: (html: string) => void
  onUploadImage?: (file: File) => Promise<{ url: string; filename: string } | null>
  onError?: (message: string) => void
  placeholder?: string
}

interface ToolbarAction {
  label: string
  title: string
  command: string
  arg?: string
}

const TOOLBAR_ACTIONS: ToolbarAction[] = [
  { label: 'B', title: 'Bold', command: 'bold' },
  { label: 'I', title: 'Italic', command: 'italic' },
  { label: 'U', title: 'Underline', command: 'underline' },
  { label: 'H1', title: 'Heading 1', command: 'formatBlock', arg: 'H1' },
  { label: 'H2', title: 'Heading 2', command: 'formatBlock', arg: 'H2' },
  { label: 'H3', title: 'Heading 3', command: 'formatBlock', arg: 'H3' },
  { label: 'H4', title: 'Heading 4', command: 'formatBlock', arg: 'H4' },
  { label: 'P', title: 'Paragraph', command: 'formatBlock', arg: 'P' },
  { label: '• List', title: 'Bullet list', command: 'insertUnorderedList' },
  { label: '1. List', title: 'Numbered list', command: 'insertOrderedList' },
  { label: '“ ”', title: 'Blockquote', command: 'formatBlock', arg: 'BLOCKQUOTE' },
]

function escapeAttr(text: string): string {
  return String(text || '')
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

export const RichTextEditor = forwardRef<RichTextEditorHandle, RichTextEditorProps>(
  function RichTextEditor(
    {
      value,
      onChange,
      onUploadImage,
      onError,
      placeholder = 'Write your blog post content here…',
    },
    ref
  ) {
    const editorRef = useRef<HTMLDivElement | null>(null)
    const imageInputRef = useRef<HTMLInputElement | null>(null)
    const savedRangeRef = useRef<Range | null>(null)
    const lastHtmlRef = useRef(value)
    const [insertingImage, setInsertingImage] = useState(false)

    useEffect(() => {
      const el = editorRef.current
      if (!el) return
      if (value !== lastHtmlRef.current) {
        el.innerHTML = value
        lastHtmlRef.current = value
      }
    }, [value])

    // Sync initial HTML on mount
    useEffect(() => {
      const el = editorRef.current
      if (!el) return
      if (value && el.innerHTML !== value) {
        el.innerHTML = value
        lastHtmlRef.current = value
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const saveSelection = () => {
      const sel = window.getSelection()
      const el = editorRef.current
      if (!sel || sel.rangeCount === 0 || !el) return
      const range = sel.getRangeAt(0)
      if (el.contains(range.commonAncestorContainer)) {
        savedRangeRef.current = range.cloneRange()
      }
    }

    const restoreSelection = () => {
      const sel = window.getSelection()
      const range = savedRangeRef.current
      if (!sel || !range) return
      sel.removeAllRanges()
      sel.addRange(range)
    }

    const emitChange = () => {
      const el = editorRef.current
      if (!el) return
      const html = el.innerHTML
      lastHtmlRef.current = html
      onChange(html)
    }

    const insertHtmlAtCursor = (html: string) => {
      const el = editorRef.current
      if (!el) return
      el.focus()
      restoreSelection()
      const inserted = document.execCommand('insertHTML', false, html)
      if (!inserted) {
        el.insertAdjacentHTML('beforeend', html)
      }
      emitChange()
      saveSelection()
    }

    useImperativeHandle(ref, () => ({
      insertImage: (url: string, alt = 'Blog image') => {
        const safeUrl = escapeAttr(url)
        const safeAlt = escapeAttr(alt)
        insertHtmlAtCursor(`<p><img src="${safeUrl}" alt="${safeAlt}" /></p><p><br /></p>`)
      },
      insertHtml: (html: string) => {
        insertHtmlAtCursor(html)
      },
      focus: () => {
        editorRef.current?.focus()
      },
    }))

    const runCommand = (command: string, arg?: string) => {
      const el = editorRef.current
      if (!el) return
      el.focus()
      document.execCommand(command, false, arg)
      emitChange()
      saveSelection()
    }

    const insertLink = () => {
      saveSelection()
      const url = window.prompt('Enter URL (https://… or /path):')
      if (!url) return
      const trimmed = url.trim()
      if (!/^(https?:\/\/|\/)/i.test(trimmed)) {
        onError?.('Please enter a valid URL starting with https://, http://, or /.')
        return
      }
      const el = editorRef.current
      if (!el) return
      el.focus()
      restoreSelection()
      const sel = window.getSelection()
      if (sel && sel.isCollapsed) {
        insertHtmlAtCursor(
          `<a href="${escapeAttr(trimmed)}" target="_blank" rel="noopener noreferrer">${escapeAttr(trimmed)}</a>`
        )
      } else {
        document.execCommand('createLink', false, trimmed)
        emitChange()
      }
    }

    const handleInlineImagePick = async (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      e.target.value = ''
      if (!file || !onUploadImage) return

      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        onError?.(`Invalid file type for "${file.name}". Only JPEG, PNG, GIF, and WebP are allowed.`)
        return
      }
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        onError?.(`"${file.name}" exceeds the maximum allowed size of 5 MB.`)
        return
      }

      setInsertingImage(true)
      try {
        const uploaded = await onUploadImage(file)
        if (uploaded) {
          insertHtmlAtCursor(
            `<p><img src="${escapeAttr(uploaded.url)}" alt="${escapeAttr(uploaded.filename)}" /></p><p><br /></p>`
          )
        }
      } finally {
        setInsertingImage(false)
      }
    }

    return (
      <div className="rounded-[4px] border border-[#11110F]/15 overflow-hidden bg-[#FFFFFF]">
        <div
          role="toolbar"
          aria-label="Rich text formatting toolbar"
          className="flex flex-wrap items-center gap-1 p-2 bg-[#11110F]/[0.04] border-b border-[#11110F]/10"
        >
          {TOOLBAR_ACTIONS.map((action) => (
            <button
              key={action.title}
              type="button"
              title={action.title}
              onMouseDown={(e) => {
                e.preventDefault()
                runCommand(action.command, action.arg)
              }}
              className={`min-h-[32px] px-2.5 py-1 rounded-[3px] bg-[#FFFFFF] border border-[#11110F]/15 text-xs font-medium text-[#11110F] hover:bg-[#FFD83D] transition-colors cursor-pointer ${
                action.title === 'Bold'
                  ? 'font-bold'
                  : action.title === 'Italic'
                    ? 'italic'
                    : action.title === 'Underline'
                      ? 'underline'
                      : ''
              }`}
            >
              {action.label}
            </button>
          ))}
          <button
            type="button"
            title="Insert link"
            onMouseDown={(e) => {
              e.preventDefault()
              insertLink()
            }}
            className="min-h-[32px] px-2.5 py-1 rounded-[3px] bg-[#FFFFFF] border border-[#11110F]/15 text-xs font-medium text-[#11110F] hover:bg-[#FFD83D] transition-colors cursor-pointer"
          >
            Link
          </button>
          {onUploadImage && (
            <>
              <button
                type="button"
                title="Insert image"
                disabled={insertingImage}
                onMouseDown={(e) => {
                  e.preventDefault()
                  saveSelection()
                  imageInputRef.current?.click()
                }}
                className="min-h-[32px] px-2.5 py-1 rounded-[3px] bg-[#FFFFFF] border border-[#11110F]/15 text-xs font-medium text-[#11110F] hover:bg-[#FFD83D] transition-colors cursor-pointer disabled:opacity-50"
              >
                {insertingImage ? 'Uploading…' : 'Image'}
              </button>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                onChange={handleInlineImagePick}
                className="hidden"
              />
            </>
          )}
          <button
            type="button"
            title="Clear formatting"
            onMouseDown={(e) => {
              e.preventDefault()
              runCommand('removeFormat')
            }}
            className="min-h-[32px] px-2.5 py-1 rounded-[3px] bg-[#FFFFFF] border border-[#11110F]/15 text-xs text-[#11110F]/70 hover:text-[#11110F] hover:bg-[#11110F]/[0.06] transition-colors cursor-pointer"
          >
            Clear
          </button>
        </div>

        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          data-placeholder={placeholder}
          onInput={emitChange}
          onBlur={() => {
            saveSelection()
            emitChange()
          }}
          onKeyUp={saveSelection}
          onMouseUp={saveSelection}
          className="rich-editor-content min-h-[240px] max-h-[520px] overflow-y-auto px-4 py-3 text-sm leading-relaxed text-[#11110F] focus:outline-none [&_h1]:text-2xl [&_h1]:font-medium [&_h1]:mt-5 [&_h1]:mb-2 [&_h2]:text-xl [&_h2]:font-medium [&_h2]:mt-5 [&_h2]:mb-2 [&_h3]:text-lg [&_h3]:font-medium [&_h3]:mt-4 [&_h3]:mb-1.5 [&_h4]:text-base [&_h4]:font-medium [&_h4]:mt-3 [&_h4]:mb-1 [&_p]:my-2.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-2.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-2.5 [&_blockquote]:border-l-2 [&_blockquote]:border-[#FFD83D] [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-[#11110F]/75 [&_a]:underline [&_a]:text-[#D81B38] [&_img]:max-w-full [&_img]:rounded-[4px] [&_img]:my-3"
        />
      </div>
    )
  }
)
