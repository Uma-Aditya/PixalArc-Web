import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App'

const container = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// Use hydrateRoot when the container already contains prerendered SSR HTML
const isPrerendered = container.hasAttribute('data-ssr') && container.innerHTML.trim().length > 0
if (isPrerendered) {
  hydrateRoot(container, app)
} else {
  createRoot(container).render(app)
}
