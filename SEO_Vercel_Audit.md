# SEO_Vercel_Audit.md — Live Technical & On-Page SEO Audit

**Target URL (exclusively audited):** `https://website-redesign-pixelarc-jfzs.vercel.app/`  
**Audit Date:** `2026-12-23` (`13:11–13:15 UTC`)  
**Methodology:** Live HTTP probes (no-redirect + Brotli/gzip checks), live raw HTML/CSS/JS/XML/JSON inspection across all 15 sitemap routes + infra/special paths, live headless Chrome CDP rendered DOM audit across 17 routes (desktop `1440×900` + mobile `390×844`), and live Mobile Lighthouse `12.8.2`.  
**Scope Note:** No other website was visited, searched, or compared. No company details or scores are compared against earlier reports. No code was modified and nothing was deployed during this audit.

---

## 1. Overall SEO Score: **`87 / 100`**

*(This weighted score reflects only the live audit of `https://website-redesign-pixelarc-jfzs.vercel.app/`. **Intentional preview `noindex` headers and production-domain URLs are not penalized.** For reference, Mobile Lighthouse `12.8.2` reported an automated SEO score of **`69 / 100`** solely because its `is-crawlable` audit flags the intentional preview `noindex`.)*

| Category | Weight | Score | Weighted Pts | Key Evidence |
| --- | ---: | ---: | ---: | --- |
| Technical SEO | 22% | **92 / 100** | 20.24 | True SSR HTML across all 15 public routes (`14.3%–26.2%` sim to `/`), `0` app console errors, `0` failed API calls, native document scroll, security headers, Brotli (`11.5 KB` `/`), clean `404` & `/admin` shells; minor 2-hop `/blog/` & `/insights/` redirects and `CSP-Report-Only` |
| Content Quality | 23% | **76 / 100** | 17.48 | Unique per-route SSR content, full dedicated article pages on `/blogs/:slug`, `0` heading skips; light word counts on `/contact` (`184` rendered words) and short editorial blog bodies (`236–275` rendered `<main>` words) |
| On-Page SEO | 20% | **94 / 100** | 18.80 | Titles `32–54` chars, descriptions `120–148` chars, single visible `<h1>` per route matching raw & rendered DOM, `og:type="article"`, `og:image === twitter:image`, `4/4` footer capabilities linked, `0` broken links, `0` mobile overflow |
| Schema / Structured Data | 10% | **92 / 100** | 9.20 | Exactly `1` valid JSON-LD `@graph` block per public route (`0` parse errors, `0` on `/admin` & `404`), `FAQPage` scoped to `/`, `ProfessionalService` scoped to `/` & `/services`, `BlogPosting` with `datePublished` & `dateModified`; Cape Town `PostalAddress` lacks street/PIN and `BlogPosting.author` is `Organization` |
| Performance (Lab CWV) | 10% | **80 / 100** | 8.00 | LH Mobile Performance `81`, **`CLS 0`**, **`TBT 160 ms`**, `Total Byte Weight 468 KiB`, instant hero paint (`h1Opacity: 1`, `imgOpacity: 1`); `LCP 3.5 s`, `FCP 3.2 s`, `3.8 s` main-thread work, `180 ms` render-blocking CSS |
| AI / Crawler Readiness | 10% | **92 / 100** | 9.20 | Valid `robots.txt` (`robots-txt` passes LH), valid `sitemap.xml` (`15/15`), clean UTF-8 `llms.txt`, unique non-JS SSR HTML; optional `ai-catalog.json` & `llms-full.txt` absent (`404`) |
| Images | 5% | **86 / 100** | 4.30 | WebP + responsive `srcSet`/`sizes`, exact `width`/`height`, `0` missing `alt`, `1` `fetchPriority="high"` hero image, `1200×630` JPG OG covers, `192`/`512` manifest icons; LH still flags `161 KiB` image delivery & `117 KiB` responsive sizing savings |
| **Total** | **100%** | **`87 / 100`** | **87.22** | — |

---

## 2. Deployed Build Identification

The live deployment does not expose a Git commit SHA in HTTP headers or HTML. The exact observable build fingerprint is:

