export const DEFAULT_SITE_URL = 'https://pixelarc.co.in'

export const SITE_URL = (
  (typeof __SITE_URL__ !== 'undefined' ? __SITE_URL__ : '') ||
  (import.meta.env.VITE_SITE_URL as string | undefined) ||
  DEFAULT_SITE_URL
).replace(/\/+$/, '')
