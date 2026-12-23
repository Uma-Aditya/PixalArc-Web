# SEO_Vercel_Audit.md — Live Technical & On-Page SEO Audit

**Target URL (exclusively audited):** `https://website-redesign-pixelarc-jfzs.vercel.app/`  
**Audit Date:** `2026-12-23` (`12:06–12:15 UTC`)  
**Methodology:** Live HTTP requests (no-redirect + hop-by-hop chains + Brotli/gzip checks), live raw HTML/CSS/JS/XML/JSON inspection across all 15 sitemap routes + infra/special paths, `claude-seo` deterministic checks (`page_checks.py`, `content_quality.py`) run against live downloaded HTML, live headless Chrome CDP rendering audit across 17 routes (desktop `1440×900` + mobile `390×844`), and live Mobile Lighthouse `12.8.2` (2 runs).  
**Scope Note:** No other website was visited, searched, or compared. No company details or scores are compared against earlier reports. No code was modified and nothing was deployed.

---

## 1. Deployed Build Identification

The live deployment does not expose a Git commit SHA in HTTP response headers or HTML. The exact observable build fingerprint is:

| Signal | Live Observed Value |
| --- | --- |
| `Last-Modified` (`/`) | `Wed, 23 Dec 2026 11:55:36 GMT` |
| `Etag` (`/`) | `"57e4f1b712db461c5f45abfd65c727db"` |
| `og:updated_time` (raw HTML) | `2026-12-23T11:54:44.908Z` |
| `Content-Length` (`/`) | `19,759` bytes |
| `X-Vercel-Cache` / Edge PoP | `HIT` / `bom1` |
| Entry JS / CSS hashes | `/assets/index-MoUMg54j.js` (`87,557 B`), `/assets/index-Br4QeNZW.css` (`67,582 B`) |
| Shared vendor/static chunk hashes | `rolldown-runtime-Dl_DZoUm.js` (`590 B`), `react-vendor-tDCt0Kgx.js` (`256,307 B`), `motion-vendor-4p-L25_5.js` (`137,866 B`), `AdminPage-DYk8H1C2.js` (`56,143 B`), `BranchedMenu-CX6HlVBJ.js` (`42,144 B`), `BranchedMenu-BOaMQ9Nq.css` (`4,035 B`), `sanitizeHtml-CP2KJSn-.js` (`4,405 B`) |
| Route JS chunk hashes | `AboutPage-BcgqF3Nq.js`, `ServicesPage-CyJBnvAK.js`, `WorkPage-0rgCqjJf.js`, `ProcessPage-ObpsGV6j.js`, `BlogPage-BuUf8eZc.js`, `ContactPage-BhdC7m76.js`, `PrivacyPage-DGbxYatL.js`, `TermsPage-DDJjzxJh.js`, `NotFoundPage-CZWsjEDo.js` |

**Inferred local commit:** Local `git log` shows commit `951dfbf` authored at `2026-12-23 17:24:10 +0530` (`11:54:10Z`), 34 seconds before the live `og:updated_time` (`11:54:44.908Z`), with identical `19,759 B` homepage HTML size and identical vendor/static chunk hashes. Note that the live deployment has distinct entry/route bundle hashes compared with the local `dist/` directory (`dist/` was built earlier at `11:51:35Z`), indicating this preview is most likely a fresh Vercel CI build of `951dfbf` — though exact commit identity cannot be confirmed solely from HTTP headers.

---

## 2. Intentional Preview Configuration (Not Counted as Faults)