| Signal | Live Observed Value |
| --- | --- |
| `Last-Modified` (`/`) | `Wed, 23 Dec 2026 13:05:04 GMT` |
| `Etag` (`/`) | `"bfc3e9145ddeda575ab7df39b7bbb451"` |
| `og:updated_time` (raw HTML) | `2026-12-23T13:04:49.003Z` |
| `Content-Length` (`/`) | `63,471` bytes (`11,487 B` Brotli / `11,816 B` gzip) |
| `X-Vercel-Cache` / Edge PoP | `HIT` / `bom1` |
| Entry JS / CSS hashes | `/assets/index-Db1HDWk7.js` (`200,748 B`), `/assets/index-CXt4Nwx8.css` (`67,733 B`) |
| Shared chunk hashes | `rolldown-runtime-BLXQ4ufn.js` (`779 B`), `react-vendor-DUg4x4L0.js` (`256,972 B`), `motion-vendor-D51qax_Y.js` (`138,373 B`) |

**Inferred local commit:** Local `git log` shows commit `d65e31c` (`2026-12-23 18:34:xx +0530` / `13:04:xx UTC`), matching `og:updated_time` (`13:04:49.003Z`), exact `63,471 B` `/` HTML byte size, and shared chunk hashes (`rolldown-runtime-BLXQ4ufn.js`, `react-vendor-DUg4x4L0.js`, `motion-vendor-D51qax_Y.js`). Exact commit SHA cannot be independently confirmed from HTTP headers alone.

---

## 3. Intentional Preview Configuration (Not Counted as Faults)

