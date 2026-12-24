import { useCallback, useEffect, useRef, useState } from 'react'
import { useDialogA11y } from '../lib/useDialogA11y'

interface CalendarPickerProps {
  value: string
  onChange: (isoDate: string) => void
  className?: string
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

function formatDisplayDate(iso: string): string {
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  return `${String(d).padStart(2, '0')} ${MONTHS[m - 1].slice(0, 3)} ${y}`
}

export function CalendarPicker({ value, onChange, className = '' }: CalendarPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const today = new Date()
  const initialDate = value ? new Date(`${value}T00:00:00`) : today
  const [viewYear, setViewYear] = useState(initialDate.getFullYear())
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth())

  const containerRef = useRef<HTMLDivElement | null>(null)
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const closePicker = useCallback(() => setIsOpen(false), [])

  useDialogA11y({ open: isOpen, dialogRef, onClose: closePicker })

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
    }
  }, [])

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay()
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate()

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11)
      setViewYear((y) => y - 1)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0)
      setViewYear((y) => y + 1)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  const selectDay = (day: number) => {
    const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    onChange(iso)
    setIsOpen(false)
  }

  const selectToday = () => {
    const y = today.getFullYear()
    const m = today.getMonth()
    const d = today.getDate()
    setViewYear(y)
    setViewMonth(m)
    const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    onChange(iso)
    setIsOpen(false)
  }

  const cells: { day: number; inMonth: boolean }[] = []
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    cells.push({ day: daysInPrevMonth - i, inMonth: false })
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, inMonth: true })
  }
  const remaining = 42 - cells.length
  for (let d = 1; d <= remaining; d++) {
    cells.push({ day: d, inMonth: false })
  }

  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  return (
    <div ref={containerRef} className={`relative ${className}`.trim()}>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((o) => !o)}
        className="w-full min-h-[44px] bg-[#11110F]/[0.05] text-left text-[16px] sm:text-[var(--text-body-size)] px-4 py-3 rounded-[4px] border border-transparent focus:border-[#11110F]/30 focus:outline-none transition-colors flex items-center justify-between cursor-pointer"
      >
        <span className={value ? 'text-[#11110F]' : 'text-[#11110F]/45'}>
          {value ? formatDisplayDate(value) : 'Select a target date'}
        </span>
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-[#11110F]/55 shrink-0"
          aria-hidden="true"
        >
          <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
          <line x1="16" x2="16" y1="2" y2="6" />
          <line x1="8" x2="8" y1="2" y2="6" />
          <line x1="3" x2="21" y1="10" y2="10" />
        </svg>
      </button>

      {isOpen && (
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Choose date"
          className="absolute left-0 top-[calc(100%+8px)] z-50 w-full min-w-[290px] max-w-[330px] bg-[#FFFFFF] text-[#11110F] border border-[#11110F]/15 rounded-[6px] shadow-[0_24px_60px_rgba(17,17,15,0.16)] p-4"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="eyebrow-sq" />
              <span className="text-sm font-medium tracking-[-0.02em]">
                {MONTHS[viewMonth]} {viewYear}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous month"
                onClick={prevMonth}
                className="w-8 h-8 rounded-[4px] flex items-center justify-center hover:bg-[#11110F]/[0.06] text-[#11110F] bg-transparent border-0 cursor-pointer"
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={nextMonth}
                className="w-8 h-8 rounded-[4px] flex items-center justify-center hover:bg-[#11110F]/[0.06] text-[#11110F] bg-transparent border-0 cursor-pointer"
              >
                →
              </button>
            </div>
          </div>

          {/* Weekday Row */}
          <div className="grid grid-cols-7 gap-1 mb-1 text-center text-[11px] uppercase tracking-wider text-[#11110F]/45">
            {DAYS.map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {cells.map((cell, idx) => {
              if (!cell.inMonth) {
                return (
                  <div
                    key={idx}
                    className="h-9 flex items-center justify-center text-xs text-[#11110F]/20 select-none"
                  >
                    {cell.day}
                  </div>
                )
              }

              const cellIso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(cell.day).padStart(2, '0')}`
              const isSelected = value === cellIso
              const isToday = todayIso === cellIso

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => selectDay(cell.day)}
                  className={`h-9 rounded-[4px] text-xs font-medium flex items-center justify-center transition-colors cursor-pointer border ${
                    isSelected
                      ? 'bg-[#FFD83D] text-[#11110F] border-[#11110F]/20'
                      : isToday
                        ? 'bg-[#11110F]/[0.06] text-[#11110F] border-[#11110F]/25'
                        : 'bg-transparent text-[#11110F] border-transparent hover:bg-[#11110F]/[0.06]'
                  }`}
                >
                  {cell.day}
                </button>
              )
            })}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#11110F]/10 text-xs">
            <button
              type="button"
              onClick={() => {
                onChange('')
                setIsOpen(false)
              }}
              className="text-[#11110F]/55 hover:text-[#11110F] bg-transparent border-0 p-1 cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={selectToday}
              className="px-2.5 py-1 rounded-[3.6px] bg-[#11110F] text-[#FFFFFF] hover:bg-[#FFD83D] hover:text-[#11110F] transition-colors border-0 cursor-pointer font-medium"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
