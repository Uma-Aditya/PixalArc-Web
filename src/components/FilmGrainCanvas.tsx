import { useEffect, useRef } from 'react'

export function FilmGrainCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resizeAndDraw = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      canvas.width = w
      canvas.height = h
      const imageData = ctx.createImageData(w, h)
      const buffer = imageData.data
      for (let i = 0; i < buffer.length; i += 4) {
        const val = Math.random() * 255
        buffer[i] = val
        buffer[i + 1] = val
        buffer[i + 2] = val
        buffer[i + 3] = 5 // ultra-fine 1:1 pixel grain, zero blocky artifacts
      }
      ctx.putImageData(imageData, 0, 0)
    }

    resizeAndDraw()
    window.addEventListener('resize', resizeAndDraw)
    return () => window.removeEventListener('resize', resizeAndDraw)
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] h-dvh w-dvw"
    />
  )
}
