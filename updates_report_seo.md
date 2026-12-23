# updates_report_seo.md — Live Deployment SEO Audit Report

**Target URL (Live):** `https://website-redesign-pixelarc-jfzs.vercel.app/`  
**Live Production Domain Discovered:** `https://pixelarc.co.in/` *(HTTP `200` confirmed live)*  
**Deployed Build Verified:** `og:updated_time: 2026-12-23T11:35:06.859Z` *(confirms commit `97d309f` is live on Vercel)*  
**Framework:** `claude-seo` v3.0.0 audit rubric & deliverables standard  
**Audit Type:** **Live HTTP Crawl + Header + Wire-Size + Social Link + Content/Schema Audit**  
**Audit Date:** 2026-12-23  
**Detected Business Type:** Agency / Digital Innovation Studio (B2B — AI Agents, Software Engineering, Brand, Growth, GEO/AEO)  
**Overall Weighted SEO Health Score:** **`64 / 100`** *(Live-verified; +1 vs local [SEO_CHECK.md](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/SEO_CHECK.md) `63 / 100`, +4 vs [SEO_CHECKUp.md](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/SEO_CHECKUp.md) `60 / 100`)*

---

## 1. Executive Summary (Answer-First)

1. **Live deployment health:** Commit `97d309f` is **live on Vercel** and several major technical protections now pass in real HTTP traffic: **HSTS (`preload`)**, **`X-Robots-Tag: noindex, nofollow`** on preview & `/admin`, **HTTP → HTTPS `308`**, trailing-slash normalization (`308`), real **`404`** status codes on invalid URLs/blog slugs, live **`GET /api/contact` (`405`)**, and fast **Brotli wire transfer (`177.6 KB` total initial HTML + JS + CSS)**.
2. **New issues discovered ONLY by live probing:**
   - **Broken `sameAs` & footer link (`High`):** `https://www.youtube.com/@pixelarcdigital` returns **HTTP `404`**.
   - **Cached `404` favicon (`Medium`):** `/favicon.ico` returns **HTTP `404`** (`20.2 KB` HTML body!) with **`Cache-Control: public, max-age=31536000, immutable`** — browsers/CDNs cache a 404 for 1 year.
   - **Duplicate homepage `200` on `/blog` and `/insights` (`High`):** Both paths internally rewrite to `/index.html` instead of issuing permanent **`301`/`308` redirects** to `/blogs`, serving homepage `<title>`, `<h1>`, and `canonical: /`.
   - **Live HSTS confirmed (`Resolved`):** Vercel automatically serves `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` — **only `CSP` and `Permissions-Policy` remain missing**.
3. **Biggest blockers before cutting over to `pixelarc.co.in`:** Hardcoded `.vercel.app` URLs across all canonicals/sitemaps/JSON-LD/`llms.txt`, wrong Hyderabad PIN (`500081` vs live `500084`), missing Cape Town street address, split Instagram handle, `94.8%–96.1%` duplicate non-JS HTML (`99.7%` on `404.html`), 6 thin blog stubs (`41–71` words), and the cold-load blocking `PreloaderGate`.

---

## 2. Live Audit Coverage & Limitations

| Check / Tool | Status | Notes |
| --- | --- | --- |
| Live HTTP crawl of all **15 sitemap URLs** | **Measured (live)** | Status codes, TTFB (`ms`), headers, HTML metadata, `h1`, `alt`, JSON-LD, and `difflib` body similarity (`autojunk=False`). |
| Live probe of **10 special endpoints** | **Measured (live)** | `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/site.webmanifest`, `/nonexistent-seo-test-404`, `/blogs/does-not-exist-404`, `/admin`, `/api/contact`, `/blog`, `/insights`. |
| Redirect & transport probes | **Measured (live)** | `http://` → `https://`, trailing slash `/about/`, security headers, caching headers, Vercel cache status. |
| Brotli (`br`) compressed wire sizes | **Measured (live)** | Real transfer sizes via `Accept-Encoding: gzip, br` for `/`, initial JS chunks, and main CSS. |
| Static assets & discovery files (`HEAD`) | **Measured (live)** | All initial JS/CSS, hero images, `apple-touch-icon.png`, `/favicon.ico`, `/llms-full.txt`, `/.well-known/ai-catalog.json`. |
| Live `sameAs` social URL reachability (`HEAD`) | **Measured (live)** | Checked LinkedIn, both Instagram handles, YouTube, X, Facebook, and `https://pixelarc.co.in/`. *(Note: social platforms may return `200` walls to automated requests — verify profile ownership manually in a browser.)* |
| Google CrUX / PSI / GSC / GA4 | **Not measured** | No Google API credentials configured; Performance score is live-transfer + code-derived, **not** field CWV. |
| `claude-seo` managed venv / Playwright | **Not initialized** | Run `/seo setup` for native Playwright desktop/mobile screenshots, WCAG touch-target audit, and Lighthouse Agentic Browsing fraction. |
| DataForSEO / Bing Webmaster / Backlinks | **Not measured** | External/paid credentials unavailable; keyword metrics remain `null`. |

