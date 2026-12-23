import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import { AppShell } from './App'
import { buildRouteJsonLd, PUBLIC_ROUTES } from './data/seoRoutes'

export { PUBLIC_ROUTES, buildRouteJsonLd }

export function render(url: string): string {
  return renderToString(
    <StaticRouter location={url}>
      <AppShell />
    </StaticRouter>
  )
}
