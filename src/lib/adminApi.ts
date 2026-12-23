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

import { demoStore } from './demoStore'

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

let usingDemoFallback = false

async function requestWithFallback<T>(
  url: string,
  options: RequestInit,
  fallback: () => T
): Promise<T> {
  if (usingDemoFallback) {
    return fallback()
  }

  let res: Response
  try {
    res = await fetch(url, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    })
  } catch {
    usingDemoFallback = true
    return fallback()
  }

  const contentType = res.headers.get('content-type') || ''
  // On static hosts (e.g. Vercel without backend), /api/* returns 404/405/HTML SPA fallback
  if (
    !contentType.includes('application/json') &&
    (res.status === 404 || res.status === 405 || res.status >= 500 || res.ok)
  ) {
    usingDemoFallback = true
    return fallback()
  }

  if (res.status === 404 && !contentType.includes('application/json')) {
    usingDemoFallback = true
    return fallback()
  }

  let data: Record<string, unknown> = {}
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
  isDemoMode: () => usingDemoFallback,

  getSession: () =>
    requestWithFallback<{ admin: AdminAccount }>('/api/auth/me', {}, () => demoStore.getSession()),

  login: (email: string, password: string) =>
    requestWithFallback<{ admin: AdminAccount }>(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      },
      () => demoStore.login(email, password)
    ),

  logout: () =>
    requestWithFallback<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }, () =>
      demoStore.logout()
    ),

  listAdmins: () =>
    requestWithFallback<{ admins: AdminAccount[] }>('/api/admin/admins', {}, () =>
      demoStore.listAdmins()
    ),

  createAdmin: (email: string, password: string) =>
    requestWithFallback<{ admin: AdminAccount }>(
      '/api/admin/admins',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      },
      () => demoStore.createAdmin(email, password)
    ),

  updateAdmin: (id: string, payload: { email?: string; password?: string }) =>
    requestWithFallback<{ admin: AdminAccount }>(
      `/api/admin/admins/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
      () => demoStore.updateAdmin(id, payload)
    ),

  deleteAdmin: (id: string) =>
    requestWithFallback<{ ok: boolean }>(
      `/api/admin/admins/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      () => demoStore.deleteAdmin(id)
    ),

  listPublicCategories: () =>
    requestWithFallback<{ categories: BlogCategory[] }>('/api/categories', {}, () =>
      demoStore.listPublicCategories()
    ),

  listAdminCategories: () =>
    requestWithFallback<{ categories: BlogCategory[] }>('/api/admin/categories', {}, () =>
      demoStore.listAdminCategories()
    ),

  createCategory: (name: string) =>
    requestWithFallback<{ category: BlogCategory }>(
      '/api/admin/categories',
      {
        method: 'POST',
        body: JSON.stringify({ name }),
      },
      () => demoStore.createCategory(name)
    ),

  renameCategory: (id: string, name: string) =>
    requestWithFallback<{ category: BlogCategory }>(
      `/api/admin/categories/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ name }),
      },
      () => demoStore.renameCategory(id, name)
    ),

  deleteCategory: (id: string) =>
    requestWithFallback<{ ok: boolean }>(
      `/api/admin/categories/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      () => demoStore.deleteCategory(id)
    ),

  listPublicBlogs: (categorySlug?: string) => {
    const query =
      categorySlug && categorySlug !== 'all'
        ? `?category=${encodeURIComponent(categorySlug)}`
        : ''
    return requestWithFallback<{ blogs: ManagedBlog[] }>(`/api/blogs${query}`, {}, () =>
      demoStore.listPublicBlogs(categorySlug)
    )
  },

  listAdminBlogs: () =>
    requestWithFallback<{ blogs: ManagedBlog[] }>('/api/admin/blogs', {}, () =>
      demoStore.listAdminBlogs()
    ),

  createBlog: (payload: BlogSavePayload) =>
    requestWithFallback<{ blog: ManagedBlog }>(
      '/api/admin/blogs',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      () => demoStore.createBlog(payload)
    ),

  updateBlog: (id: string, payload: BlogSavePayload) =>
    requestWithFallback<{ blog: ManagedBlog }>(
      `/api/admin/blogs/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      () => demoStore.updateBlog(id, payload)
    ),

  deleteBlog: (id: string) =>
    requestWithFallback<{ ok: boolean }>(
      `/api/admin/blogs/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      () => demoStore.deleteBlog(id)
    ),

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
    const res = await requestWithFallback<{ image: UploadedImage }>(
      '/api/admin/uploads',
      {
        method: 'POST',
        body: JSON.stringify({ filename: file.name, dataUrl }),
      },
      () => ({ image: demoStore.saveUploadedImage(file, dataUrl) })
    )
    return res.image
  },
}
