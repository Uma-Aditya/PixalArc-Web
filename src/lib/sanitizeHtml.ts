const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'b',
  'strong',
  'i',
  'em',
  'u',
  's',
  'h1',
  'h2',
  'h3',
  'h4',
  'ul',
  'ol',
  'li',
  'blockquote',
  'code',
  'pre',
  'a',
  'img',
  'hr',
])

const ALLOWED_ATTRS: Record<string, Set<string>> = {
  a: new Set(['href', 'title', 'target', 'rel']),
  img: new Set(['src', 'alt', 'title']),
}

function isSafeUrl(url: string, allowRelative = true, allowImageData = false): boolean {
  const trimmed = url.trim()
  if (!trimmed) return false
  if (allowImageData && /^data:image\/(jpeg|png|gif|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return true
  }
  if (allowRelative && (trimmed.startsWith('/') || trimmed.startsWith('#'))) {
    return !trimmed.startsWith('//')
  }
  try {
    const parsed = new URL(trimmed, 'https://example.invalid')
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export function sanitizeHtml(input: string): string {
  if (!input) return ''
  if (typeof DOMParser === 'undefined') {
    return input.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
  }

  const parser = new DOMParser()
  const doc = parser.parseFromString(`<div>${input}</div>`, 'text/html')
  const root = doc.body.firstElementChild
  if (!root) return ''

  const cleanNode = (node: Node): void => {
    const children = Array.from(node.childNodes)
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as HTMLElement
        const tag = el.tagName.toLowerCase()
        if (!ALLOWED_TAGS.has(tag)) {
          if (tag === 'script' || tag === 'style' || tag === 'iframe' || tag === 'object' || tag === 'embed') {
            el.remove()
          } else {
            cleanNode(el)
            while (el.firstChild) {
              node.insertBefore(el.firstChild, el)
            }
            el.remove()
          }
          continue
        }

        const allowed = ALLOWED_ATTRS[tag] || new Set<string>()
        for (const attr of Array.from(el.attributes)) {
          const name = attr.name.toLowerCase()
          if (!allowed.has(name)) {
            el.removeAttribute(attr.name)
            continue
          }
          if (name === 'href' && !isSafeUrl(attr.value, true)) {
            el.removeAttribute(attr.name)
          }
          if (name === 'src' && !isSafeUrl(attr.value, true, tag === 'img')) {
            el.removeAttribute(attr.name)
          }
        }

        if (tag === 'a') {
          el.setAttribute('rel', 'noopener noreferrer')
          if (el.getAttribute('href')?.startsWith('http')) {
            el.setAttribute('target', '_blank')
          }
        }

        cleanNode(el)
      }
    }
  }

  cleanNode(root)
  return root.innerHTML
}
