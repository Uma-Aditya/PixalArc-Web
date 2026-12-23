import { useCallback, useEffect, useState } from 'react'
import { AdminLogin } from '../components/admin/AdminLogin'
import { AdminManagementPanel } from '../components/admin/AdminManagementPanel'
import { AdminSidebar, type AdminTab } from '../components/admin/AdminSidebar'
import { BlogManagementPanel } from '../components/admin/BlogManagementPanel'
import { CategoryManagementPanel } from '../components/admin/CategoryManagementPanel'
import {
  adminApi,
  type AdminAccount,
  type BlogCategory,
  type ManagedBlog,
} from '../lib/adminApi'

interface AdminPageProps {
  onHeaderStateChange: (visible: boolean, isDark: boolean, activeSection?: string) => void
}

const ADMIN_API_ENABLED = import.meta.env.DEV || import.meta.env.VITE_ENABLE_BLOG_API === 'true'

export function AdminPage({ onHeaderStateChange }: AdminPageProps) {
  const [authChecked, setAuthChecked] = useState(!ADMIN_API_ENABLED)
  const [backendError, setBackendError] = useState<string | null>(
    ADMIN_API_ENABLED
      ? null
      : 'Admin backend is not connected on this host. Configure the API server to sign in and manage content.'
  )
  const [currentAdmin, setCurrentAdmin] = useState<AdminAccount | null>(null)
  const [activeTab, setActiveTab] = useState<AdminTab>('blogs')

  const [admins, setAdmins] = useState<AdminAccount[]>([])
  const [blogs, setBlogs] = useState<ManagedBlog[]>([])
  const [categories, setCategories] = useState<BlogCategory[]>([])
  const [loadingData, setLoadingData] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  )

  useEffect(() => {
    onHeaderStateChange(true, false, 'admin')
  }, [onHeaderStateChange])

  useEffect(() => {
    if (!feedback) return
    const timer = window.setTimeout(() => setFeedback(null), 5000)
    return () => window.clearTimeout(timer)
  }, [feedback])

  const loadDashboardData = useCallback(async () => {
    setLoadingData(true)
    try {
      const [adminsRes, blogsRes, categoriesRes] = await Promise.all([
        adminApi.listAdmins(),
        adminApi.listAdminBlogs(),
        adminApi.listAdminCategories(),
      ])
      setAdmins(adminsRes.admins)
      setBlogs(blogsRes.blogs)
      setCategories(categoriesRes.categories)
    } catch (err) {
      const status = (err as { status?: number })?.status
      if (status === 401) {
        setCurrentAdmin(null)
        return
      }
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to load dashboard data.',
      })
    } finally {
      setLoadingData(false)
    }
  }, [])

  useEffect(() => {
    if (!ADMIN_API_ENABLED) return
    let active = true
    adminApi
      .getSession()
      .then((res) => {
        if (!active) return
        setBackendError(null)
        setCurrentAdmin(res.admin)
      })
      .catch((err) => {
        if (!active) return
        setCurrentAdmin(null)
        const status = (err as { status?: number })?.status
        if (status && status !== 401) {
          setBackendError(
            err instanceof Error
              ? err.message
              : 'Admin backend is unavailable on this host.'
          )
        }
      })
      .finally(() => {
        if (active) setAuthChecked(true)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (currentAdmin) {
      void loadDashboardData()
    }
  }, [currentAdmin, loadDashboardData])

  const handleFeedback = useCallback((type: 'success' | 'error', message: string) => {
    setFeedback({ type, message })
  }, [])

  const handleUnauthorized = useCallback(() => {
    setCurrentAdmin(null)
    setFeedback({ type: 'error', message: 'Your session has expired. Please log in again.' })
  }, [])

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await adminApi.logout()
    } catch {
      // Clear local state regardless
    } finally {
      setLoggingOut(false)
      setCurrentAdmin(null)
      setAdmins([])
      setBlogs([])
      setCategories([])
      setFeedback(null)
    }
  }

  if (!authChecked) {
    return (
      <div className="min-h-dvh bg-[#FFFFFF] text-[#11110F] flex items-center justify-center pt-[20vw] sm:pt-[10vw]">
        <p className="text-body text-[#11110F]/60">Checking session…</p>
      </div>
    )
  }

  if (backendError) {
    return (
      <div className="min-h-[calc(100dvh-120px)] bg-[#FFFFFF] text-[#11110F] flex items-center justify-center px-4 pt-[24vw] sm:pt-[11vw] pb-[10vw]">
        <div className="w-full max-w-[480px] rounded-[6px] border border-[#D81B38]/30 bg-[#D81B38]/[0.05] p-6 sm:p-10 space-y-4">
          <div className="flex items-center gap-2 text-small">
            <span className="eyebrow-sq" />
            <span>Admin Portal</span>
          </div>
          <h1 className="text-medium font-normal m-0">Backend unavailable</h1>
          <p className="text-body text-[#11110F]/75 m-0">{backendError}</p>
        </div>
      </div>
    )
  }

  if (!currentAdmin) {
    return (
      <AdminLogin
        onSuccess={(admin) => {
          setFeedback(null)
          setCurrentAdmin(admin)
        }}
      />
    )
  }

  return (
    <div className="min-h-dvh bg-[#FFFFFF] text-[#11110F] pt-[24vw] sm:pt-[8.5vw] pb-[6vw] px-[var(--margin)]">
      <div className="flex flex-col md:flex-row gap-6 items-start">
        <AdminSidebar
          activeTab={activeTab}
          adminEmail={currentAdmin.email}
          blogCount={blogs.length}
          categoryCount={categories.length}
          adminCount={admins.length}
          loggingOut={loggingOut}
          onSelectTab={setActiveTab}
          onLogout={handleLogout}
        />

        <section className="flex-1 w-full min-w-0">
          {adminApi.isDemoMode() && (
            <div
              role="note"
              className="mb-5 px-4 py-3 rounded-[4px] border border-[#FFD83D] bg-[#FFD83D]/15 text-xs text-[#11110F]"
            >
              <strong>Local demo mode:</strong> No backend database is connected, so changes (blogs,
              categories, images, and admin accounts) are stored in this browser&apos;s{' '}
              <code>localStorage</code> only. Do not use demo mode for sensitive production data.
            </div>
          )}

          {feedback && (
            <div
              role={feedback.type === 'error' ? 'alert' : 'status'}
              className={`mb-5 px-4 py-3 rounded-[4px] border text-sm flex items-center justify-between gap-4 ${
                feedback.type === 'success'
                  ? 'bg-[#FFD83D]/25 border-[#FFD83D] text-[#11110F]'
                  : 'bg-[#D81B38]/[0.08] border-[#D81B38]/30 text-[#D81B38]'
              }`}
            >
              <span>{feedback.message}</span>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                className="bg-transparent border-0 text-xs text-current opacity-70 hover:opacity-100 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {loadingData && blogs.length === 0 && admins.length === 0 ? (
            <div className="p-10 rounded-[6px] border border-[#11110F]/10 text-body text-[#11110F]/60">
              Loading dashboard…
            </div>
          ) : activeTab === 'blogs' ? (
            <BlogManagementPanel
              blogs={blogs}
              categories={categories}
              onRefresh={loadDashboardData}
              onUnauthorized={handleUnauthorized}
              onFeedback={handleFeedback}
            />
          ) : activeTab === 'categories' ? (
            <CategoryManagementPanel
              categories={categories}
              onRefresh={loadDashboardData}
              onUnauthorized={handleUnauthorized}
              onFeedback={handleFeedback}
            />
          ) : (
            <AdminManagementPanel
              admins={admins}
              onRefresh={loadDashboardData}
              onUnauthorized={handleUnauthorized}
              onFeedback={handleFeedback}
            />
          )}
        </section>
      </div>
    </div>
  )
}