---

## 3. Weighted Score Breakdown & Delta History

Uses exact **`claude-seo` v3.0.0** category weights:

| Category | Weight | `SEO_CHECKUp.md` | `SEO_CHECK.md` | **Live (`updates_report_seo.md`)** | Weighted Pts | Live Delta Basis |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Technical SEO | 22% | 62 | 71 | **76 / 100** | 16.72 | Confirmed live HSTS `preload`, `308` HTTP→HTTPS & trailing slash, real `404`/`405`, `X-Robots-Tag`, `15/15` sitemap `200`. Penalized by new catches: `/blog` & `/insights` duplicate `200`, cached `404` `/favicon.ico`, missing `CSP`/`Permissions-Policy`, `.vercel.app` URLs, `95%` dup HTML. |
| Content Quality | 23% | 48 | 48 | **48 / 100** | 11.04 | Unchanged: all 6 blogs `41–71` words, no named authors, no clickable case-study pages, 15 practices & 12 industries trapped in JS tabs. |
| On-Page SEO | 20% | 61 | 65 | **65 / 100** | 13.00 | `15/15` unique live titles/descriptions/canonicals/`h1`, crawlable `<Link>` cards; 4 descriptions `<120` chars, blog OG/title mismatch, modal `<h2>` article titles, `.sr-only` `ServicesPage` `<h1>`. |
| Schema / Structured Data | 10% | 68 | 68 | **65 / 100** | 6.50 | **-3:** Live check proved `youtube.com/@pixelarcdigital` in `sameAs` returns **`HTTP 404`**. Also wrong PIN `500081`, missing Cape Town street, split Instagram, duplicated `FAQPage` & `ProfessionalService` on all routes + `404.html`. |
| Performance (CWV)* | 10% | 58 | 63 | **67 / 100** | 6.70 | **+4:** Measured Brotli wire transfer is only **`177.6 KB` total** (`159.7 KB` JS + `12.5 KB` CSS + `5.4 KB` HTML), fast edge `HIT` (`~70–100 ms`). Still blocked by `PreloaderGate` on cold loads & 3 `fetchPriority="high"` hero images. |
| AI Search Readiness (GEO + Agentic) | 10% | 66 | 66 | **66 / 100** | 6.60 | Live `llms.txt` (`200`, `text/plain`), AI bots allowed; penalized by `95%` dup non-JS HTML, `.vercel.app` + `500081` in `llms.txt`, `Content-Signal` vs `Allow: /` contradiction, `404` on `/.well-known/ai-catalog.json` & `/llms-full.txt`. |
| Images | 5% | 76 | 76 | **76 / 100** | 3.80 | Live hero `.webp` files return `200`, `image/webp`, `immutable`; `0` missing `alt`. Penalized by `668.7 KB` unused `.jpg`s, missing `srcset`/`sizes`, `1344×756` OG ratio, `0.9 KB` `apple-touch-icon.png`. |
| **Total Weighted Score** | **100%** | `60` | `63` | **`64 / 100`** | **64.36** | **Live preview infrastructure is solid; content, domain/entity, and SSR fixes remain.** |

---

## 4. What Passed Live Verification (Confirmed `HTTP` Evidence)

