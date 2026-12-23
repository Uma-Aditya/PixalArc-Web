export interface ImageMeta {
  width: number
  height: number
  srcSet: string
}

export const IMAGE_META: Record<string, ImageMeta> = {
  '/images/hero-studio.webp': {
    width: 1344,
    height: 756,
    srcSet:
      '/images/hero-studio-640w.webp 640w, /images/hero-studio-960w.webp 960w, /images/hero-studio.webp 1344w',
  },
  '/images/brand-showcase.webp': {
    width: 1344,
    height: 756,
    srcSet:
      '/images/brand-showcase-640w.webp 640w, /images/brand-showcase-960w.webp 960w, /images/brand-showcase.webp 1344w',
  },
  '/images/pod-review.webp': {
    width: 1344,
    height: 756,
    srcSet:
      '/images/pod-review-640w.webp 640w, /images/pod-review-960w.webp 960w, /images/pod-review.webp 1344w',
  },
  '/images/hero-architecture.webp': {
    width: 1152,
    height: 864,
    srcSet:
      '/images/hero-architecture-640w.webp 640w, /images/hero-architecture-960w.webp 960w, /images/hero-architecture.webp 1152w',
  },
  '/images/hero-flatlay.webp': {
    width: 1152,
    height: 864,
    srcSet:
      '/images/hero-flatlay-640w.webp 640w, /images/hero-flatlay-960w.webp 960w, /images/hero-flatlay.webp 1152w',
  },
  '/images/studio-setup.webp': {
    width: 1152,
    height: 864,
    srcSet:
      '/images/studio-setup-640w.webp 640w, /images/studio-setup-960w.webp 960w, /images/studio-setup.webp 1152w',
  },
}

export function getImageProps(src: string, sizes: string) {
  const meta = IMAGE_META[src]
  if (!meta) {
    return { src }
  }
  return {
    src,
    width: meta.width,
    height: meta.height,
    srcSet: meta.srcSet,
    sizes,
  }
}
