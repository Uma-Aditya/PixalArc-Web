import { useEffect, useRef, useState } from 'react'
import { TRACKS } from '../data/pixelarcData'
import { useDialogA11y } from '../lib/useDialogA11y'

interface MusicPlayerPanelProps {
  isOpen: boolean
  onClose: () => void
}

export function MusicPlayerPanel({ isOpen, onClose }: MusicPlayerPanelProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const oscRef = useRef<OscillatorNode | null>(null)
  const gainRef = useRef<GainNode | null>(null)
  const panelRef = useRef<HTMLElement | null>(null)

  useDialogA11y({ open: isOpen, dialogRef: panelRef, onClose })

  const currentTrack = TRACKS[activeIndex]

  const stopAudio = () => {
    try {
      oscRef.current?.stop()
      oscRef.current?.disconnect()
    } catch {
      // ignore already stopped
    }
    oscRef.current = null
    gainRef.current = null
  }

  const startAudio = (freq: number) => {
    stopAudio()
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx()
    }
    const ctx = audioCtxRef.current
    if (ctx.state === 'suspended') {
      ctx.resume()
    }
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, ctx.currentTime)
    gain.gain.setValueAtTime(0.025, ctx.currentTime)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    oscRef.current = osc
    gainRef.current = gain
  }

  useEffect(() => {
    if (isPlaying) {
      startAudio(currentTrack.freq)
      const timer = window.setInterval(() => {
        setProgress((prev) => (prev >= 100 ? 0 : prev + 0.5))
      }, 250)
      return () => window.clearInterval(timer)
    } else {
      stopAudio()
    }
  }, [isPlaying, activeIndex])

  useEffect(() => {
    return () => {
      stopAudio()
      audioCtxRef.current?.close().catch(() => {})
    }
  }, [])

  const handleSelectTrack = (idx: number) => {
    setActiveIndex(idx)
    setProgress(0)
    setIsPlaying(true)
  }

  const handlePrev = () => {
    const next = (activeIndex - 1 + TRACKS.length) % TRACKS.length
    handleSelectTrack(next)
  }

  const handleNext = () => {
    const next = (activeIndex + 1) % TRACKS.length
    handleSelectTrack(next)
  }

  return (
    <aside
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label="Studio audio player"
      tabIndex={-1}
      aria-hidden={!isOpen}
      inert={!isOpen ? true : undefined}
      data-lenis-prevent=""
      className={`side-panel mediaplayer-grid fixed top-0 right-0 z-[200] h-dvh w-full sm:w-[360px] bg-[#FFFFFF] text-[#11110F] border-l border-[#11110F]/10 shadow-2xl flex flex-col justify-between p-6 transition-transform duration-300 ease-out ${
        isOpen ? 'translate-x-0 pointer-events-auto visible' : 'translate-x-full pointer-events-none invisible'
      }`}
    >
      {/* Top Bar */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#11110F]/60">
            <span className="eyebrow-sq" />
            <span>studio player</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-[#11110F]/30 hover:text-[#11110F]/70 transition-colors cursor-pointer bg-transparent border-0 p-1"
          >
            &apos;esc&apos; to close
          </button>
        </div>

        {/* Now Playing Card */}
        <div className="p-4 rounded-[8px] bg-[#11110F]/[0.04] mb-6">
          <div className="flex items-center gap-4">
            <div className="w-[35%] aspect-square rounded-[0.8vw] bg-[#11110F] text-[#FFD83D] flex items-center justify-center font-medium text-lg select-none shrink-0">
              {isPlaying ? '♪' : '■'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-base font-medium leading-tight truncate">
                {currentTrack.title}
              </div>
              <div className="text-xs text-[#11110F]/55 mt-1 truncate">
                {currentTrack.artist}
              </div>
              <div className="mt-3 h-1 w-full bg-[#11110F]/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#FFD83D] transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between mt-1.5 text-[11px] text-[#11110F]/45">
                <span>{isPlaying ? 'playing' : '0:00'}</span>
                <span>{currentTrack.duration}</span>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-6 mt-4 pt-3 border-t border-[#11110F]/10">
            <button
              type="button"
              onClick={handlePrev}
              className="text-xs uppercase tracking-wider text-[#11110F]/70 hover:text-[#11110F] cursor-pointer bg-transparent border-0"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="px-3 py-1 rounded-[3.6px] bg-[#FFD83D] text-[#11110F] text-xs font-medium cursor-pointer border-0"
            >
              {isPlaying ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="text-xs uppercase tracking-wider text-[#11110F]/70 hover:text-[#11110F] cursor-pointer bg-transparent border-0"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Independent Scrollable Tracklist */}
      <div className="flex-1 overflow-y-auto hide-scrollbar" data-lenis-prevent="">
        <div className="text-[11px] uppercase tracking-wider text-[#11110F]/40 mb-2">
          Tracklist
        </div>
        <div className="space-y-1">
          {TRACKS.map((track, idx) => {
            const active = idx === activeIndex
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => handleSelectTrack(idx)}
                className={`w-full text-left px-3 py-2.5 rounded-[4px] flex items-center justify-between transition-colors cursor-pointer border-0 ${
                  active
                    ? 'bg-[#FFD83D] text-[#11110F]'
                    : 'bg-transparent hover:bg-[#11110F]/[0.04] text-[#11110F]'
                }`}
              >
                <div className="min-w-0 pr-3">
                  <div className="text-sm font-medium truncate">{track.title}</div>
                  <div className="text-xs opacity-60 truncate">{track.artist}</div>
                </div>
                <span className="text-xs opacity-60 shrink-0">{track.duration}</span>
              </button>
            )
          })}
        </div>
      </div>
    </aside>
  )
}