| Check | Live Result | Status |
| --- | --- | :---: |
| HTTP → HTTPS redirect | `http://website-redesign-pixelarc-jfzs.vercel.app/` → **`308`** → `https://...` | **PASS** |
| Trailing-slash normalization | `/about/` → **`308`** → `/about` | **PASS** |
| HSTS header (edge) | `strict-transport-security: max-age=63072000; includeSubDomains; preload` | **PASS** |
| Basic security headers | `x-content-type-options: nosniff`, `x-frame-options: DENY`, `referrer-policy: strict-origin-when-cross-origin` | **PASS** |
| Preview indexing protection | `x-robots-tag: noindex, nofollow` served on **every** `.vercel.app` response | **PASS** |
| `/admin` header protection | `x-robots-tag: noindex, nofollow` served on `/admin` | **PASS** |
| Unknown route 404 | `/nonexistent-seo-test-404` → **`HTTP 404`** (real 404, not soft 404!) | **PASS** |
| Unknown blog slug 404 | `/blogs/does-not-exist-404` → **`HTTP 404`** (real 404!) | **PASS** |
| Contact serverless function | `GET /api/contact` → **`HTTP 405`** (`Allow: POST`, `Cache-Control: no-store`) | **PASS** |
| Sitemap availability & parity | `/sitemap.xml` `200`, `application/xml; charset=utf-8`, **`15 / 15` URLs return `200`** | **PASS** |
| `robots.txt` & `llms.txt` & `site.webmanifest` | All `200` with exact proper `Content-Type` headers and `max-age=86400` | **PASS** |
| Static asset caching | `/assets/*`, `/images/*`, `/apple-touch-icon.png` → `public, max-age=31536000, immutable` | **PASS** |
| HTML revalidation | HTML routes → `public, max-age=0, must-revalidate` | **PASS** |
| Brotli compression | Enabled (`br`) on HTML, JS, and CSS | **PASS** |
| JSON-LD syntax | **`0` syntax errors** across all 15 routes + 404 + `/admin` | **PASS** |
| Static HTML image `alt` | **`0` missing `alt`** across all built routes | **PASS** |

---

## 5. New Issues Caught Live (Not Seen in Local Audits)

