import { useEffect } from 'react'

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onCancel()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, loading, onCancel])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[400] bg-[#11110F]/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={() => {
        if (!loading) onCancel()
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-desc"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] rounded-[6px] bg-[#FFFFFF] text-[#11110F] p-6 sm:p-8 shadow-2xl border border-[#11110F]/10"
      >
        <div className="flex items-center gap-2 extra-small-text uppercase tracking-wider text-[#D81B38] font-medium mb-3">
          <span className="eyebrow-sq" />
          <span>Confirm action</span>
        </div>
        <h3 id="confirm-dialog-title" className="text-medium font-normal m-0 mb-2">
          {title}
        </h3>
        <p id="confirm-dialog-desc" className="text-body text-[#11110F]/70 m-0 mb-6">
          {message}
        </p>
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="min-h-[44px] px-4 py-2 rounded-[4px] border border-[#11110F]/15 bg-transparent text-[#11110F] text-sm font-medium hover:bg-[#11110F]/[0.05] transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="min-h-[44px] px-5 py-2 rounded-[4px] border-0 bg-[#D81B38] text-[#FFFFFF] text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Deleting…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
