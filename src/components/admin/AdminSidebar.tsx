import { useState } from 'react'
import { Link } from 'react-router-dom'

export type AdminTab = 'blogs' | 'categories' | 'admins'

interface AdminSidebarProps {
  activeTab: AdminTab
  adminEmail: string
  blogCount: number
  categoryCount: number
  adminCount: number
  loggingOut: boolean
  onSelectTab: (tab: AdminTab) => void
  onLogout: () => void
}

export function AdminSidebar({
  activeTab,
  adminEmail,
  blogCount,
  categoryCount,
  adminCount,
  loggingOut,
  onSelectTab,
  onLogout,
}: AdminSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleSelect = (tab: AdminTab) => {
    onSelectTab(tab)
    setMobileOpen(false)
  }

  return (
    <aside className="bg-[#11110F] text-[#FFFFFF] md:w-[270px] shrink-0 md:min-h-[calc(100dvh-100px)] rounded-[6px] p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between md:mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#FFD83D] font-medium">
              <span className="eyebrow-sq" />
              <span>Admin Portal</span>
            </div>
            <p className="text-xs text-[#FFFFFF]/55 mt-1.5 mb-0 truncate max-w-[200px]" title={adminEmail}>
              {adminEmail}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            className="md:hidden min-h-[40px] px-3 rounded-[4px] border border-[#FFFFFF]/20 bg-transparent text-[#FFFFFF] text-xs cursor-pointer"
          >
            {mobileOpen ? 'Close' : 'Menu'}
          </button>
        </div>

        <nav
          aria-label="Admin dashboard navigation"
          className={`${mobileOpen ? 'flex' : 'hidden'} md:flex flex-col gap-2 mt-5 md:mt-0`}
        >
          <button
            type="button"
            onClick={() => handleSelect('blogs')}
            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-[4px] text-left text-sm font-medium flex items-center justify-between border-0 cursor-pointer transition-colors ${
              activeTab === 'blogs'
                ? 'bg-[#FFD83D] text-[#11110F]'
                : 'bg-transparent text-[#FFFFFF]/80 hover:bg-[#FFFFFF]/10'
            }`}
          >
            <span>Blog Management</span>
            <span
              className={`text-xs px-2 py-0.5 rounded-[3px] ${
                activeTab === 'blogs' ? 'bg-[#11110F]/15 text-[#11110F]' : 'bg-[#FFFFFF]/10 text-[#FFFFFF]/70'
              }`}
            >
              {blogCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSelect('categories')}
            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-[4px] text-left text-sm font-medium flex items-center justify-between border-0 cursor-pointer transition-colors ${
              activeTab === 'categories'
                ? 'bg-[#FFD83D] text-[#11110F]'
                : 'bg-transparent text-[#FFFFFF]/80 hover:bg-[#FFFFFF]/10'
            }`}
          >
            <span>Categories</span>
            <span
              className={`text-xs px-2 py-0.5 rounded-[3px] ${
                activeTab === 'categories' ? 'bg-[#11110F]/15 text-[#11110F]' : 'bg-[#FFFFFF]/10 text-[#FFFFFF]/70'
              }`}
            >
              {categoryCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSelect('admins')}
            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-[4px] text-left text-sm font-medium flex items-center justify-between border-0 cursor-pointer transition-colors ${
              activeTab === 'admins'
                ? 'bg-[#FFD83D] text-[#11110F]'
                : 'bg-transparent text-[#FFFFFF]/80 hover:bg-[#FFFFFF]/10'
            }`}
          >
            <span>Admin Management</span>
            <span
              className={`text-xs px-2 py-0.5 rounded-[3px] ${
                activeTab === 'admins' ? 'bg-[#11110F]/15 text-[#11110F]' : 'bg-[#FFFFFF]/10 text-[#FFFFFF]/70'
              }`}
            >
              {adminCount}
            </span>
          </button>
        </nav>
      </div>

      <div className={`${mobileOpen ? 'flex' : 'hidden'} md:flex flex-col gap-2 mt-6 pt-5 border-t border-[#FFFFFF]/15`}>
        <Link
          to="/blogs"
          className="w-full min-h-[40px] px-3.5 py-2 rounded-[4px] text-sm text-[#FFFFFF]/75 hover:text-[#FFFFFF] hover:bg-[#FFFFFF]/10 no-underline flex items-center transition-colors"
        >
          View public blogs →
        </Link>
        <button
          type="button"
          disabled={loggingOut}
          onClick={onLogout}
          className="w-full min-h-[44px] px-3.5 py-2 rounded-[4px] text-left text-sm font-medium text-[#FFFFFF] bg-[#D81B38]/90 hover:bg-[#D81B38] border-0 cursor-pointer transition-colors disabled:opacity-60"
        >
          {loggingOut ? 'Logging out…' : 'Logout'}
        </button>
      </div>
    </aside>
  )
}