| # | Severity | Live Finding | Exact Evidence | Fix | Effort |
| --- | :---: | --- | --- | --- | --- |
| **N1** | **High** | **Broken `sameAs` & footer link: YouTube returns `HTTP 404`** | `HEAD https://www.youtube.com/@pixelarcdigital` → **`HTTP 404`** (linked in `index.html` JSON-LD `sameAs`, `.seo-fallback`, `Footer.tsx`, `pixelarcData.ts`). | Verify the real YouTube channel URL or remove it from `sameAs`, `index.html`, and `SITE_INFO.youtube` until live. | Low |
| **N2** | **High** | **`/blog` and `/insights` serve duplicate homepage `200` HTML** | Both return `HTTP 200` (`20,348 B`) with `<title>Pixel Arc Digital \| AI, Engineering & Growth Studio</title>`, `canonical: /`, `<h1>Pixel Arc Digital Innovations</h1>`, and `592` homepage words because [vercel.json](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/vercel.json#L6-L7) uses `rewrites` instead of `redirects`. | Replace those two `rewrites` with permanent **`redirects`** (`"permanent": true` → HTTP `308`) pointing `/blog` and `/insights` to `/blogs`. | Low |
| **N3** | **Medium** | **`/favicon.ico` returns `HTTP 404` cached `immutable` for 1 YEAR** | `HEAD /favicon.ico` → `404`, `content-type: text/html; charset=utf-8` (`20,250 B`!), **`cache-control: public, max-age=31536000, immutable`** (matched `/(.*)\.(...|ico|...)` in `vercel.json`). | Add a real `public/favicon.ico` (16×16 / 32×32 multi-res ICO) **OR** scope the `immutable` header rule so it does not cache `404` responses. | Low |
| **N4** | **Medium** | **Missing `CSP` & `Permissions-Policy` live headers** | Confirmed live: HSTS **is** present (`preload`), so **only** `Content-Security-Policy` and `Permissions-Policy` are missing. | Add `Permissions-Policy: camera=(), microphone=(), geolocation=()` and start with `Content-Security-Policy-Report-Only` in `vercel.json`. | Low |
| **N5** | **Low** | **`/admin` raw HTML carries `<meta name="robots" content="index, follow">` & homepage metadata** | Protected by HTTP `X-Robots-Tag: noindex, nofollow` (good!), **but** raw HTML still says `index, follow` + homepage title/canonical until JS hydrates. | Emit a dedicated `dist/admin/index.html` with `<meta name="robots" content="noindex, nofollow">` and no canonical. | Low |
| **N6** | **Info** | **`/terms` cold edge TTFB spike (`1,342.7 ms`)** | All other `200` routes responded in `69–432 ms` (warm `HIT`: `69–91 ms`; cold `MISS`: `287–432 ms`). `/terms` hit a `1,342.7 ms` `MISS`. | Transient Vercel edge miss; monitor post-cutover via CrUX/RUM. | — |
| **N7** | **Info** | **Both Instagram handles return `HTTP 200`** | `instagram.com/pixelarcdigital/` → `200`; `instagram.com/pixelarc/` → `200`. Live `pixelarc.co.in` links `pixelarc`; this repo links `pixelarcdigital`. | Open both in a browser and confirm which belongs to Pixel Arc Digital Innovations; consolidate to one handle everywhere. | Low |

---

## 6. Complete Live Route-by-Route Table (All 15 Sitemap URLs + Special Paths)

| Path | HTTP | TTFB (ms) | Cache | Bytes (Raw) | Title (len) | Desc (len) | Words | Sim. to `/` | `og:type` | `og:img` | Canonical | JSON-LD Errs |
| --- | ---: | ---: | :---: | ---: | ---: | ---: | ---: | ---: | :---: | --- | :---: | ---: |
| `/` | 200 | 85.6 | HIT | 20,348 | 51 | 120 | 592 | 100.0% | `website` | `hero-studio.jpg` | self | 0 |
| `/about` | 200 | 345.7 | MISS | 20,541 | 48 | 130 | 564 | **95.2%** | `website` | `hero-studio.jpg` | self | 0 |
| `/services` | 200 | 294.3 | MISS | 20,567 | 49 | 136 | 563 | **96.0%** | `website` | `hero-studio.jpg` | self | 0 |
| `/work` | 200 | 315.2 | MISS | 20,491 | 45 | **114** ⚠️ | 565 | **94.8%** | `website` | `hero-studio.jpg` | self | 0 |
| `/process` | 200 | 300.0 | MISS | 20,512 | 50 | **119** ⚠️ | 562 | **95.2%** | `website` | `hero-studio.jpg` | self | 0 |
| `/blogs` | 200 | 364.4 | MISS | 20,498 | 47 | 126 | 560 | **96.1%** | `website` | `hero-studio.jpg` | self | 0 |
| `/blogs/website-launch-is-only-the-beginning` | 200 | 293.1 | MISS | 21,877 | 54 | 127 | 569 | **95.1%** | `website` ⚠️ | `hero-studio.jpg` ⚠️ | self | 0 |
| `/blogs/making-your-business-visible-in-ai-answers` | 200 | 291.3 | MISS | 21,904 | 54 | 122 | 565 | **94.8%** | `website` ⚠️ | `hero-studio.jpg` ⚠️ | self | 0 |
| `/blogs/from-enquiry-to-customer` | 200 | 289.0 | MISS | 21,706 | 52 | **118** ⚠️ | 566 | **95.3%** | `website` ⚠️ | `hero-studio.jpg` ⚠️ | self | 0 |
| `/blogs/design-systems-that-survive-handoff` | 200 | 432.7 | MISS | 21,817 | 55 | 122 | 564 | **95.7%** | `website` ⚠️ | `hero-studio.jpg` ⚠️ | self | 0 |
| `/blogs/practical-ai-automation-without-black-box-risk` | 200 | 297.9 | MISS | 21,931 | 56 | **119** ⚠️ | 563 | **95.1%** | `website` ⚠️ | `hero-studio.jpg` ⚠️ | self | 0 |
| `/blogs/replacing-fragile-spreadsheets` | 200 | 348.2 | MISS | 21,780 | 49 | 120 | 563 | **95.3%** | `website` ⚠️ | `hero-studio.jpg` ⚠️ | self | 0 |
| `/contact` | 200 | 323.0 | MISS | 20,478 | 46 | 120 | 562 | **95.4%** | `website` | `hero-studio.jpg` | self | 0 |
| `/privacy` | 200 | 287.5 | MISS | 20,484 | 46 | 124 | 557 | **95.7%** | `website` | `hero-studio.jpg` | self | 0 |
| `/terms` | 200 | **1,342.7** | MISS | 20,458 | 44 | 123 | 559 | **95.6%** | `website` | `hero-studio.jpg` | self | 0 |
| `/nonexistent-seo-test-404` | **404** | 327.3 | MISS | 20,250 | 46 | 42 | 591 | **99.7%** | `website` | `hero-studio.jpg` | `/` ⚠️ | 0 |
| `/blogs/does-not-exist-404` | **404** | 90.6 | HIT | 20,250 | 46 | 42 | 591 | **99.7%** | `website` | `hero-studio.jpg` | `/` ⚠️ | 0 |
| `/admin` | 200 | 305.5 | MISS | 20,348 | 51 | 120 | 592 | 100.0% | `website` | `hero-studio.jpg` | `/` ⚠️ | 0 |
| `/blog` | **200** ⚠️ | 69.9 | HIT | 20,348 | 51 | 120 | 592 | 100.0% | `website` | `hero-studio.jpg` | `/` ⚠️ | 0 |
| `/insights` | **200** ⚠️ | 84.3 | HIT | 20,348 | 51 | 120 | 592 | 100.0% | `website` | `hero-studio.jpg` | `/` ⚠️ | 0 |
| `/api/contact` (`GET`) | **405** | 317.2 | MISS | 31 | — | — | — | — | — | — | — | — |

*Every route above returned `x-robots-tag: noindex, nofollow` on the preview host (correct for Vercel preview!). Every HTML route above also still contains **`500081`** (not `500084`) and **`instagram.com/pixelarcdigital`**.*

---

## 7. Live Wire Transfer Sizes (Brotli `br` Confirmed)

| Resource | HTTP | Raw Bytes | Encoding | **Wire Bytes** | Raw → Wire | Cache-Control |
| --- | ---: | ---: | :---: | ---: | ---: | --- |
| `/` (HTML) | 200 | 20,348 B (`19.9 KB`) | `br` | **`5,512 B` (`5.4 KB`)** | -72.9% | `max-age=0, must-revalidate` |
| `/assets/index-DefSJz-l.js` | 200 | 88,186 B (`86.1 KB`) | `br` | **`27,725 B` (`27.1 KB`)** | -68.6% | `max-age=31536000, immutable` |
| `/assets/motion-vendor-4p-L25_5.js` | 200 | 137,866 B (`134.6 KB`) | `br` | **`52,948 B` (`51.7 KB`)** | -61.6% | `max-age=31536000, immutable` |
| `/assets/react-vendor-D1mas8R1.js` | 200 | 255,645 B (`249.7 KB`) | `br` | **`82,294 B` (`80.4 KB`)** | -67.8% | `max-age=31536000, immutable` |
| `/assets/rolldown-runtime-Dl_DZoUm.js` | 200 | 590 B (`0.6 KB`) | `none` | **`590 B` (`0.6 KB`)** | 0% | `max-age=31536000, immutable` |
| `/assets/index-Br4QeNZW.css` | 200 | 67,582 B (`66.0 KB`) | `br` | **`12,761 B` (`12.5 KB`)** | -81.1% | `max-age=31536000, immutable` |
| **Total Initial Critical Payload** | — | **`570.2 KB` raw** | `br` | **`181,830 B` (`177.6 KB`)** | **-68.9%** | — |

### Live Asset / Discovery Endpoint Statuses

| Path | HTTP | Content-Type | Size | Note |
| --- | ---: | --- | ---: | --- |
| `/images/hero-studio.webp` | 200 | `image/webp` | 106.6 KB | LCP candidate — add `srcset` |
| `/images/hero-flatlay.webp` | 200 | `image/webp` | 76.2 KB | Remove `fetchPriority="high"` |
| `/images/hero-architecture.webp` | 200 | `image/webp` | 157.2 KB | Heavy — add `srcset` |
| `/images/hero-studio.jpg` | 200 | `image/jpeg` | 158.3 KB | `1344×756` (prefer `1200×630` OG cover) |
| `/images/hero-architecture.jpg` | 200 | `image/jpeg` | **241.7 KB** | **Unused** — delete (`668.7 KB` total unused `.jpg`s) |
| `/apple-touch-icon.png` | 200 | `image/png` | 0.9 KB | Add `192×192` & `512×512` PWA icons |
| **`/favicon.ico`** | **404** | `text/html` | `20.2 KB` | **Bug (N3): `404` cached `immutable` for 1 year!** |
| `/.well-known/ai-catalog.json` | 404 | `text/html` | 20.2 KB | Optional agent-discovery file absent |
| `/llms-full.txt` | 404 | `text/html` | 20.2 KB | Optional full LLM doc absent |

---

## 8. Live Social & Entity Reachability Check

| URL | HTTP Status | Finding |
| --- | :---: | --- |
| `https://pixelarc.co.in/` | **`200`** | Live production domain confirmed active |
| `https://www.linkedin.com/company/pixel-arc-digital/` | `200` | Reachable *(confirm company page & website link in browser)* |
| `https://www.instagram.com/pixelarcdigital/` | `200` | Reachable *(confirm ownership vs `/pixelarc/`)* |
| `https://www.instagram.com/pixelarc/` | `200` | Reachable *(linked on live `pixelarc.co.in`)* |
| **`https://www.youtube.com/@pixelarcdigital`** | **`HTTP 404`** ❌ | **BROKEN — fix or remove from `sameAs`, `index.html`, and `Footer.tsx`** |
| `https://x.com/pixelarcdigital` | `200` | Reachable *(confirm ownership in browser)* |
| `https://www.facebook.com/pixelarcdigital/` | `200` | Reachable *(confirm ownership in browser)* |

---

## 9. Remaining Issues Carried Over From Local Audit

All previously verified codebase/content issues still apply live (details, keyword table, competitor matrix, and ready-to-paste snippets remain in [SEO_CHECK.md](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/SEO_CHECK.md)):

- **Critical:** Hardcoded `.vercel.app` URLs (`index.html`, `vite.config.ts`, `SeoMeta.tsx`, `sitemap.xml`, `robots.txt`, `llms.txt`), Hyderabad PIN **`500081`** vs live **`500084`**, omitted Cape Town street address, **6 blog stubs (`41–71` words)**, and cold-load blocking **`PreloaderGate`**.
- **High:** Fake prerendering (**`94.8%–96.1%`** duplicate HTML; **`99.7%`** on `404.html`), no dedicated service/industry/case-study URLs, zero named authors/verified outcomes, blog `og:type`/`og:image`/`twitter:image`/title mismatch, duplicated `FAQPage` & `ProfessionalService` schema on all 14 inner routes + `404.html`. *(Reminder: Google retired `FAQPage` rich results for all sites on May 7, 2026 — existing valid markup is `Info`, not an error.)*
- **Medium:** 4 descriptions `<120` chars (`/work`, `/process`, `/blogs/from-enquiry-to-customer`, `/blogs/practical-ai-automation-without-black-box-risk`), `/blogs/:slug` `<h1>` stuck as `"Blogs"`, `.sr-only` `ServicesPage` `<h1>`, unlinked footer capabilities, redundant `hreflang`, `html/body overflow: hidden`, `668.7 KB` unused `.jpg`s, missing `srcset`/`sizes`, 3 competing `fetchPriority="high"` hero images, `BlogPosting` missing `dateModified`/`Person` author, incomplete `site.webmanifest`, `Content-Signal: ai-train=no` vs `Allow: /` contradiction, and verifying Vercel production env vars for `/api/contact` (`RESEND_API_KEY` + `CONTACT_TO_EMAIL` or `CONTACT_WEBHOOK_URL`).
- **Low:** Long blog slug (`102` chars on `.vercel.app`), `1344×756` OG image ratio (vs `1200×630`), unloaded `"KH Teka"` font, unused `public/_headers`, `/admin` `demoStore.ts` fallback.

---

## 10. Immediate Quick-Fix Snippet (`vercel.json` — Fixes N2, N3, N4)

1. **Replace `/blog` and `/insights` `rewrites` with permanent `redirects`:**
```json
"redirects": [
  { "source": "/blog", "destination": "/blogs", "permanent": true },
  { "source": "/insights", "destination": "/blogs", "permanent": true }
],
"rewrites": [
  { "source": "/admin", "destination": "/index.html" },
  { "source": "/admin/:path*", "destination": "/index.html" }
]
```
2. **Add a real `public/favicon.ico`** (so `/favicon.ico` stops returning a 1-year-cached `404`!).
3. **Add `Permissions-Policy` and report-only `CSP`** to the `/(.*)` headers block:
```json
{ "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" },
{ "key": "Content-Security-Policy-Report-Only", "value": "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; connect-src 'self' https://challenges.cloudflare.com;" }
```
4. **Fix N1 (`youtube.com/@pixelarcdigital` `404`)**: remove or replace with the verified YouTube channel URL in `index.html`, `src/data/pixelarcData.ts`, and `src/components/Footer.tsx`.

---

## 11. Prioritized Next Steps

### Days 1–3 (High-ROI Live Fixes)
1. Fix `/blog` & `/insights` **`308` redirects** (N2), add `public/favicon.ico` (N3), remove/fix broken **YouTube `404`** (N1), add `Permissions-Policy` + report-only `CSP` (N4), strip canonical/schema from `404.html` & emit dedicated `admin/index.html` (`noindex, nofollow`).
2. Confirm `TO CONFIRM` legal facts (Hyderabad `500084` full address, Cape Town street address, official Instagram handle, YouTube/X/Facebook ownership, Forgent Global URL) and update repo + `llms.txt` + `sameAs`.
3. Add `VITE_SITE_URL` env var pointing production builds to `https://pixelarc.co.in` (keep `X-Robots-Tag: noindex` on `*.vercel.app`).
4. Remove the cold-load blocking `PreloaderGate` overlay on `/`, drop extra `fetchPriority="high"` attributes, expand the 4 short meta descriptions, and delete the `668.7 KB` unused `.jpg` files.
5. Configure Vercel env vars for `/api/contact` (`RESEND_API_KEY` + `CONTACT_TO_EMAIL` or `CONTACT_WEBHOOK_URL`) and submit one live test enquiry.

### Weeks 2–8 (Strategic SEO Growth)
6. Move from `.seo-fallback` CSR to **true route-level SSR/SSG** (`<30%` cross-route HTML similarity).
7. Expand all 6 blog posts to **`900–1,500+` words** with dedicated page layout (`<h1>` = article title), `dateModified`, and verified `Person` author bios.
8. Create dedicated indexable pages for core services (`/services/ai-agents`, `/services/geo-aeo`, `/services/software-engineering`, `/services/crm-automation`, `/services/branding`, `/services/enterprise-erp`), top industries, and `/work/:slug` case studies.
9. Run **Google PageSpeed Insights** + **Rich Results Test** post-cutover to `pixelarc.co.in`, verify `X-Robots-Tag` is **NOT** present on `pixelarc.co.in`, and connect **Google Search Console**.

### 30-Day Recheck (Target: **2027-01-22**)
- Re-run this live probe against `https://pixelarc.co.in/` (confirm `200`, NO `X-Robots-Tag: noindex`, `308` on `/blog` & `/insights`, `200` on `/favicon.ico`, `0` broken `sameAs` links, `<30%` HTML similarity, mobile LCP `≤ 2.5s`, INP `≤ 200ms`).
- Run `/seo setup` once to enable native `claude-seo` Playwright screenshots and Lighthouse Agentic Browsing checks.

---

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Built by agricidaniel. Join the AI Marketing Hub community
🆓 Free  → https://www.skool.com/ai-marketing-hub
⚡ Pro   → https://www.skool.com/ai-marketing-hub-pro
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
