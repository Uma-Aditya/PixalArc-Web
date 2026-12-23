import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const DEFAULT_SITE_URL = 'https://pixelarc.co.in'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = (env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '')

  return {
    define: {
      __SITE_URL__: JSON.stringify(siteUrl),
    },
    plugins: [react(), tailwindcss()],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (
              id.includes('node_modules/react') ||
              id.includes('node_modules/react-dom') ||
              id.includes('node_modules/react-router')
            ) {
              return 'react-vendor'
            }
            if (id.includes('node_modules/gsap') || id.includes('node_modules/lenis')) {
              return 'motion-vendor'
            }
          },
        },
      },
    },
    ssr: {
      noExternal: ['react-router', 'react-router-dom', '@hugeicons/react', '@hugeicons/core-free-icons'],
    },
    server: {
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:3001',
          changeOrigin: false,
        },
        '/uploads': {
          target: 'http://127.0.0.1:3001',
          changeOrigin: false,
        },
      },
    },
  }
})
