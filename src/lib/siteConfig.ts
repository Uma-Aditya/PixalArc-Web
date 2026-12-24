export const DEFAULT_SITE_URL = 'https://website-redesign-pixelarc-jfzs.vercel.app'

export const SITE_URL = (
  (typeof __SITE_URL__ !== 'undefined' ? __SITE_URL__ : '') ||
  (import.meta.env.VITE_SITE_URL as string | undefined) ||
  DEFAULT_SITE_URL
).replace(/\/+$/, '')
