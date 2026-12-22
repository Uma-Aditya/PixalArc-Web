import { useState, type FormEvent } from 'react'
import { adminApi, type AdminAccount } from '../../lib/adminApi'
import { ConfirmDialog } from './ConfirmDialog'

interface AdminManagementPanelProps {
  admins: AdminAccount[]
  onRefresh: () => Promise<void>
  onUnauthorized: () => void
  onFeedback: (type: 'success' | 'error', message: string) => void
}

export function AdminManagementPanel({
  admins,
  onRefresh,
  onUnauthorized,
  onFeedback,
}: AdminManagementPanelProps) {
  const [newEmail, setNewEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [creating, setCreating] = useState(false)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editEmail, setEditEmail] = useState('')
  const [editPassword, setEditPassword] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<AdminAccount | null>(null)
  const [deleting, setDeleting] = useState(false)

  const handleApiError = (err: unknown, fallback: string) => {
    const status = (err as { status?: number })?.status
    if (status === 401) {
      onUnauthorized()
      return
    }
    onFeedback('error', err instanceof Error ? err.message : fallback)
  }

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault()
    const email = newEmail.trim()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      onFeedback('error', 'Please enter a valid email address.')
      return
    }
    if (newPassword.length < 8) {
      onFeedback('error', 'Password must be at least 8 characters long.')
      return
    }

    setCreating(true)
    try {
      await adminApi.createAdmin(email, newPassword)
      setNewEmail('')
      setNewPassword('')
      await onRefresh()
      onFeedback('success', `Admin account created for ${email}.`)
    } catch (err) {
      handleApiError(err, 'Failed to create admin account.')
    } finally {
      setCreating(false)
    }
  }

  const startEdit = (admin: AdminAccount) => {
    setEditingId(admin.id)
    setEditEmail(admin.email)
    setEditPassword('')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditEmail('')
    setEditPassword('')
  }

  const handleSaveEdit = async (admin: AdminAccount) => {
    const trimmedEmail = editEmail.trim().toLowerCase()
    const emailChanged = trimmedEmail !== admin.email.toLowerCase()
    const passwordChanged = editPassword.length > 0

    if (!emailChanged && !passwordChanged) {
      onFeedback('error', 'Update the email address or enter a new password to save changes.')
      return
    }
    if (emailChanged && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      onFeedback('error', 'Please enter a valid email address.')
      return
    }
    if (passwordChanged && editPassword.length < 8) {
      onFeedback('error', 'New password must be at least 8 characters long.')
      return
    }

    setSavingEdit(true)
    try {
      await adminApi.updateAdmin(admin.id, {
        ...(emailChanged ? { email: trimmedEmail } : {}),
        ...(passwordChanged ? { password: editPassword } : {}),
      })
      cancelEdit()
      await onRefresh()
      onFeedback('success', 'Admin account updated successfully.')
    } catch (err) {
      handleApiError(err, 'Failed to update admin account.')
    } finally {
      setSavingEdit(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await adminApi.deleteAdmin(deleteTarget.id)
      const deletedEmail = deleteTarget.email
      setDeleteTarget(null)
      await onRefresh()
      onFeedback('success', `Deleted admin account ${deletedEmail}.`)
    } catch (err) {
      handleApiError(err, 'Failed to delete admin account.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-medium font-normal m-0">Admin Management</h2>
        <p className="text-body text-[#11110F]/65 mt-1 m-0">
          Add, update, reset passwords, or remove administrator accounts.
        </p>
      </div>

      {/* Add Admin Form */}
      <form
        onSubmit={handleCreate}
        noValidate
        className="p-5 sm:p-6 rounded-[6px] border border-[#11110F]/15 bg-[#11110F]/[0.02] space-y-4"
      >
        <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-medium">
          <span className="eyebrow-sq" />
          <span>Add a new admin</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-5">
            <label htmlFor="new-admin-email" className="block text-xs font-medium mb-1.5">
              Email address
            </label>
            <input
              id="new-admin-email"
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="new.admin@pixelarc.co.in"
              className="w-full min-h-[44px] bg-[#FFFFFF] text-[#11110F] placeholder:text-[#11110F]/35 rounded-[4px] px-3 py-2 text-sm border border-[#11110F]/15 focus:border-[#11110F] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-4">
            <label htmlFor="new-admin-password" className="block text-xs font-medium mb-1.5">
              Password (min 8 chars)
            </label>
            <input
              id="new-admin-password"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Strong password"
              className="w-full min-h-[44px] bg-[#FFFFFF] text-[#11110F] placeholder:text-[#11110F]/35 rounded-[4px] px-3 py-2 text-sm border border-[#11110F]/15 focus:border-[#11110F] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={creating}
              className="w-full min-h-[44px] px-4 rounded-[4px] bg-[#FFD83D] text-[#11110F] text-sm font-medium border-0 cursor-pointer hover:brightness-95 transition-all disabled:opacity-60"
            >
              {creating ? 'Adding…' : '+ Add Admin'}
            </button>
          </div>
        </div>
      </form>

      {/* Existing Admins List */}
      <div className="rounded-[6px] border border-[#11110F]/15 overflow-hidden bg-[#FFFFFF]">
        <div className="px-5 py-3.5 bg-[#11110F]/[0.04] border-b border-[#11110F]/10 flex items-center justify-between">
          <span className="text-xs uppercase tracking-wider font-medium text-[#11110F]/75">
            Existing Admins ({admins.length})
          </span>
        </div>

        <ul role="list" className="divide-y divide-[#11110F]/10 list-none m-0 p-0">
          {admins.map((admin) => {
            const isEditing = editingId === admin.id
            const createdLabel = new Date(admin.createdAt).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })

            return (
              <li key={admin.id} className="p-5">
                {isEditing ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor={`edit-email-${admin.id}`}
                          className="block text-xs font-medium mb-1"
                        >
                          Email address
                        </label>
                        <input
                          id={`edit-email-${admin.id}`}
                          type="email"
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          className="w-full min-h-[42px] bg-[#11110F]/[0.04] text-[#11110F] rounded-[4px] px-3 py-2 text-sm border border-[#11110F]/15 focus:border-[#11110F] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`edit-pass-${admin.id}`}
                          className="block text-xs font-medium mb-1"
                        >
                          New password (leave blank to keep current)
                        </label>
                        <input
                          id={`edit-pass-${admin.id}`}
                          type="password"
                          autoComplete="new-password"
                          value={editPassword}
                          onChange={(e) => setEditPassword(e.target.value)}
                          placeholder="Min 8 characters"
                          className="w-full min-h-[42px] bg-[#11110F]/[0.04] text-[#11110F] placeholder:text-[#11110F]/35 rounded-[4px] px-3 py-2 text-sm border border-[#11110F]/15 focus:border-[#11110F] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={savingEdit}
                        onClick={() => handleSaveEdit(admin)}
                        className="min-h-[40px] px-4 rounded-[4px] bg-[#FFD83D] text-[#11110F] text-xs font-medium border-0 cursor-pointer hover:brightness-95 disabled:opacity-60"
                      >
                        {savingEdit ? 'Saving…' : 'Save changes'}
                      </button>
                      <button
                        type="button"
                        disabled={savingEdit}
                        onClick={cancelEdit}
                        className="min-h-[40px] px-4 rounded-[4px] bg-transparent border border-[#11110F]/15 text-[#11110F] text-xs cursor-pointer hover:bg-[#11110F]/[0.05]"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium text-[#11110F] break-all">
                          {admin.email}
                        </span>
                        {admin.isCurrent && (
                          <span className="text-[11px] uppercase tracking-wider px-2 py-0.5 rounded-[3px] bg-[#FFD83D] text-[#11110F] font-medium">
                            You
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#11110F]/50 mt-1 m-0">
                        Added {createdLabel}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(admin)}
                        className="min-h-[38px] px-3.5 rounded-[4px] border border-[#11110F]/15 bg-transparent text-xs font-medium text-[#11110F] hover:bg-[#11110F]/[0.05] cursor-pointer transition-colors"
                      >
                        Edit / Reset Password
                      </button>
                      <button
                        type="button"
                        disabled={admin.isCurrent || admins.length <= 1}
                        onClick={() => setDeleteTarget(admin)}
                        title={
                          admin.isCurrent
                            ? 'You cannot delete your own active account'
                            : admins.length <= 1
                              ? 'At least one admin must remain'
                              : 'Delete admin'
                        }
                        className="min-h-[38px] px-3.5 rounded-[4px] border border-[#D81B38]/30 bg-transparent text-xs font-medium text-[#D81B38] hover:bg-[#D81B38] hover:text-[#FFFFFF] cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-[#D81B38]"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete admin account?"
        message={`Are you sure you want to delete "${deleteTarget?.email || ''}"? They will immediately lose access to the Admin Portal.`}
        confirmLabel="Delete Admin"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
