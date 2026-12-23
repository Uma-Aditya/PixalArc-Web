import { useEffect, useRef } from 'react'

export function FilmGrainCanvas() {
  const layerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const layer = layerRef.current
    if (!layer) return

    const idle =
      typeof window !== 'undefined' && 'requestIdleCallback' in window
        ? (cb: () => void) => window.requestIdleCallback(cb)
        : (cb: () => void) => window.setTimeout(cb, 150)

    const cancelIdle =
      typeof window !== 'undefined' && 'cancelIdleCallback' in window
        ? (id: number) => window.cancelIdleCallback(id)
        : (id: number) => window.clearTimeout(id)

    const handle = idle(() => {
      const size = 64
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
        buffer[i + 3] = 5
      }
      ctx.putImageData(imageData, 0, 0)
      const webpUrl = tile.toDataURL('image/webp', 0.5)
      const url = webpUrl.startsWith('data:image/webp') ? webpUrl : tile.toDataURL('image/png')
      layer.style.backgroundImage = `url(${url})`
    })

    return () => cancelIdle(handle as number)
  }, [])

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] h-dvh w-dvw bg-repeat"
    />
  )
}
