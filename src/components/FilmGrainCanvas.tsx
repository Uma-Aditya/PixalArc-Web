import { useEffect, useRef } from 'react'

export function FilmGrainCanvas() {
  const layerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const layer = layerRef.current
    if (!layer) return

    // Generate a tiny 128x128 offscreen noise tile once (64x faster than full-viewport per resize)
    const size = 128
    const tile = document.createElement('canvas')
    tile.width = size
    tile.height = size
    const ctx = tile.getContext('2d')
    if (!ctx) return

    const imageData = ctx.createImageData(size, size)
    const buffer = imageData.data
    for (let i = 0; i < buffer.length; i += 4) {
      const val = (Math.random() * 255) | 0
      buffer[i] = val
      buffer[i + 1] = val
      buffer[i + 2] = val
      buffer[i + 3] = 5 // ultra-fine 1:1 pixel grain, zero blocky artifacts
    }
    ctx.putImageData(imageData, 0, 0)
    layer.style.backgroundImage = `url(${tile.toDataURL('image/png')})`
  }, [])

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] h-dvh w-dvw bg-repeat"
    />
  )
}