- **`noindex, nofollow` on preview host:** Live `X-Robots-Tag: noindex, nofollow` response headers and the client-side hydrated `<meta name="robots" content="noindex, nofollow">` on `*.vercel.app` (which also triggers Lighthouse's `is-crawlable` audit) are **intentional** and are **not counted as faults**.
- **Production-domain URLs in canonicals, hreflang, sitemap, robots, llms.txt, OG/Twitter, and JSON-LD:** Canonical tags, `hreflang`, `og:url`, `og:image`/`twitter:image`, `sitemap.xml`, `robots.txt` `Sitemap:`, `llms.txt`, and structured data pointing to `https://pixelarc.co.in` are **intentional for now** and are **not counted as faults**.

---

## 3. Executive Summary

The live Vercel preview has clean HTTP fundamentals: fast edge TTFB (`~19 ms`), Brotli compression (`5.5 KB` HTML wire transfer), `308` permanent redirects, proper `404` HTTP status with clean `noindex, nofollow` shell for unknown URLs (including unknown `/blogs/*` slugs), valid `favicon.ico`, strong security headers (`HSTS`, `nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy`, report-only `CSP`), and `CLS 0.001` / `100` Best Practices on mobile Lighthouse.

However, live testing uncovered **several High/Critical SEO, rendering, and performance issues**:
1. **Cloned raw HTML across all 14 inner indexable routes (`93.8%–95.5%` text similarity to `/`).**
2. **Cold-load preloader blocks the mobile hero past `3.5 s`** and pushes mobile Lighthouse **LCP to `4.0–4.1 s`**.
3. **16 failing `404` XHR/Fetch calls in live console** on `/blogs`, `/blogs/:slug` (`/api/blogs`, `/api/categories`), and `/admin` (`/api/auth/me`).
4. **Duplicate JSON-LD blocks injected after JS hydration** (`BreadcrumbList` twice on all 14 inner routes; `BlogPosting` twice on all 6 blog posts).
5. **Blog article metadata & heading bugs** (`og:type="website"`, `og:image`/`twitter:image` mismatches, hydrated titles `62–77` chars, `<h1>Blogs</h1>` on all 6 hydrated article routes, missing `dateModified`).
6. **`robots.txt` validation error + contradictory AI policy** (Lighthouse `12.8.2` flags `Content-Signal` as `Unknown directive`; `ai-train=no` conflicts with `Allow: /` for `GPTBot`/`Google-Extended`/`ClaudeBot`).
7. **Image sizing, aspect-ratio mismatches, and competing `fetchPriority="high"` tags** across `/`, `/services`, `/work`, `/process`, and `/blogs`.

---

## 4. Prioritized Issue Registry (Evidence, Fix, Priority)

### High Priority

| ID | Issue | Live Evidence | Impact | Recommended Fix |
| --- | --- | --- | --- | --- |
| **H1** | **Cloned raw HTML across all 14 inner indexable routes** | Non-JS raw HTML word counts are `556–579` words on every inner route with `SequenceMatcher` (`autojunk=False`) similarity to `/` of **`93.8%–95.5%`** (e.g. `/services` `95.5%`, `/blogs` `95.5%`, `/terms` `95.2%`, `/privacy` `95.2%`, `/about` `94.6%`, `/contact` `94.7%`, `/blogs/website-launch-is-only-the-beginning` `94.1%`). Only `<h1>` and the first `<p>` change inside `.seo-fallback`. | Crawlers and AI fetchers that do not execute JS receive near-identical homepage text on every route instead of page-specific content. | Replace the cloned `.seo-fallback` template with true route-level SSR/SSG pre-rendering so each route outputs its own unique main content in raw HTML. |
| **H2** | **Cold-load blocking preloader delays hero paint & mobile LCP (`4.0–4.1 s`)** | In headless Chrome mobile (`390×844`) on a fresh session, `div.preloader-overlay` (`z-index: 500`, `opacity: 1`) remained full-screen at `334 ms`, `811 ms`, `1,504 ms`, `2,503 ms`, and `3,506 ms`, clearing only by `5,012 ms`. Mobile Lighthouse recorded **LCP `4.1 s`** (`4,072 ms`, run 2) / **`4.0 s`** (`4,033 ms`, run 1) with `elementRenderDelay` of **`343 ms`** and `mainthread-work-breakdown` of `3.3–5.6 s`. | Poor mobile LCP (> `2.5 s` threshold), delayed hero visibility and interaction on first visits. | Remove the blocking preloader or make any intro animation a brief, non-blocking overlay that never hides `#hero` or delays the LCP image paint. |
| **H3** | **Live `404` API calls & console errors on `/blogs`, `/blogs/:slug`, and `/admin`** | Headless Chrome recorded **`17` failed network `404` fetch requests** (excluding the intentionally tested 404 route): every visit to `/blogs` and all 6 `/blogs/:slug` routes fetches `/api/blogs` (`404`) and `/api/categories` (`404`); `/admin` fetches `/api/auth/me` (`404`). Each logs `Failed to load resource: 404` console errors. | Pollutes console logs, adds wasted round-trips, and leaves `/admin` rendering `<h1>Backend unavailable</h1>`. | Either deploy the backend API routes or gate/disable those fetches cleanly in static deployments so public blog pages make zero failing API requests. |
| **H4** | **Duplicate JSON-LD after hydration on all 14 inner routes** | Raw HTML contains 1 homepage `@graph` + 1 injected `BreadcrumbList` (+ `BlogPosting` on blogs). After JS hydration, headless Chrome sees **3 JSON-LD `<script>` tags** on all 14 inner routes: **2 separate `BreadcrumbList` blocks** on every inner route, and **2 separate `BlogPosting` blocks** on every `/blogs/:slug` route. | Redundant/conflicting structured data nodes can confuse search engine parsers when values diverge. | Deduplicate JSON-LD management: use a single source of truth that updates or replaces existing nodes by `@id` instead of appending duplicates on mount. |
| **H5** | **Blog `og:type`, `og:image`, and `twitter:image` bugs (raw & hydrated)** | **Raw HTML** on all 6 `/blogs/:slug` pages outputs `og:type="website"`, `og:image=".../images/hero-studio.jpg"`, and `twitter:image=".../images/hero-studio.jpg"` instead of `article` and each post's cover image. **After JS hydration**, `og:image` swaps to the post's `.webp` image (e.g. `hero-flatlay.webp`), while **`twitter:image` stays stuck on `hero-studio.jpg`** and **`og:type` remains `website`**. | Incorrect social link previews on LinkedIn, X, WhatsApp, and Slack; mismatch between raw HTML, hydrated DOM, OG, and Twitter tags. | Emit `og:type="article"` and matching post-specific `og:image` + `twitter:image` (ideally `1200×630` JPG/PNG covers) consistently in both static HTML and client metadata updates. |
| **H6** | **Hydrated blog pages keep `<h1>Blogs</h1>` & push `<title>` past 60 chars** | On all 6 `/blogs/:slug` routes after JS runs, the visible `<h1>` is **`Blogs`** (and desktop `swupScrollHeight` is `3,062 px`, matching `/blogs`), even though raw HTML puts the article headline in `<h1>`. Hydration also overwrites `<title>` from `\| Pixel Arc` (`49–56` chars) to `\| Pixel Arc Journal` using the full headline: **`62`**, **`62`**, **`75`**, **`70`**, **`66`**, and **`77`** characters. | Weakens on-page semantic hierarchy for article pages, causes title flicker between raw and rendered DOM, and risks SERP title truncation (> 60 chars). | Render each blog post as a full page view with the article title as the visible `<h1>`, and use one consistent `<title>` template (`<= 60` chars) for both static and client rendering. |

### Medium Priority

| ID | Issue | Live Evidence | Impact | Recommended Fix |
| --- | --- | --- | --- | --- |
| **M1** | **`robots.txt` invalid directive + AI crawler contradiction** | Mobile Lighthouse `12.8.2` fails `robots-txt`: Line 25 `Content-Signal: search=yes, ai-input=yes, ai-train=no` → **`Unknown directive`**. Separately, lines 5–23 explicitly set `Allow: /` for `GPTBot`, `ClaudeBot`, and `Google-Extended`, contradicting `ai-train=no`. | Fails strict RFC 9309 `robots.txt` validators and sends an ambiguous policy to AI crawlers. | Align the policy explicitly (either disallow training bots like `GPTBot` and `Google-Extended` if `ai-train=no`, or set `ai-train=yes` if allowed) and verify whether `Content-Signal` should remain or be removed for strict validator compatibility. |
| **M2** | **Duplicated homepage schema (`FAQPage`, `ProfessionalService`) on all inner routes** | Raw and hydrated HTML of `/about`, `/services`, `/work`, `/process`, `/blogs`, `/blogs/:slug`, `/contact`, `/privacy`, and `/terms` all include `ProfessionalService` and `FAQPage` JSON-LD — even where no FAQ or service catalog appears on the page (e.g., `/privacy`, `/terms`, `/blogs/:slug`). | Schema does not accurately reflect visible page content on legal, blog, and secondary pages. | Keep `Organization` and `WebSite` site-wide; scope `FAQPage` strictly to pages displaying the FAQ, and `ProfessionalService` to pages describing those services. |
| **M3** | **Incomplete `BlogPosting` dates & incomplete Cape Town address** | All 6 `BlogPosting` JSON-LD blocks emit `datePublished` (`2026-11-19` to `2026-12-01`) but omit **`dateModified`**. In `Organization.address`, the Cape Town `PostalAddress` lists only `addressLocality`, `addressRegion`, and `addressCountry` (no `streetAddress` or `postalCode`). | Missing freshness metadata on articles and incomplete second-location postal data. | Add `dateModified` to every `BlogPosting` (when known) and complete the Cape Town `PostalAddress` once verified. |
| **M4** | **3 competing `fetchPriority="high"` images & no responsive `srcset`/`sizes`** | On rendered `/`, `hero-flatlay.webp`, `hero-studio.webp`, and `hero-architecture.webp` all have `fetchPriority="high"`. Across all 17 rendered routes, **0 images have `srcset` or `sizes`**. Lighthouse flags **`image-delivery-insight` (`310 KiB` est. savings)** and **`uses-responsive-images` (`173 KiB` est. savings)** — e.g. `hero-studio.webp` (`109 KB`, `1344×756` / reported `1210×756` decode) rendered at `211×118` CSS px on mobile. | Wastes mobile preload bandwidth and downloads oversized desktop images on small screens. | Keep `fetchPriority="high"` only on the single LCP hero image (`hero-studio.webp`), compress `hero-architecture.webp` (`160.9 KB`) and `pod-review.webp` (`100.1 KB`), and serve responsive `srcset` + `sizes` variants. |
| **M5** | **Mismatched `width`/`height` attributes vs natural image dimensions** | Headless Chrome found aspect-ratio mismatches on **`27` rendered `<img>` instances** across 5 pages:<br>• `/services`: `brand-showcase.webp`, `pod-review.webp`, `hero-studio.webp` declare `1152×864` (4:3) but are naturally `1344×756` (16:9).<br>• `/work`: `hero-architecture.webp`, `studio-setup.webp` declare `1344×756` (16:9) but are naturally `1152×864` (4:3).<br>• `/process`: `hero-flatlay.webp` declares `1344×756` but is `1152×864`.<br>• `/blogs` & all 6 `/blogs/:slug`: `hero-flatlay.webp`, `hero-architecture.webp`, `studio-setup.webp` declare `1344×756` but are `1152×864`. | Distorts intrinsic aspect-ratio hints (risking layout shifts if CSS aspect constraints change). | Match each `<img>`'s HTML `width`/`height` attributes to the actual image file dimensions (`1344×756` or `1152×864`). |
| **M6** | **4 meta descriptions below `120` characters** | Live raw and rendered meta descriptions under 120 chars:<br>• `/work` (`114` chars)<br>• `/process` (`119` chars)<br>• `/blogs/from-enquiry-to-customer` (`118` chars)<br>• `/blogs/practical-ai-automation-without-black-box-risk` (`119` chars) | Slightly underutilizes SERP snippet space. | Expand each to `125–155` characters accurately summarizing page content. |
| **M7** | **Multi-hop `308` redirect chains for trailing-slash alias URLs** | Live hop-by-hop probes:<br>• `/blog/` → `308 /blog` → `308 /blogs` → `200` (2 hops)<br>• `/insights/` → `308 /insights` → `308 /blogs` → `200` (2 hops)<br>• `http://.../blog/` → `308 https://.../blog/` → `308 /blog` → `308 /blogs` → `200` (3 hops) | Extra round-trips and slightly diluted redirect efficiency compared with single-hop redirects. | Add direct rules/ordering so `/blog/` and `/insights/` redirect directly to `/blogs` in 1 hop. |
| **M8** | **Inner-container scroll (`html, body { overflow: hidden }`)** | Live CSS sets `overflow: hidden` on both `html` and `body`. In headless Chrome (`1440×900` and `390×844`), `documentElement.scrollHeight === window.innerHeight` (`900`/`844`), while all scrolling occurs inside `<main id="swup">` (`7,099 px` desktop / `6,371 px` mobile on `/`). | Can interfere with mobile browser address-bar collapse, native scroll restoration, print pagination, `position: sticky`, and crawler full-page scrolling/screenshots. | Switch to native document scrolling (`overflow-y: auto` / default on `html`/`body`) and bind Lenis/ScrollTrigger to window/document. |
| **M9** | **Accessibility defects flagged by Mobile Lighthouse (`aria-allowed-role`, `aria-hidden-focus`)** | • Preloader renders `<main class="stage" tabindex="0" role="region" ...>` → Lighthouse `aria-allowed-role` failure (also creates a duplicate `<main>` landmark during preload).<br>• Off-screen `<aside aria-hidden="true" class="side-panel ...">` contains focusable `<button>` elements → Lighthouse `aria-hidden-focus` failure (run 1). | Degrades screen-reader/keyboard navigation and docks Accessibility score to `99/100`. | Change the preloader wrapper from `<main role="region">` to a `<div>` (or remove the preloader), and apply `inert` (or conditionally unmount) on the closed music-player `<aside>`. |
| **M10** | **Main-thread work, unused JS, render-blocking CSS & forced reflows** | Mobile Lighthouse reported:<br>• `mainthread-work-breakdown`: **`3.3 s`** (run 2) / **`5.6 s`** (run 1)<br>• `total-blocking-time`: **`50 ms`** (run 2) / **`470 ms`** (run 1)<br>• `forced-reflow-insight`: `51 ms` in `react-vendor` + `41 ms` unattributed (run 1)<br>• `render-blocking-insight`: `/assets/index-Br4QeNZW.css` (`12.9 KiB` br, `170–338 ms` est. savings)<br>• `unused-javascript`: `react-vendor` (`24–34 KiB` est. unused)<br>• `modern-image-formats`: `FilmGrainCanvas` inline `data:image/png;base64,...` (`14.7 KB`) flagged (`10 KiB` est. savings). | Increases mobile CPU load and creates inconsistent TBT/responsiveness on lower-end devices. | Remove/defer heavy intro animations, lazy-load non-critical GSAP/Lenis logic, check scroll-init layout reads causing forced reflows, and consider a tiny tiled WebP or CSS noise pattern instead of a `14.7 KB` PNG data URL. |

### Low Priority

| ID | Issue | Live Evidence | Impact | Recommended Fix |
| --- | --- | --- | --- | --- |
| **L1** | **Unused Netlify/Cloudflare `/_headers` file served publicly (`HTTP 200`)** | `GET /_headers` returns `200`, `544 B`, `Content-Type: application/octet-stream`. It contains a stale `Cache-Control: public, max-age=31536000, immutable` rule for `/apple-touch-icon.png` (Vercel ignores this file). | Minor config drift and unnecessary exposed config file. | Remove `public/_headers` if deploying exclusively on Vercel. |
| **L2** | **Unloaded font families (`KH Teka`, `Montserrat`) in live CSS** | `index-Br4QeNZW.css` declares `font-family: KH Teka, DM Sans, ...` and `Montserrat, Arial Black, ...` with `0` `@font-face` rules. Live `document.fonts` confirms only **`DM Sans`** is loaded. | Dead CSS font declarations; silent fallback to `DM Sans` / system fonts. | Remove unused font names or self-host/load the intended `.woff2` files with `font-display: swap`. |
| **L3** | **Unlinked footer service capabilities & thin rendered `/contact` copy** | In `<footer>`, 4 capability items (`AI & Agents`, `Software Engineering`, `Brand & Growth Studio`, `Business Transformation`) are plain `<li>` text (`hasLink: false`). Rendered `/contact` `<main>` has **`184` words** (< `200`-word threshold). | Missed internal linking/anchor-text equity; `/contact` has light contextual copy. | Link footer capabilities to `/services` sections (or dedicated service routes). Optionally add brief office/process context to `/contact`. |
| **L4** | **Redundant `hreflang` tags pointing to identical URLs** | All 15 indexable pages emit 4 `hreflang` alternates (`en`, `en-IN`, `en-ZA`, `x-default`) that all point to the **same single URL**. | Unnecessary `hreflang` markup when no localized/regional variants exist. | Drop `en-IN` and `en-ZA` until distinct regional URLs are published (keep self-canonical and optionally `en` / `x-default`). |
| **L5** | **Minimal `apple-touch-icon.png` / manifest icons & 16:9 OG image** | `/apple-touch-icon.png` is `920 B` (`180×180`); `/site.webmanifest` lists only that `180×180` icon (no `192×192` or `512×512`). `/images/hero-studio.jpg` (`162,145 B`) is `1344×756` (16:9) rather than `1200×630` (1.91:1). | Minor PWA installability and social card framing imperfections. | Add `192×192` and `512×512` PNG icons to `site.webmanifest` and export dedicated `1200×630` JPG/PNG OG covers. |
| **L6** | **`.sr-only` text inside `<h1>` on `/` and `/services`** | Rendered `<h1>` text reads `"Pixel Arc Digital Innovationspixelarc"` on `/` and `"Services — AI, Engineering, Brand & Growthhow may we help?"` on `/services` because `.sr-only` spans are concatenated with visible spans without a separator. | Awkward accessible/extracted heading string (e.g., screen readers and scrapers run the words together). | Make visible headings descriptive directly (or add proper spacing/aria handling so extracted `<h1>` text reads cleanly). |
| **L7** | **`Content-Security-Policy-Report-Only` includes `'unsafe-inline'`** | Live response headers send `CSP-Report-Only` (not yet enforcing) with `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com`. | Good hygiene while testing, not yet enforced. | Review any violation reports in production before switching to enforcing `Content-Security-Policy` and tightening `script-src` with hashes/nonces if feasible. |
| **L8** | **Optional AI-discovery files absent (`404`)** | `/.well-known/ai-catalog.json` and `/llms-full.txt` return `404` (clean 404 shell). | Optional only — not required for search indexing. | Add only if needed after SSR/SSG migration. |

---

## 5. Complete Live Verification Tables

### A. Status Codes, Headers & Infrastructure Endpoints

| Endpoint | Status | Size | `Content-Type` | `Cache-Control` | Notes |
| --- | :---: | ---: | --- | --- | --- |
| `/` (raw, uncompressed) | `200` | `19,759 B` | `text/html; charset=utf-8` | `public, max-age=0, must-revalidate` | Brotli wire: `5,512 B`; Gzip wire: `5,336 B` |
| `/robots.txt` | `200` | `390 B` | `text/plain; charset=utf-8` | `public, max-age=86400` | LH flags line 25 `Content-Signal` (`Unknown directive`) |
| `/sitemap.xml` | `200` | `2,743 B` | `application/xml; charset=utf-8` | `public, max-age=86400` | `15` URLs, all valid & return `200` on preview path |
| `/llms.txt` | `200` | `2,516 B` | `text/plain; charset=utf-8` | `public, max-age=86400` | Clean UTF-8 verified (`0` mojibake) |
| `/site.webmanifest` | `200` | `444 B` | `application/manifest+json; charset=utf-8` | `public, max-age=86400` | Only `180×180` icon listed |
| `/favicon.ico` | `200` | `5,430 B` | `image/vnd.microsoft.icon` | `public, max-age=86400, must-revalidate` | Healthy 24h revalidate caching |
| `/apple-touch-icon.png` | `200` | `920 B` | `image/png` | `public, max-age=86400, must-revalidate` | Healthy 24h revalidate caching |
| `/_headers` | `200` | `544 B` | `application/octet-stream` | `public, max-age=0, must-revalidate` | Unused stale config file publicly exposed |
| `/images/hero-studio.jpg` | `200` | `162,145 B` | `image/jpeg` | `public, max-age=31536000, immutable` | `1344×756` (16:9) OG/Twitter cover |
| `/admin` & `/admin/settings` | `200` | `4,821 B` | `text/html; charset=utf-8` | `public, max-age=0, must-revalidate` | Clean `noindex, nofollow` shell, `0` canonical/JSON-LD, `4.6%` sim to `/` |
| `/this-page-does-not-exist-audit-404` | `404` | `4,733 B` | `text/html; charset=utf-8` | `public, max-age=0, must-revalidate` | True HTTP `404`, `noindex, nofollow`, `0` canonical/JSON-LD, `4.4%` sim to `/` |
| `/blogs/non-existent-slug-audit-404` | `404` | `4,733 B` | `text/html; charset=utf-8` | `public, max-age=0, must-revalidate` | True HTTP `404` on unknown blog slug |
| `/api/contact` (`GET`) | `405` | `31 B` | `application/json; charset=utf-8` | — | Method Not Allowed as expected (`POST` not tested) |
| `/.well-known/ai-catalog.json` | `404` | `4,733 B` | `text/html; charset=utf-8` | — | Absent (optional) |
| `/llms-full.txt` | `404` | `4,733 B` | `text/html; charset=utf-8` | — | Absent (optional) |

**Security Headers Observed on `/`:**
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Content-Security-Policy-Report-Only: default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; connect-src 'self' https://challenges.cloudflare.com; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`
- `X-Robots-Tag: noindex, nofollow` *(intentional preview header)*

**Redirects Verified:**
- `http://website-redesign-pixelarc-jfzs.vercel.app/` → `308` → `https://website-redesign-pixelarc-jfzs.vercel.app/`
- `/about/`, `/services/`, `/blogs/`, `/admin/` → `308` → trailing slash stripped (1 hop)
- `/blog` → `308` → `/blogs` (1 hop)
- `/insights` → `308` → `/blogs` (1 hop)
- `/blog/` → `308 /blog` → `308 /blogs` (2 hops — see **M7**)
- `/insights/` → `308 /insights` → `308 /blogs` (2 hops — see **M7**)
- `http://.../blog/` → `308 https://.../blog/` → `308 /blog` → `308 /blogs` (3 hops — see **M7**)

### B. Raw vs Rendered HTML Matrix (All 15 Sitemap Routes + Admin + 404)

| Route | HTTP | Raw Bytes | Raw Title (len) | Rendered Title (len) | Desc len (Raw / Ren) | Raw Words | Sim. to `/` | Ren. `<main>` Words | Raw `h1` | Rendered `h1` | `og:type` (Raw / Ren) | `og:image` vs `twitter:image` (Ren.) | Rendered JSON-LD |
| --- | :---: | ---: | --- | --- | :---: | ---: | ---: | ---: | --- | --- | :---: | :---: | --- |
| `/` | `200` | 19,759 | `Pixel Arc Digital \| AI, Engineering & Growth Studio` (51) | same (51) | 120 / 120 | 600 | 100.0% | 610 | `Pixel Arc Digital Innovations` | `Pixel Arc Digital Innovationspixelarc` | `website` / `website` | match (`hero-studio.jpg`) | `Org, WebSite, ProfSvc, FAQ` |
| `/about` | `200` | 19,898 | `About Pixel Arc \| Four Companies, One Front Door` (48) | same (48) | 130 / 130 | 572 | **94.6%** | 324 | `Four companies. One front door.` | `Building is easy now. Building it right is the work.` | `website` / `website` | match | + **`2× BreadcrumbList`** |
| `/services` | `200` | 19,924 | `Services \| AI Agents, Engineering, Brand & Growth` (49) | same (49) | 136 / 136 | 570 | **95.5%** | 313 | `Services — AI, Engineering, Brand & Growth` | `Services — AI, Engineering, Brand & Growthhow may we help?` | `website` / `website` | match | + **`2× BreadcrumbList`** |
| `/work` | `200` | 19,848 | `Selected Work \| Pixel Arc Digital Innovations` (45) | same (45) | **114** / **114** | 571 | **94.3%** | 376 | `Selected Work Across 12 Industries` | `built forimpactmade forculture` | `website` / `website` | match | + **`2× BreadcrumbList`** |
| `/process` | `200` | 19,869 | `Our Process \| Connected Pods from Day 1 to Day 365` (50) | same (50) | **119** / **119** | 572 | **94.4%** | 289 | `One pod. Connected from day one to day 365.` | same | `website` / `website` | match | + **`2× BreadcrumbList`** |
| `/blogs` | `200` | 19,855 | `Blogs & Journal \| Pixel Arc Digital Innovations` (47) | same (47) | 126 / 126 | 567 | **95.5%** | 329 | `Pixel Arc Blogs & Journal` | `Blogs` | `website` / `website` | match | + **`2× BreadcrumbList`** |
| `/blogs/website-launch-is-only-the-beginning` | `200` | 21,072 | `... \| Pixel Arc` (54) | `... \| Pixel Arc Journal` (**62**) | 127 / 146 | 579 | **94.1%** | 447 | Article title | **`Blogs`** | `website` / `website` | **MISMATCH** (`hero-flatlay.webp` vs `hero-studio.jpg`) | + **`2× Breadcrumb, 2× BlogPosting`** |
| `/blogs/making-your-business-visible-in-ai-answers` | `200` | 21,099 | `... \| Pixel Arc` (54) | `... \| Pixel Arc Journal` (**62**) | 122 / 140 | 574 | **93.8%** | 427 | Article title | **`Blogs`** | `website` / `website` | **MISMATCH** (`hero-architecture.webp` vs `hero-studio.jpg`) | + **`2× Breadcrumb, 2× BlogPosting`** |
| `/blogs/from-enquiry-to-customer` | `200` | 20,901 | `... \| Pixel Arc` (52) | `... \| Pixel Arc Journal` (**75**) | **118** / 141 | 575 | **94.3%** | 424 | Article title | **`Blogs`** | `website` / `website` | **MISMATCH** (`pod-review.webp` vs `hero-studio.jpg`) | + **`2× Breadcrumb, 2× BlogPosting`** |
| `/blogs/design-systems-that-survive-handoff` | `200` | 21,012 | `... \| Pixel Arc Journal` (55) | `... \| Pixel Arc Journal` (**70**) | 122 / 152 | 572 | **94.8%** | 420 | Article title | **`Blogs`** | `website` / `website` | **MISMATCH** (`brand-showcase.webp` vs `hero-studio.jpg`) | + **`2× Breadcrumb, 2× BlogPosting`** |
| `/blogs/practical-ai-automation-without-black-box-risk` | `200` | 21,126 | `... \| Pixel Arc Journal` (56) | `... \| Pixel Arc Journal` (**66**) | **119** / 145 | 571 | **94.1%** | 420 | Article title | **`Blogs`** | `website` / `website` | **MISMATCH** (`studio-setup.webp` vs `hero-studio.jpg`) | + **`2× Breadcrumb, 2× BlogPosting`** |
| `/blogs/replacing-fragile-spreadsheets` | `200` | 20,975 | `... \| Pixel Arc` (49) | `... \| Pixel Arc Journal` (**77**) | 120 / 141 | 569 | **94.3%** | 415 | Article title | **`Blogs`** | `website` / `website` | **MISMATCH** (`hero-studio.webp` vs `hero-studio.jpg`) | + **`2× Breadcrumb, 2× BlogPosting`** |
| `/contact` | `200` | 19,835 | `Contact Pixel Arc \| Start a Conversation Today` (46) | same (46) | 120 / 120 | 569 | **94.7%** | 184 | `Talk to Pixel Arc` | `let's hear what you've got.` | `website` / `website` | match | + **`2× BreadcrumbList`** |
| `/privacy` | `200` | 19,841 | `Privacy Policy \| Pixel Arc Digital Innovations` (46) | same (46) | 124 / 124 | 563 | **95.2%** | 247 | `Privacy Policy` | `privacy policy.` | `website` / `website` | match | + **`2× BreadcrumbList`** |
| `/terms` | `200` | 19,815 | `Terms of Use \| Pixel Arc Digital Innovations` (44) | same (44) | 123 / 123 | 566 | **95.2%** | 215 | `Terms of Use` | `terms of use.` | `website` / `website` | match | + **`2× BreadcrumbList`** |
| `/admin` | `200` | 4,821 | `Admin Portal \| Pixel Arc Digital Innovations` (44) | same (44) | 65 / 65 | 21 | 4.6% | 22 | `Admin Portal` | **`Backend unavailable`** | `website` / `website` | match | `0` |
| `/this-page-does-not-exist-audit-404` | `404` | 4,733 | `Page Not Found \| Pixel Arc Digital Innovations` (46) | same (46) | 42 / 42 | 22 | 4.4% | 96 | `Page not found` | `Page not found.` | `website` / `website` | match | `0` |

*Additional rendered checks:* `0` empty/bad/`#`/`javascript:` links across all 17 routes; `0` empty-text anchors; `0` heading level skips; `0` horizontal overflow on mobile (`390×844` `docScrollWidth === 390`) on `/` and `/blogs/website-launch-is-only-the-beginning`.

### C. Live Asset Transfer Sizes

| Asset | Status | Raw Size | Brotli Wire | `Cache-Control` |
| --- | :---: | ---: | ---: | --- |
| `/assets/react-vendor-tDCt0Kgx.js` | `200` | `256,307 B` | `82,502 B` | `immutable`, 1 yr |
| `/assets/motion-vendor-4p-L25_5.js` | `200` | `137,866 B` | `52,948 B` | `immutable`, 1 yr |
| `/assets/index-MoUMg54j.js` | `200` | `87,557 B` | `27,682 B` | `immutable`, 1 yr |
| `/assets/index-Br4QeNZW.css` | `200` | `67,582 B` | `12,761 B` | `immutable`, 1 yr |
| `/assets/rolldown-runtime-Dl_DZoUm.js` | `200` | `590 B` | `590 B` (uncompressed) | `immutable`, 1 yr |
| `/images/hero-architecture.webp` | `200` | `160,938 B` | — (`image/webp`) | `immutable`, 1 yr |
| `/images/hero-studio.webp` | `200` | `109,140 B` | — (`image/webp`) | `immutable`, 1 yr |
| `/images/pod-review.webp` | `200` | `100,126 B` | — (`image/webp`) | `immutable`, 1 yr |
| `/images/hero-flatlay.webp` | `200` | `78,040 B` | — (`image/webp`) | `immutable`, 1 yr |
| `/images/brand-showcase.webp` | `200` | `37,954 B` | — (`image/webp`) | `immutable`, 1 yr |
| `/images/studio-setup.webp` | `200` | `33,788 B` | — (`image/webp`) | `immutable`, 1 yr |
| `/images/hero-studio.jpg` (OG/Twitter) | `200` | `162,145 B` | — (`image/jpeg`) | `immutable`, 1 yr |

*(Critical HTML + JS + CSS Brotli wire transfer = **`~182.0 KB`**.)*

### D. Mobile Lighthouse `12.8.2` Results (`https://website-redesign-pixelarc-jfzs.vercel.app/`)

| Metric / Category | Full Run (`12:14:29Z`) | Perf-Focused Run (`12:12:18Z`) | Notes |
| --- | :---: | :---: | --- |
| **Performance** | **`84 / 100`** | — *(categories omitted)* | Simulated mobile throttling |
| **Accessibility** | **`99 / 100`** | — | `aria-allowed-role` on preloader `<main role="region">` |
| **Best Practices** | **`100 / 100`** | — | Clean |
| **SEO** | **`61 / 100`** | — | Only `is-crawlable` (**intentional preview `noindex`**) + `robots-txt` (`Content-Signal` error) |
| **FCP** | **`2.4 s`** (`2,368 ms`) | `2.3 s` (`2,343 ms`) | Needs improvement (> 1.8 s) |
| **LCP** | **`4.1 s`** (`4,072 ms`) | `4.0 s` (`4,033 ms`) | Poor (> 4.0 s); element: `hero-studio.webp` |
| **TBT** | **`50 ms`** (`47 ms`) | `470 ms` (`474 ms`) | Variable CPU contention during load/animation |
| **CLS** | **`0.001`** | `0` | Good |
| **Speed Index** | **`2.4 s`** | `2.3 s` | Good |
| **TTI** | **`4.1 s`** | `4.1 s` | — |
| **TTFB (`server-response-time`)** | **`18.8 ms`** | `18.0 ms` | Good |
| **Total Byte Weight** | **`683 KiB`** | `683 KiB` | Good |
| **Main-Thread Work** | **`3.3 s`** | `5.6 s` | High (Style/Layout + Script Eval + Other) |

### E. `claude-seo` Deterministic Scripts on Live Downloaded Raw HTML

- `page_checks.py` (47 of 49 checks; headers omitted in file mode): `0` findings on `/` (`47/47`), `/services` (`47/47`), and `/blogs/website-launch-is-only-the-beginning` (`47/47`). *(Note: `page_checks.py` does not test cross-route HTML duplication or post-hydration DOM mismatches, which are captured in Sections 4 and 5B.)*
- `content_quality.py` (raw `.seo-fallback` HTML): `/` `87/100` (`filler_score: 0`, `ai_pattern_score: 0`, `information_density: 0.708`), `/blogs/website-launch-is-only-the-beginning` `86/100` (`information_density: 0.663`).

---

## 6. What Could Not Be Tested

1. **External links & `sameAs` social profiles:** `linkedin.com/company/pixel-arc-digital/`, `instagram.com/pixelarcdigital/`, `x.com/pixelarcdigital`, `facebook.com/pixelarcdigital/`, and production `pixelarc.co.in` links were **not visited** per audit rules.
2. **Contact form submission (`POST /api/contact`):** Only `GET /api/contact` (`405`) was probed; no test email/enquiry was submitted.
3. **Field Core Web Vitals & Search Console data:** No CrUX, GSC, GA4, Bing Webmaster, or DataForSEO access exists for this preview URL. All performance numbers are lab measurements (Lighthouse `12.8.2` simulated mobile throttling).
4. **Isolated blog reader drawer word count:** On hydrated `/blogs/:slug`, the automated `document.querySelector('article')` selector matched the first card on the `/blogs` grid rather than isolating the open reader panel; therefore `<main>` total word counts (`415–447` words, which include both the index grid and opened post) are reported instead of an isolated article-body count.
5. **Interactive user-browser visual screenshot inspection:** The `browser` subagent could not connect because Chrome remote debugging (`DevToolsActivePort`) was not enabled; rendered DOM, console, network, scroll, and mobile metrics were collected via headless Chrome CDP directly, and visual aesthetics/screenshots were not manually reviewed.
6. **CSP violation reports under interaction:** No CSP errors appeared during automated route loads in headless Chrome, though full user flows (e.g., submitting the Turnstile-protected contact form on `/contact`) were not exercised.
7. **Exact deployed Git commit SHA:** Not exposed by Vercel headers or HTML; commit `951dfbf` is inferred from timestamps, HTML size, and shared vendor chunk hashes.
