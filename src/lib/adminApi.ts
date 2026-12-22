export interface AdminAccount {
  id: string
  email: string
  createdAt: string
  updatedAt: string
  isCurrent?: boolean
}

export interface UploadedImage {
  id?: string
  url: string
  filename: string
  mimeType: string
  sizeBytes: number
}

export interface BlogCategory {
  id: string
  slug: string
  name: string
  postCount?: number
  createdAt?: string
  updatedAt?: string
}

export interface BlogSubheading {
  id: string
  heading: string
  content: string
}

export type BlogCategoryKey = string
export type BlogStatus = 'draft' | 'published'

export interface ManagedBlog {
  id: string
  slug: string
  title: string
  excerpt: string
  introduction: string
  conclusion: string
  subheadings: BlogSubheading[]
  contentHtml: string
  categoryKey: BlogCategoryKey
  categoryLabel: string
  categories: BlogCategory[]
  readTime: string
  status: BlogStatus
  publishedAt: string | null
  publishedDate: string
  date: string
  createdAt: string
  updatedAt: string
  coverImage: string
  image: string
  images: UploadedImage[]
}

export interface BlogSavePayload {
  title: string
  excerpt?: string
  introduction?: string
  conclusion?: string
  subheadings?: BlogSubheading[]
  contentHtml: string
  categoryKey?: BlogCategoryKey
  categoryIds?: string[]
  publishedDate?: string
  coverImage?: string
  status: BlogStatus
  images: UploadedImage[]
}

export const BLOG_CATEGORIES: { key: BlogCategoryKey; label: string }[] = [
  { key: 'engineering', label: 'Engineering & Growth' },
  { key: 'seo', label: 'Discovery & SEO' },
  { key: 'sales', label: 'Sales Acceleration' },
  { key: 'brand', label: 'Brand & Craft' },
  { key: 'ai', label: 'AI & Automation' },
]

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  let data: Record<string, unknown> = {}
  const contentType = res.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    data = (await res.json()) as Record<string, unknown>
  }

  if (!res.ok) {
    const msg =
      typeof data.error === 'string' && data.error
        ? data.error
        : `Request failed (${res.status})`
    throw new ApiError(msg, res.status)
  }

  return data as T
}

export const adminApi = {
  getSession: () => request<{ admin: AdminAccount }>('/api/auth/me'),

  login: (email: string, password: string) =>
    request<{ admin: AdminAccount }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  logout: () =>
    request<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
    }),

  listAdmins: () => request<{ admins: AdminAccount[] }>('/api/admin/admins'),

  createAdmin: (email: string, password: string) =>
    request<{ admin: AdminAccount }>('/api/admin/admins', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  updateAdmin: (id: string, payload: { email?: string; password?: string }) =>
    request<{ admin: AdminAccount }>(`/api/admin/admins/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteAdmin: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/admins/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  listPublicCategories: () => request<{ categories: BlogCategory[] }>('/api/categories'),

  listAdminCategories: () => request<{ categories: BlogCategory[] }>('/api/admin/categories'),

  createCategory: (name: string) =>
    request<{ category: BlogCategory }>('/api/admin/categories', {
      method: 'POST',
      body: JSON.stringify({ name }),
    }),

  renameCategory: (id: string, name: string) =>
    request<{ category: BlogCategory }>(`/api/admin/categories/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ name }),
    }),

  deleteCategory: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/categories/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  listPublicBlogs: (categorySlug?: string) => {
    const query =
      categorySlug && categorySlug !== 'all'
        ? `?category=${encodeURIComponent(categorySlug)}`
        : ''
    return request<{ blogs: ManagedBlog[] }>(`/api/blogs${query}`)
  },

  listAdminBlogs: () => request<{ blogs: ManagedBlog[] }>('/api/admin/blogs'),

  createBlog: (payload: BlogSavePayload) =>
    request<{ blog: ManagedBlog }>('/api/admin/blogs', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateBlog: (id: string, payload: BlogSavePayload) =>
    request<{ blog: ManagedBlog }>(`/api/admin/blogs/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteBlog: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/blogs/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  uploadImage: async (file: File): Promise<UploadedImage> => {
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      throw new ApiError(
        `Unsupported file type for "${file.name}". Please upload JPEG, PNG, GIF, or WebP images.`,
        400
      )
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      throw new ApiError(`"${file.name}" exceeds the 5 MB image size limit.`, 400)
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result || ''))
      reader.onerror = () => reject(new Error(`Failed to read "${file.name}".`))
      reader.readAsDataURL(file)
    })
    const res = await request<{ image: UploadedImage }>('/api/admin/uploads', {
      method: 'POST',
      body: JSON.stringify({ filename: file.name, dataUrl }),
    })
    return res.image
  },
}
