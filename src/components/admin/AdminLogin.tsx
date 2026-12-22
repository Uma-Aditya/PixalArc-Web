import { useState, type FormEvent } from 'react'
import { adminApi, type AdminAccount } from '../../lib/adminApi'

interface AdminLoginProps {
  onSuccess: (admin: AdminAccount) => void
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    const trimmedEmail = email.trim()
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.')
      return
    }
    if (!password) {
      setError('Please enter your password.')
      return
    }

    setLoading(true)
    try {
      const { admin } = await adminApi.login(trimmedEmail, password)
      onSuccess(admin)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100dvh-120px)] bg-[#FFFFFF] text-[#11110F] flex items-center justify-center px-4 pt-[24vw] sm:pt-[11vw] pb-[10vw]">
      <div className="w-full max-w-[460px] rounded-[6px] border border-[#11110F]/15 bg-[#FFFFFF] p-6 sm:p-10">
        <div className="flex items-center gap-2 text-small mb-4">
          <span className="eyebrow-sq" />
          <span>Admin Portal</span>
        </div>
        <h1 className="text-[8vw] sm:text-[2.8vw] leading-[0.98] tracking-[-0.04em] font-normal m-0">
          Sign in to <span className="text-[#D81B38]">pixelarc</span>
        </h1>
        <p className="text-body text-[#11110F]/65 mt-3 mb-8 m-0">
          Enter your administrator credentials to manage admins and blog posts.
        </p>

        {error && (
          <div
            role="alert"
            className="mb-5 px-4 py-3 rounded-[4px] bg-[#D81B38]/[0.08] border border-[#D81B38]/30 text-sm text-[#D81B38]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label htmlFor="admin-login-email" className="block text-sm font-medium mb-1.5">
              Email address
            </label>
            <input
              id="admin-login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@pixelarc.co.in"
              className="w-full min-h-[44px] bg-[#11110F]/[0.05] text-[#11110F] placeholder:text-[#11110F]/35 rounded-[4px] px-3.5 py-2.5 text-sm border border-transparent focus:border-[#11110F] focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label htmlFor="admin-login-password" className="block text-sm font-medium mb-1.5">
              Password
            </label>
            <input
              id="admin-login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full min-h-[44px] bg-[#11110F]/[0.05] text-[#11110F] placeholder:text-[#11110F]/35 rounded-[4px] px-3.5 py-2.5 text-sm border border-transparent focus:border-[#11110F] focus:outline-none transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[46px] rounded-[4px] bg-[#FFD83D] text-[#11110F] font-medium text-sm border-0 cursor-pointer hover:brightness-95 active:scale-[0.99] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
          >
            <span
              className="inline-block w-2.5 h-2.5 bg-[#11110F] shrink-0"
              aria-hidden="true"
            />
            <span>{loading ? 'Signing in…' : 'Login'}</span>
          </button>
        </form>
      </div>
    </div>
  )
}