- **`noindex, nofollow` on preview host:** `X-Robots-Tag: noindex, nofollow` HTTP headers and hydrated `<meta name="robots" content="noindex, nofollow">` on `*.vercel.app` (which triggers Lighthouse's `is-crawlable` audit) are **intentional** and **not counted as faults**.
- **Production-domain URLs in canonicals, sitemap, schema, `robots.txt`, `llms.txt`, and social tags:** References pointing to `https://pixelarc.co.in` are **intentional for now** and **not counted as faults**.

---

## 4. Remaining Issues & Improvement Opportunities (Evidence, Fix, Priority)

*(Zero Critical or High blockers remain on the live preview.)*

### Medium Priority

| ID | Issue | Live Evidence | Impact | Recommended Fix |
| --- | --- | --- | --- | --- |
| **M1** | **Mobile Lighthouse `LCP` (`3.5 s`) and `FCP` (`3.2 s`) above Good thresholds (`<= 2.5 s` / `<= 1.8 s`)** | Mobile Lighthouse `12.8.2` (`13:14:17Z`): `FCP 3.2 s`, `LCP 3.5 s` (`hero-studio-640w.webp`), `Speed Index 3.9 s`, `TTI 4.5 s`, `mainthread-work-breakdown 3.8 s`, `render-blocking-insight` (`180 ms` on `index-CXt4Nwx8.css`), `unused-javascript` (`54 KiB`). | Slower simulated 4G mobile paint and slightly higher main-thread work. | Inline critical above-the-fold CSS (or split non-home page styles), defer non-critical route hydration/chunks, and reduce initial main-thread JS work. |
| **M2** | **Further responsive image sizing & compression savings (`161 KiB` / `117 KiB` in LH)** | Mobile Lighthouse flags `image-delivery-insight` (`161 KiB`) and `uses-responsive-images` (`117 KiB`). On mobile (`390×844`), flanking hero cards (`24vw` ≈ `94 px` CSS) still select `640w` variants (e.g. `hero-architecture-640w.webp` at `77.2 KB`). | Downloads extra image bytes on narrow mobile viewports. | Add a `320w` WebP variant for small thumbnail/flanking cards (`(max-width: 639px) 24vw`) and re-compress `hero-architecture` / `pod-review` WebPs. |
| **M3** | **Thin editorial copy depth on `/contact` and short blog posts** | Rendered `<main>` word counts: `/contact` has **`184` words**; the 6 `/blogs/:slug` pages have **`236–275` words** total (including header, breadcrumb, and related-articles cards). | Limited topical depth for competitive non-branded informational and commercial queries. | Expand each blog post into a comprehensive guide (`900–1,500+` words) with concrete examples and internal links, and add brief engagement/location context on `/contact`. |
| **M4** | **2-hop `308` redirect chains for `/blog/` and `/insights/`** | Live HTTP probes:<br>• `/blog/` → `308 /blog` → `308 /blogs` (2 hops)<br>• `/insights/` → `308 /insights` → `308 /blogs` (2 hops)<br>*(Vercel's `trailingSlash: false` normalization executes before custom `redirects`.)* | Minor extra round-trip on trailing-slash legacy alias URLs. | Configure Vercel `routes` or edge middleware if single-hop `308` from `/blog/` and `/insights/` straight to `/blogs` is required. |
| **M5** | **Mobile Lighthouse `color-contrast` (`Accessibility: 96 / 100`)** | Lighthouse flags 3 elements on `#11110F`: `footer` `"arc"` (`#D81B38` on `#11110F` = `3.72:1` < `4.5:1`), plus the `aria-hidden="true"` oversized footer watermark (`pixel` `1.18:1`, `arc` `1.17:1`). | Docks automated Accessibility score by 4 points. | Adjust the small footer `"arc"` red shade on dark surfaces (e.g. `#FF4D6A` passes `4.5:1`) if brand guidelines allow; the `aria-hidden` watermark is decorative. |
| **M6** | **Incomplete Cape Town `PostalAddress` & `Organization`-only `BlogPosting.author`** | `Organization.address[1]` lists `addressLocality: "Cape Town"`, `addressRegion: "Western Cape"`, `addressCountry: "ZA"` with no `streetAddress` or `postalCode`. `BlogPosting.author` uses `@type: Organization`. | Incomplete second-location postal schema and less specific authorship signals. | Add verified Cape Town street address/postal code and named `@type: Person` authors (with verified profiles) once confirmed. |

### Low Priority

| ID | Issue | Live Evidence | Impact | Recommended Fix |
| --- | --- | --- | --- | --- |
| **L1** | **Concatenated `<h1>` `textContent` on `/work`** | In headless Chrome, `/work` `<h1>` `textContent` reads `"built forimpactmade forculture"` (no space between `<br />`-separated words). | Minor text-extraction quirk for scrapers reading `textContent` without line breaks. | Add trailing spaces before `<br />` or `aria-label="built for impact, made for culture"` on the `/work` `<h1>`. |
| **L2** | **`Content-Security-Policy-Report-Only` not yet enforcing** | Live `/` sends `Content-Security-Policy-Report-Only` including `'unsafe-inline'` in `script-src`. | Good rollout posture; policy is not yet enforced. | Review production violation reports, tighten `script-src` if feasible, and promote to enforcing `Content-Security-Policy`. |
| **L3** | **Minimal `apple-touch-icon.png` (`432 B`) & absent optional AI discovery files** | `/apple-touch-icon.png` (`432 B`) and `/icon-192.png` (`458 B`) are minimal geometric PNGs; `/.well-known/ai-catalog.json` and `/llms-full.txt` return `404`. | Negligible SEO impact; minor PWA polish. | Optionally export richer branded app icons and add `/llms-full.txt` if desired. |
| **L4** | **AI training policy confirmation (`robots.txt`)** | `robots.txt` sets `Allow: /` for `GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `PerplexityBot`, and `Google-Extended` (passes Lighthouse `robots-txt`). | Ambiguity only if AI model training should be blocked. | Confirm whether `GPTBot` and `Google-Extended` should stay `Allow: /` or be changed to `Disallow: /`. |

---

## 5. Complete Live Verification Tables

### A. Status Codes, Headers & Infrastructure Endpoints

| Endpoint | Status | Size | `Content-Type` | `Cache-Control` | Notes |
| --- | :---: | ---: | --- | --- | --- |
| `/` (raw) | `200` | `63,471 B` | `text/html; charset=utf-8` | `public, max-age=0, must-revalidate` | Brotli `11,487 B`; Gzip `11,816 B` |
| `/robots.txt` | `200` | `335 B` | `text/plain; charset=utf-8` | `public, max-age=86400` | Passes Lighthouse `robots-txt` |
| `/sitemap.xml` | `200` | `2,743 B` | `application/xml; charset=utf-8` | `public, max-age=86400` | `15` URLs, all return `200` on preview paths |
| `/llms.txt` | `200` | `2,516 B` | `text/plain; charset=utf-8` | `public, max-age=86400` | Clean UTF-8 |
| `/site.webmanifest` | `200` | `667 B` | `application/manifest+json; charset=utf-8` | `public, max-age=86400` | `180×180`, `192×192`, `512×512` icons |
| `/favicon.ico` | `200` | `5,430 B` | `image/vnd.microsoft.icon` | `public, max-age=86400, must-revalidate` | Valid multi-size ICO |
| `/apple-touch-icon.png` | `200` | `432 B` | `image/png` | `public, max-age=86400, must-revalidate` | `180×180` |
| `/icon-192.png` / `/icon-512.png` | `200` | `458 B` / `1,540 B` | `image/png` | `public, max-age=86400, must-revalidate` | `192×192` & `512×512` |
| `/_headers` | `404` | `3,149 B` | `text/html; charset=utf-8` | `public, max-age=0, must-revalidate` | Cleanly removed |
| `/admin` & `/admin/settings` | `200` | `3,237 B` | `text/html; charset=utf-8` | `public, max-age=0, must-revalidate` | `noindex, nofollow`, `0` JSON-LD, `0` canonical |
| `/this-page-does-not-exist-audit-404` | `404` | `3,149 B` | `text/html; charset=utf-8` | `public, max-age=0, must-revalidate` | True `404`, `noindex, nofollow`, `0` JSON-LD |
| `/blogs/non-existent-slug-audit-404` | `404` | `3,149 B` | `text/html; charset=utf-8` | `public, max-age=0, must-revalidate` | True `404` on unknown blog slug |
| `/api/contact` (`GET`) | `405` | `31 B` | `application/json; charset=utf-8` | — | Method Not Allowed as expected |

**Redirects Verified:**
- `http://website-redesign-pixelarc-jfzs.vercel.app/` → `308` → `https://website-redesign-pixelarc-jfzs.vercel.app/`
- `/about/`, `/services/`, `/blogs/`, `/admin/` → `308` → non-slash canonical (1 hop)
- `/blog` → `308` → `/blogs` (1 hop); `/insights` → `308` → `/blogs` (1 hop)
- `/blog/` → `308 /blog` → `308 /blogs` (2 hops); `/insights/` → `308 /insights` → `308 /blogs` (2 hops)

### B. Raw vs Rendered HTML Matrix (All 15 Sitemap Routes + Admin + 404)

| Route | HTTP | Raw Bytes | Title len | Desc len | Raw Words | Sim. to `/` | Ren. `<main>` Words | Raw `h1` == Ren. `h1` | `og:type` | `og:img == tw:img` | JSON-LD (Raw & Ren.) |
| --- | :---: | ---: | :---: | :---: | ---: | ---: | ---: | :---: | :---: | :---: | --- |
| `/` | `200` | 63,471 | 51 | 120 | 604 | 100.0% | 606 | ✅ (`Pixel Arc Digital Innovations`) | `website` | ✅ | `1` (`Org, WebSite, ProfSvc, FAQPage`) |
| `/about` | `200` | 34,026 | 48 | 130 | 309 | **24.4%** | 324 | ✅ | `website` | ✅ | `1` (`Org, WebSite, BreadcrumbList`) |
| `/services` | `200` | 77,141 | 54 | 136 | 468 | **14.8%** | 306 | ✅ (`Services — AI, Engineering, Brand & Growth`) | `website` | ✅ | `1` (`Org, WebSite, ProfSvc, BreadcrumbList`) |
| `/work` | `200` | 60,985 | 46 | 141 | 361 | **14.3%** | 376 | ✅ | `website` | ✅ | `1` (`Org, WebSite, BreadcrumbList`) |
| `/process` | `200` | 47,598 | 47 | 148 | 278 | **26.2%** | 289 | ✅ | `website` | ✅ | `1` (`Org, WebSite, BreadcrumbList`) |
| `/blogs` | `200` | 41,171 | 35 | 126 | 301 | **23.9%** | 329 | ✅ (`Blogs`) | `website` | ✅ | `1` (`Org, WebSite, BreadcrumbList`) |
| `/blogs/website-launch-is-only-the-beginning` | `200` | 36,262 | 54 | 127 | 211 | **25.2%** | 275 | ✅ (Article title) | `article` | ✅ | `1` (`Org, WebSite, Breadcrumb, BlogPosting`) |
| `/blogs/making-your-business-visible-in-ai-answers` | `200` | 36,129 | 54 | 122 | 191 | **25.0%** | 250 | ✅ (Article title) | `article` | ✅ | `1` (`Org, WebSite, Breadcrumb, BlogPosting`) |
| `/blogs/from-enquiry-to-customer` | `200` | 36,114 | 52 | 140 | 189 | **22.4%** | 249 | ✅ (Article title) | `article` | ✅ | `1` (`Org, WebSite, Breadcrumb, BlogPosting`) |
| `/blogs/design-systems-that-survive-handoff` | `200` | 36,068 | 47 | 122 | 182 | **22.2%** | 243 | ✅ (Article title) | `article` | ✅ | `1` (`Org, WebSite, Breadcrumb, BlogPosting`) |
| `/blogs/practical-ai-automation-without-black-box-risk` | `200` | 36,161 | 48 | 139 | 182 | **22.0%** | 239 | ✅ (Article title) | `article` | ✅ | `1` (`Org, WebSite, Breadcrumb, BlogPosting`) |
| `/blogs/replacing-fragile-spreadsheets` | `200` | 36,034 | 49 | 120 | 176 | **22.0%** | 236 | ✅ (Article title) | `article` | ✅ | `1` (`Org, WebSite, Breadcrumb, BlogPosting`) |
| `/contact` | `200` | 41,317 | 40 | 120 | 167 | **22.2%** | 184 | ✅ | `website` | ✅ | `1` (`Org, WebSite, BreadcrumbList`) |
| `/privacy` | `200` | 30,503 | 34 | 124 | 233 | **22.4%** | 247 | ✅ | `website` | ✅ | `1` (`Org, WebSite, BreadcrumbList`) |
| `/terms` | `200` | 30,347 | 32 | 123 | 199 | **23.1%** | 215 | ✅ | `website` | ✅ | `1` (`Org, WebSite, BreadcrumbList`) |
| `/admin` | `200` | 3,237 | 44 | 65 | 21 | 5.1% | 22 | `Admin Portal` → `Backend unavailable` | `website` | ✅ | `0` |
| `/this-page-does-not-exist-audit-404` | `404` | 3,149 | 46 | 42 | 22 | 4.2% | 96 | `Page not found` | `website` | ✅ | `0` |

*Additional rendered checks across all 17 routes:* `0` app console errors, `0` console/hydration warnings, `0` failed `/api/*` requests, `0` heading skips, `0` missing `alt`, `0` missing `srcSet`/`sizes`, `1` `fetchPriority="high"` hero image on `/` (`hero-studio.webp`) and on each article cover, `html/body` `overflow-y: visible` (native document scrolling), `4/4` footer capabilities linked, `DM Sans` loaded, and `0` horizontal overflow on mobile (`390×844`).

### C. Live Mobile Lighthouse `12.8.2` (`2026-12-23T13:14:17Z`)

| Category / Metric | Value | Score | Notes |
| --- | --- | :---: | --- |
| **Performance** | — | **`81`** | Simulated mobile throttling |
| **Accessibility** | — | **`96`** | `color-contrast` on footer `#D81B38` `"arc"` & `aria-hidden` watermark |
| **Best Practices** | — | **`100`** | `0` failing audits |
| **SEO** | — | **`69`** | Only `is-crawlable` (**intentional preview `noindex`**) failed; `robots-txt` passed |
| **FCP** | `3.2 s` | `0.42` | — |
| **LCP** | `3.5 s` | `0.63` | Element: `hero-studio-640w.webp` |
| **TBT** | `160 ms` | `0.94` | — |
| **CLS** | `0` | `1.00` | — |
| **Speed Index** | `3.9 s` | `0.82` | — |
| **TTFB (`server-response-time`)** | `130 ms` | `1.00` | — |
| **Total Byte Weight** | `468 KiB` | `1.00` | — |

---

## 6. What Could Not Be Tested

1. **External links & social profiles:** LinkedIn, Instagram, X, Facebook, and production `pixelarc.co.in` links were **not visited** per audit rules.
2. **Contact form submission (`POST /api/contact`):** Only `GET /api/contact` (`405`) was probed; no live enquiry was submitted.
3. **Field Core Web Vitals & Search Console data:** No CrUX, GSC, GA4, Bing Webmaster, or DataForSEO data exists for this preview URL. All performance numbers are lab measurements.
4. **CSP violation reports under interactive form use:** No CSP errors occurred during automated route loads; interactive Turnstile/form submission was not exercised.
5. **Exact deployed Git commit SHA:** Not exposed in Vercel headers or HTML (`d65e31c` is inferred from timestamps, HTML byte size, and shared chunk hashes).
