import { useState, type FormEvent } from 'react'
import { adminApi, type BlogCategory } from '../../lib/adminApi'
import { ConfirmDialog } from './ConfirmDialog'

interface CategoryManagementPanelProps {
  categories: BlogCategory[]
  onRefresh: () => Promise<void>
  onUnauthorized: () => void
  onFeedback: (type: 'success' | 'error', message: string) => void
}

export function CategoryManagementPanel({
  categories,
  onRefresh,
  onUnauthorized,
  onFeedback,
}: CategoryManagementPanelProps) {
  const [newName, setNewName] = useState('')
  const [creating, setCreating] = useState(false)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')
  const [savingId, setSavingId] = useState<string | null>(null)

  const [deleteTarget, setDeleteTarget] = useState<BlogCategory | null>(null)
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
    const trimmed = newName.trim()
    if (!trimmed) {
      onFeedback('error', 'Please enter a category name.')
      return
    }
    setCreating(true)
    try {
      const res = await adminApi.createCategory(trimmed)
      setNewName('')
      await onRefresh()
      onFeedback('success', `Created category "${res.category.name}".`)
    } catch (err) {
      handleApiError(err, 'Failed to create category.')
    } finally {
      setCreating(false)
    }
  }

  const startEdit = (cat: BlogCategory) => {
    setEditingId(cat.id)
    setEditingName(cat.name)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditingName('')
  }

  const handleRename = async (cat: BlogCategory) => {
    const trimmed = editingName.trim()
    if (!trimmed) {
      onFeedback('error', 'Category name cannot be empty.')
      return
    }
    if (trimmed === cat.name) {
      cancelEdit()
      return
    }
    setSavingId(cat.id)
    try {
      await adminApi.renameCategory(cat.id, trimmed)
      cancelEdit()
      await onRefresh()
      onFeedback('success', `Renamed "${cat.name}" to "${trimmed}".`)
    } catch (err) {
      handleApiError(err, 'Failed to rename category.')
    } finally {
      setSavingId(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await adminApi.deleteCategory(deleteTarget.id)
      const removedName = deleteTarget.name
      setDeleteTarget(null)
      await onRefresh()
      onFeedback('success', `Deleted category "${removedName}".`)
    } catch (err) {
      handleApiError(err, 'Failed to delete category.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-medium font-normal m-0">Category Management</h2>
        <p className="text-body text-[#11110F]/65 mt-1 m-0">
          Add, rename, and delete dynamic blog categories. Assign one or multiple categories to any
          post and let readers filter articles on the public blog page.
        </p>
      </div>

      {/* Add Category Form */}
      <form
        onSubmit={handleCreate}
        className="p-5 rounded-[6px] border border-[#11110F]/15 bg-[#FFFFFF] flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
      >
        <div className="flex-1">
          <label htmlFor="new-category-name" className="block text-xs font-medium mb-1.5">
            New category name
          </label>
          <input
            id="new-category-name"
            type="text"
            maxLength={60}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g. Environment, Technology, Healthcare"
            className="w-full min-h-[44px] bg-[#11110F]/[0.04] text-[#11110F] placeholder:text-[#11110F]/35 rounded-[4px] px-3.5 py-2.5 text-sm border border-transparent focus:border-[#11110F] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={creating}
          className="min-h-[44px] px-5 rounded-[4px] bg-[#FFD83D] text-[#11110F] text-sm font-medium border-0 cursor-pointer hover:brightness-95 transition-all shrink-0 disabled:opacity-60"
        >
          {creating ? 'Adding…' : '+ Add Category'}
        </button>
      </form>

      {/* Category List */}
      {categories.length === 0 ? (
        <div className="p-10 rounded-[6px] border border-[#11110F]/15 text-center bg-[#11110F]/[0.02]">
          <p className="text-body text-[#11110F]/65 m-0">
            No categories yet. Add your first category above.
          </p>
        </div>
      ) : (
        <div className="rounded-[6px] border border-[#11110F]/15 overflow-hidden bg-[#FFFFFF]">
          <ul role="list" className="divide-y divide-[#11110F]/10 list-none m-0 p-0">
            {categories.map((cat) => {
              const isEditing = editingId === cat.id
              const isSaving = savingId === cat.id
              const count = cat.postCount ?? 0

              return (
                <li
                  key={cat.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#11110F]/[0.02] transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    {isEditing ? (
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <input
                          type="text"
                          maxLength={60}
                          autoFocus
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault()
                              void handleRename(cat)
                            } else if (e.key === 'Escape') {
                              cancelEdit()
                            }
                          }}
                          aria-label={`Rename ${cat.name}`}
                          className="min-h-[40px] flex-1 bg-[#11110F]/[0.04] text-[#11110F] rounded-[4px] px-3 py-1.5 text-sm border border-[#11110F]/30 focus:border-[#11110F] focus:outline-none"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => handleRename(cat)}
                            className="min-h-[38px] px-3.5 rounded-[4px] bg-[#FFD83D] text-[#11110F] text-xs font-medium border-0 cursor-pointer disabled:opacity-60"
                          >
                            {isSaving ? 'Saving…' : 'Save'}
                          </button>
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={cancelEdit}
                            className="min-h-[38px] px-3 rounded-[4px] border border-[#11110F]/15 bg-transparent text-xs text-[#11110F]/75 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="eyebrow-sq" aria-hidden="true" />
                        <span className="text-sm sm:text-base font-medium text-[#11110F]">
                          {cat.name}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded-[3px] bg-[#11110F]/[0.06] text-[#11110F]/65">
                          /{cat.slug}
                        </span>
                        <span className="text-xs text-[#11110F]/55">
                          {count} post{count === 1 ? '' : 's'}
                        </span>
                      </div>
                    )}
                  </div>

                  {!isEditing && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(cat)}
                        className="min-h-[38px] px-3.5 rounded-[4px] border border-[#11110F]/15 bg-transparent text-xs font-medium text-[#11110F] hover:bg-[#11110F]/[0.05] cursor-pointer"
                      >
                        Rename
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cat)}
                        className="min-h-[38px] px-3.5 rounded-[4px] border border-[#D81B38]/30 bg-transparent text-xs font-medium text-[#D81B38] hover:bg-[#D81B38] hover:text-[#FFFFFF] cursor-pointer transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete category?"
        message={`Are you sure you want to delete "${deleteTarget?.name || ''}"? Posts linked to this category will keep their content and any other assigned categories.`}
        confirmLabel="Delete Category"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
