# SEO_Updates.md — Full `claude-seo` Audit Report (`PixalArc-Web`)

**Audited with:** `claude-seo` v3.0.0 plugin (`page_checks.py`, `content_quality.py`, `seo_updates.py`, `seo-audit` scoring rubric, plus full codebase, `dist/` build, asset, and WebSearch entity grounding checks)  
**Project:** `c:\Users\navan\OneDrive\Desktop\DUMP\PixalArc-Web`  
**Git HEAD Audited:** `951dfbf` (*Phase 1 SEO fixes: 308 redirects, favicon, security headers, single SITE_URL, clean 404/admin shells*)  
**Production Target Domain:** `https://pixelarc.co.in/` *(confirmed live via WebSearch)*  
**Audit Date:** 2026-12-23  
**Detected Business Type:** B2B Digital Innovation Studio / Agency (AI Agents, Software Engineering, Brand Craft, SEO/GEO/AEO, Growth)  
**Overall Weighted SEO Health Score:** **`66 / 100`** *(+2 vs [updates_report_seo.md](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/updates_report_seo.md) `64 / 100`, +3 vs [SEO_CHECK.md](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/SEO_CHECK.md) `63 / 100`, +6 vs [SEO_CHECKUp.md](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/SEO_CHECKUp.md) `60 / 100`)*

---

## 1. Executive Verdict (Answer-First)

1. **Where you stand:** Commit `951dfbf` resolved almost every Phase 1 technical hygiene issue — unified `SITE_URL` (`https://pixelarc.co.in`), permanent `308` redirects for `/blog` and `/insights`, real multi-size `favicon.ico` with safe `24h` caching, `Permissions-Policy` + report-only `CSP`, removal of the broken YouTube `404` `sameAs` link, and clean `noindex, nofollow` shells for `404.html` and `/admin/index.html`.
2. **Why the score is `66 / 100` (and NOT `92 / 100` from older [seo.md](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/seo.md)):** [seo.md](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/seo.md) scored only the automated `.seo-fallback` HTML checks (`page_checks.py` `47/47`, `content_quality.py` `87/100`). A full `claude-seo` audit also evaluates **real content depth, cross-route HTML uniqueness, verified NAP/entity accuracy, non-branded SERP visibility, and cold-load LCP UX** — which expose major remaining gaps.
3. **Single biggest lever:** Replace the cloned `.seo-fallback` prerendering (`93.8%–95.5%` duplicate HTML across all 14 inner routes) with **true route-level SSR/SSG content**, fix the **wrong Hyderabad PIN (`500081` → `500084`)** and missing street addresses, and expand the **6 blog stubs (`41–71` words each)** into `900–1,500+` word authoritative articles with dedicated service/case-study URLs.

### Top 4 Blockers Right Now
1. **Wrong / incomplete NAP & entity data (`Critical`):** Repo still has Hyderabad PIN **`500081`** in `index.html`, `public/llms.txt`, `src/data/pixelarcData.ts`, and `src/components/Footer.tsx` — live `pixelarc.co.in` confirms **`500084`**, plus full Hyderabad & Cape Town street addresses are missing.
2. **Thin blog content (`Critical`):** All 6 blog posts in `src/data/pixelarcData.ts` are **`41–71` words** — far below the `800–1,500+` word depth needed to rank or earn AI citations.
3. **Fake prerendering / `93.8%–95.5%` duplicate HTML (`High`):** `vite.config.ts` `prerenderRoutesPlugin()` copies the entire homepage `.seo-fallback` into all 14 inner routes and only swaps `<h1>` and one lead `<p>`.
4. **Non-branded SERP invisibility (`High`):** WebSearch confirms Pixel Arc owns its brand queries, **but does not appear** for target commercial queries like `"GEO" "AEO" agency Hyderabad India` or `"AI agent" software engineering studio Hyderabad India`.

---

## 2. Audit Coverage & Data Limitations

| Source / Check | Status | Details |
| --- | --- | --- |
| `claude-seo` `page_checks.py` | **Measured (local `dist/`)** | Ran 47 of 49 deterministic checks on `/`, `/services`, and `/blogs/website-launch-is-only-the-beginning`. `noindex-header` & `charset-mismatch` skipped (no live HTTP headers in local file mode). |
| `claude-seo` `content_quality.py` | **Measured (local `dist/`)** | Ran on `/`, `/services`, and `/blogs/website-launch-is-only-the-beginning`. |
| `claude-seo` `seo_updates.py` | **Measured (local ledger)** | Checked 51 confirmed Google updates since `2026-01` (ledger last verified `2026-11-30`, `freshness.stale: false`, age 23 days). |
| Full `dist/` + `src/` + `public/` + `vercel.json` + `api/` audit | **Measured (local)** | All 17 `dist/*.html` files, 11 `src/pages/*.tsx`, 12 `public/images/*`, 18 `dist/assets/*`, `favicon.ico`, `apple-touch-icon.png`, `robots.txt`, `sitemap.xml`, `llms.txt`, `site.webmanifest`. |
| Search & Entity Grounding Check (WebSearch Proxy) | **Measured (WebSearch)** | 6 queries run across brand, NAP/PIN, ecosystem, and commercial non-branded Hyderabad queries. |
| Live HTTP probe of commit `951dfbf` | **Not re-run** | Local workspace audit of `951dfbf` (previous live audit in [updates_report_seo.md](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/updates_report_seo.md) tested `97d309f` — confirm `951dfbf` is deployed & re-probe headers after push). |
| `claude-seo` managed venv / Playwright | **Unavailable** | `runtime.py doctor --json` reports `ready: false` (`managed environment is missing`). Visual screenshots, WCAG touch-target checks, and Lighthouse Agentic Browsing fraction (`X/N`) require running `/seo setup`. |
| Google CrUX / PSI / GSC / GA4 / DataForSEO / Bing | **Unavailable** | No API credentials configured. Performance score is code/asset + prior live Brotli benchmark (`177.6 KB`), **not** field CWV. Keyword search volumes/difficulties remain strictly unmeasured (`N/A`). |

---

## 3. Weighted SEO Health Score Breakdown & Progress History

Uses exact **`claude-seo` v3.0.0** category weights:

| Category | Weight | `SEO_CHECKUp` | `SEO_CHECK` (`97d309f` local) | `updates_report_seo` (`97d309f` live) | **`SEO_Updates` (`951dfbf`)** | Weighted Pts | Key Takeaway |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Technical SEO | 22% | 62 | 71 | 76 | **81 / 100** | 17.82 | **+5:** `308` redirects, `favicon.ico`, `CSP-RO`/`Permissions-Policy`, unified `SITE_URL`, clean `404`/`admin` shells. Held back by `94–95.5%` dup HTML & `overflow: hidden`. |
| Content Quality | 23% | 48 | 48 | 48 | **48 / 100** | 11.04 | Unchanged: 6 thin blog stubs (`41–71` words), no named authors, no `/work/:slug` case studies, wrong PIN `500081`. |
| On-Page SEO | 20% | 61 | 65 | 65 | **65 / 100** | 13.00 | `15/15` unique titles/canonicals/`h1` & `47/47` checks pass; still has 4 short descriptions, blog OG/`og:type`/title mismatches, `.sr-only` H1s, `Blogs` H1 on articles. |
| Schema / Structured Data | 10% | 68 | 68 | 65 | **71 / 100** | 7.10 | **+6:** Broken YouTube `404` removed from `sameAs`; JSON-LD stripped from `404.html` & `admin/index.html`. Still has `500081`, missing streets, duplicated `FAQPage`/`ProfessionalService`. |
| Performance (CWV)* | 10% | 58 | 63 | 67 | **67 / 100** | 6.70 | Good Brotli transfer (`~177.6 KB` critical payload), but still blocked by cold-load `PreloaderGate`, 3 `fetchPriority="high"` images, `0` `srcSet`, unloaded `KH Teka`. |
| AI Search Readiness (GEO + Agentic) | 10% | 66 | 66 | 66 | **69 / 100** | 6.90 | **+3:** `llms.txt`/`robots.txt`/`sitemap.xml` all use `pixelarc.co.in`. Still has `500081` in `llms.txt`, `95%` dup non-JS HTML, `Content-Signal` vs `Allow: /` conflict. |
| Images | 5% | 76 | 76 | 76 | **76 / 100** | 3.80 | `0` missing `alt`/dims, `.webp` everywhere, `favicon.ico` added. Still has `668.7 KB` unused `.jpg`s, `0` `srcSet`, `1344×756` OG ratio, `920 B` `apple-touch-icon.png`. |
| **Total Weighted Score** | **100%** | `60` | `63` | `64` | **`66 / 100`** | **66.36** | **Solid technical foundation (+6 overall); content, NAP accuracy & real SSG unlock 85+.** |

*\*Performance score reflects codebase + prior live Brotli measurements, not Google CrUX field data.*

---

## 4. Confirmed Fixes Since `updates_report_seo.md` (Commit `951dfbf`)

| # | Previous Issue | Current Verified State | Status |
| --- | --- | --- | :---: |
| 1 | Broken `youtube.com/@pixelarcdigital` (`HTTP 404`) in `sameAs` & footer | Removed from `index.html`, `Footer.tsx`, and `SITE_INFO` (`pixelarcData.ts` keeps a `TODO` comment until confirmed). | **FIXED** |
| 2 | `/blog` & `/insights` returned duplicate `200` homepage HTML | Converted to permanent `redirects` (`308`) in `vercel.json` (L4–7). | **FIXED** |
| 3 | `/favicon.ico` was missing (`404` cached `immutable` 1 year) | Added real `public/favicon.ico` (`5,430 B`, 2 frames: `16×16` + `32×32`) and changed `vercel.json` caching to `public, max-age=86400, must-revalidate` (also `/apple-touch-icon.png`). | **FIXED** |
| 4 | Missing `Permissions-Policy` & `CSP` headers | Added `Permissions-Policy: camera=(), microphone=(), geolocation=()` and `Content-Security-Policy-Report-Only` in `vercel.json` (L94–99). | **FIXED** |
| 5 | Hardcoded `.vercel.app` URLs across `index.html`, `sitemap.xml`, `robots.txt`, `llms.txt`, `vite.config.ts` | Default `SITE_URL` unified to `https://pixelarc.co.in` across all files (`0` `.vercel.app` URLs in `dist/`). Only `SeoMeta.tsx` checks `.endsWith('.vercel.app')` to enforce `noindex` on preview hosts (correct!). | **FIXED** |
| 6 | `404.html` & `/admin` served homepage canonical, metadata & JSON-LD (`99.7%` similarity) | `buildNoindexShell()` in `vite.config.ts` now emits clean `dist/404.html` (`4.4%` sim, `22` words) and `dist/admin/index.html` (`4.6%` sim, `21` words) with `noindex, nofollow`, zero canonical, zero hreflang, zero `og:url`, zero JSON-LD. | **FIXED** |
| 7 | `vercel.json` rewrote `/admin` to `/index.html` | Updated rewrites to `/admin/index.html` (`vercel.json` L8–11). | **FIXED** |
| 8 | `robots.txt` disallowed `/admin` (blocks crawlers from reading `noindex`) | Removed `Disallow: /admin` so bots can crawl `/admin` and observe `noindex, nofollow` meta + `X-Robots-Tag`. *(Correct Google SEO practice!)* | **FIXED** |

---

## 5. Master Error, Issue & Improvement Registry (All Remaining Issues)

### Critical Priority (Fix Immediately)

| ID | Category | Issue & Exact Evidence | Impact | Exact Fix & Effort |
| --- | --- | --- | --- | --- |
| **C1** | Schema / Content / GEO | **Wrong Hyderabad PIN (`500081` vs live `500084`) & incomplete office addresses** — `500081` appears in `index.html` (L133, L166), `public/llms.txt` (L5), `src/data/pixelarcData.ts` (L259 TODO), and `src/components/Footer.tsx` (L34). WebSearch confirms live `pixelarc.co.in` lists: **`Jayabheri Silicon Towers, 2nd Floor DHFL VC, Hitech City Rd, Kondapur, Kothaguda, Hyderabad, Telangana 500084`** and **`D10 Montego Bay, Sandown Road, Blouberg, Cape Town`**. | Entity/NAP contradiction harms Local SEO, Google Knowledge Graph, and AI answer accuracy. | Update all 4 files to `500084` + full verified Hyderabad & Cape Town street addresses (confirm suite number with operations before deploying). **Effort: Low** |
| **C2** | Content Quality | **All 6 blog articles are thin stubs (`41–71` words)** in `src/data/pixelarcData.ts`: `website-launch-is-only-the-beginning` (`71w`), `making-your-business-visible-in-ai-answers` (`52w`), `from-enquiry-to-customer` (`49w`), `design-systems-that-survive-handoff` (`45w`), `practical-ai-automation-without-black-box-risk` (`46w`), `replacing-fragile-spreadsheets` (`41w`). | Too thin to rank against 1,200–2,500+ word agency guides or earn AI citations. | Expand each article to **`900–1,500+` words** with practical frameworks, checklists, tables, real examples, and internal links to `/services` & `/work`. **Effort: High** |
| **C3** | Performance / UX | **Cold-load blocking `PreloaderGate`** (`src/App.tsx` L44–51, `src/components/preloader/PreloaderGate.tsx`) hides the entire homepage behind a full-screen logo iris animation on every first visit (`sessionStorage` only skips repeat loads). | Delays visual LCP & first interaction for new users and non-cached crawls. | Make the preloader non-blocking or remove it on `/` (or reserve a lightweight CSS fade `<= 400ms` that never hides `#hero`). **Effort: Low–Medium** |

### High Priority (Fix Within 1–2 Weeks)

| ID | Category | Issue & Exact Evidence | Impact | Exact Fix & Effort |
| --- | --- | --- | --- | --- |
| **H1** | Technical / GEO | **Cloned `.seo-fallback` prerendering (`93.8%–95.5%` duplicate HTML)** across all 14 indexable inner routes (`vite.config.ts` `prerenderRoutesPlugin` L184–277 copies the entire homepage HTML and only replaces `<h1>` + 1 lead `<p>`). | Non-JS crawlers & AI fetchers (`GPTBot`, `ClaudeBot`, `PerplexityBot`) see near-identical homepage text on `/services`, `/work`, `/process`, and every `/blogs/:slug`! | Move to **true route-level SSR/SSG** (e.g., `vite-react-ssg`, Vike, Astro, or Next.js) rendering real per-page content (`<30%` cross-route similarity). **Effort: High** |
| **H2** | Content / On-Page | **No dedicated indexable URLs for core services, industries, or case studies** — 15 specialist practices (`ServicesPage.tsx`), 12 industries (`WorkPage.tsx`), and 4 client engagements (`Crystal Decors`, `SLV Scaffolding`, `River Express Trading`, `Gray Matter Technologies`) live inside JS tabs/cards with zero individual URLs. | Pixel Arc cannot rank for high-intent commercial keywords (`ai agent development hyderabad`, `geo aeo agency india`, `sme erp development`). | Create dedicated SSG pages: `/services/ai-agents`, `/services/geo-aeo`, `/services/software-engineering`, `/services/crm-automation`, `/services/branding`, `/services/enterprise-erp`, plus `/work/:slug` case studies. **Effort: High** |
| **H3** | On-Page / Social | **Blog social & OG metadata bugs** — In static HTML (`dist/blogs/*/index.html`), ALL 6 articles emit **`og:type="website"`**, **`og:image="hero-studio.jpg"`**, and **`twitter:image="hero-studio.jpg"`** instead of `article` + each post's own cover image (`articleImage` is defined in `STATIC_ROUTES` in `vite.config.ts` but only used inside `BlogPosting` JSON-LD!). Also `BlogPage.tsx` (L142–150) never updates `og:type`, `og:image:width/height`, `og:image:alt`, `twitter:image`, or `twitter:image:alt`. | Broken/generic link previews on LinkedIn, X, WhatsApp, and Slack; inconsistent article signals. | Update `vite.config.ts` & `BlogPage.tsx` to swap `og:type` → `article`, `og:image`, `og:image:secure_url`, `og:image:type`, `og:image:alt`, and `twitter:image` (use absolute `.jpg`/`.png` `1200×630` social covers!). **Effort: Low** |
| **H4** | On-Page / Content | **Missing named authors & E-E-A-T proof** — Zero named leadership/author bios on `/about`, `BlogPosting.author` uses `@type: Organization` (`vite.config.ts` L247, `BlogPage.tsx` L166), and zero verified client quotes/metrics on `/work`. | Weak Experience/Expertise/Trust signals under Google's Sept 2025 QRG & Nov 2026 core update. | Add verified founder/lead bios (with LinkedIn `sameAs`), switch `BlogPosting.author` to `@type: Person` where verified, and add approved outcome metrics (`TO CONFIRM` — never invent). **Effort: Medium** |
| **H5** | Schema / Off-Site | **Split Instagram handle** — Repo (`index.html` L147, `src/data/pixelarcData.ts` L64) links `instagram.com/pixelarcdigital/`, whereas live `pixelarc.co.in` links `instagram.com/pixelarc/`. Both returned HTTP `200` in prior probe. | Splits brand entity identity across social graph & `sameAs`. | Verify account ownership in a browser and standardize to the single official handle across the site, `sameAs`, and social bios. **Effort: Low** |
| **H6** | Technical / Deployment | **Post-`951dfbf` live cutover verification pending** — Ensure `pixelarc.co.in` points to this repo (or serves the updated build) **without** `X-Robots-Tag: noindex, nofollow` (preview `*.vercel.app` correctly has it), confirm `308` redirects on `/blog`, `/insights`, `http://`, and `www → apex`, and verify live `/api/contact` env vars (`RESEND_API_KEY` + `CONTACT_TO_EMAIL` or `CONTACT_WEBHOOK_URL`). | Risk of accidentally indexing staging OR failing to deliver enquiries on launch. | Deploy `951dfbf` + fixes, probe live headers with `curl -I`, submit one test contact form, and connect Google Search Console. **Effort: Low** |

### Medium Priority (Fix Within 1 Month)

| ID | Category | Issue & Exact Evidence | Impact | Exact Fix & Effort |
| --- | --- | --- | --- | --- |
| **M1** | On-Page | **4 meta descriptions are below 120 chars** (`page_checks.py` threshold is `120–160`): `/work` (`114` chars), `/process` (`119`), `/blogs/from-enquiry-to-customer` (`118`), `/blogs/practical-ai-automation-without-black-box-risk` (`119`). | Missed SERP snippet space & lower CTR potential. | Expand all 4 to `130–155` chars (ready-to-paste copy in Section 11). **Effort: Low** |
| **M2** | On-Page | **Blog `<title>` & `<h1>` mismatch on hydrated articles** — Static HTML builds titles ending in `\| Pixel Arc` (`vite.config.ts` L117–156), while `BlogPage.tsx` (L130) overwrites to `\| Pixel Arc Journal`. Worse, `BlogPage.tsx` (L303) keeps the page `<h1>` as `"Blogs"` even when reading `/blogs/:slug`! | Confuses visual & semantic hierarchy and creates title flicker between static HTML and hydrated DOM. | Use consistent title template (`\| Pixel Arc`) and render the active article title as the visible `<h1>` on `/blogs/:slug`. **Effort: Low** |
| **M3** | On-Page / A11y | **`.sr-only` `<h1>` headings on `HomePage.tsx` (L235) and `ServicesPage.tsx` (L425)** — Technically satisfies `h1_count: 1`, but weakens visible keyword-rich hierarchy for users and reviewers. | Minor SEO / readability gap (avoid over-reliance on visually hidden headings). | Make `"Services — AI, Engineering, Brand & Growth"` (or concise headline) visibly styled on `/services`. **Effort: Low** |
| **M4** | Images | **`668.7 KB` of unused `.jpg` files in `public/images/`**: `hero-architecture.jpg` (`241.7 KB`), `pod-review.jpg` (`149.4 KB`), `hero-flatlay.jpg` (`125.3 KB`), `brand-showcase.jpg` (`78.2 KB`), `studio-setup.jpg` (`74.1 KB`). Only `hero-studio.jpg` (`158.3 KB`) is referenced (for OG/Twitter). | Repo bloat and wasted deployment size. | Delete the 5 unused `.jpg`s (keep `.webp` assets + dedicated `1200×630` OG `.jpg`). **Effort: Low** |
| **M5** | Performance | **3 competing `fetchPriority="high"` hero images** (`src/pages/HomePage.tsx` L258, L272, L286). | Dilutes browser preload bandwidth scheduling on slow 4G mobile. | Keep `fetchPriority="high"` **only** on the single LCP hero image (`hero-studio.webp`); remove from the other two cards. **Effort: Low** |
| **M6** | Performance / Images | **Zero `srcSet` / `sizes` responsive images** across the entire codebase (`srcSet=0` on all 11 pages); `hero-architecture.webp` is **`157.2 KB`** (`1152×864`). | Mobile visitors download desktop-sized hero images. | Generate `640w` / `768w` / `1152w` variants and add `srcSet` + `sizes` to hero & card images. **Effort: Medium** |
| **M7** | Schema | **Duplicated `FAQPage` & `ProfessionalService` JSON-LD on all 14 inner routes** (`vite.config.ts` copies the homepage `@graph` verbatim). Also `BlogPosting` is missing **`dateModified`**, and client-side `BlogPage.tsx` omits **`datePublished`**. | Redundant/irrelevant schema on `/privacy`, `/terms`, `/blogs/:slug`; incomplete article freshness signals. | Emit `FAQPage` & `ProfessionalService` only on `/` (and relevant `/services` or `/contact`), and include both `datePublished` & `dateModified` on `BlogPosting`. **Effort: Low–Medium** |
| **M8** | GEO / Technical | **`Content-Signal` vs `Allow: /` contradiction in `public/robots.txt`** — Line 25 sets `Content-Signal: search=yes, ai-input=yes, ai-train=no`, while Lines 5–23 explicitly set `Allow: /` for `GPTBot`, `ClaudeBot`, and `Google-Extended` (training crawlers!). | Ambiguous AI crawler policy. | Decide policy honestly: if blocking AI training, disallow `GPTBot`/`Google-Extended` (keeping `OAI-SearchBot`, `PerplexityBot`, `ClaudeBot` search bots as desired); if allowing all, update `ai-train=yes`. **Effort: Low** |
| **M9** | Technical | **Inner-container scroll (`html, body { overflow: hidden }` in `src/index.css` L38–42)** paired with `Lenis` on `<main id="swup">`. | Can interfere with mobile browser UI collapse, native scroll restoration, print pagination, `position: sticky`, and some automated screenshot/crawler tools. | Test native document scrolling with `Lenis` (or `html`/`body` natural overflow) and ensure print styles unhide content. **Effort: Medium** |
| **M10** | On-Page / Internal Linking | **Unlinked footer capabilities** (`src/components/Footer.tsx` L103–108 renders `AI & Agents`, `Software Engineering`, `Brand & Growth Studio`, `Business Transformation` as plain `<li>` text) + **redundant `hreflang`** (`en`, `en-IN`, `en-ZA`, `x-default` all pointing to identical URLs with no localized pages). | Missed internal anchor-text equity and unnecessary hreflang noise. | Link capabilities directly to `/services#<id>` (or future `/services/<slug>` pages). Drop `en-IN` / `en-ZA` hreflang until distinct regional URLs exist (keep `en` or self-canonical only). **Effort: Low** |
| **M11** | Performance | **Unloaded `"KH Teka"` font declared first in `src/index.css` L43** — no `@font-face` or external stylesheet loads it; browser silently falls back to `DM Sans`. | Dead declaration / potential design drift if `KH Teka` was intended. | Either remove `"KH Teka"` from the font stack or self-host its `.woff2` with `font-display: swap` + preload. **Effort: Low** |
| **M12** | Technical / Hygiene | **Unused `public/_headers`** file still in repo (Vercel ignores `_headers`; it only applies to Netlify/Cloudflare Pages) and still carries stale 1-year `immutable` on `/apple-touch-icon.png` without `Permissions-Policy`/`CSP`. | Confusing config drift. | Delete `public/_headers` (if deploying exclusively on Vercel) or sync it with `vercel.json`. **Effort: Low** |

### Low Priority / Info (Backlog)

| ID | Category | Finding & Evidence | Recommendation |
| --- | --- | --- | --- |
| **L1** | Images / PWA | `public/apple-touch-icon.png` is `180×180` but only **`920` bytes** (very minimal graphic), and `public/site.webmanifest` is missing `192×192` and `512×512` icons. | Export rich `180×180`, `192×192`, and `512×512` PNG icons (plus `maskable` icon) and add them to `site.webmanifest`. |
| **L2** | Images / Social | OG cover image `hero-studio.jpg` is `1344×756` (16:9 ratio). | Create a dedicated **`1200×630` (1.91:1)** branded OG cover (`<150 KB`) so LinkedIn/X/WhatsApp never crop awkwardly, plus per-article OG covers. |
| **L3** | Security | `Content-Security-Policy-Report-Only` in `vercel.json` contains `'unsafe-inline'` in `script-src` and is still in report-only mode. | Monitor browser console reports after deploy, then move to enforcing `Content-Security-Policy` (consider externalizing the tiny `data-route` script or using a hash/nonce). |
| **L4** | GEO / Agentic | Optional agent discovery files `/.well-known/ai-catalog.json`, `/llms-full.txt`, and Markdown content negotiation (`Accept: text/markdown`) are absent. | Low-effort bonus once real SSG pages exist (remember: Google Search ignores `llms.txt` — core SEO fundamentals come first). |
| **L5** | CMS / Code Hygiene | `/admin` falls back to `localStorage` (`src/lib/demoStore.ts`) when `/api/*` isn't hosted; `TODO` comments remain in `Footer.tsx` & `pixelarcData.ts`. | Host `server/index.js` + SQLite if live blog publishing is needed; clean up `TODO`s once addresses/social handles are confirmed. |
| **L6** | On-Page | `og:locale` is hardcoded to `en_US` (`index.html` L34) for an India / South Africa studio. | Consider `en_IN` (or keep `en_US` if targeting global buyers — minor). |
| **I1** | Schema (Info) | **`FAQPage` rich results retired by Google on May 7, 2026** (verified via `seo_updates.py`). | Existing valid `FAQPage` markup is **Info (not an error)** — do NOT claim confirmed AI citation benefit or expect Google FAQ SERP rich results, and do NOT add new `FAQPage` solely for Google SERP features. |

---

## 6. Complete `dist/` HTML Audit (All 17 Built Files)

| Built HTML File | Bytes | Title len | Desc len | Words | Sim. to `/` | `robots` | `og:type` | `og:image` | `h1` | Canonical | JSON-LD Nodes (Errs) | Flags |
| --- | ---: | ---: | ---: | ---: | ---: | :---: | :---: | --- | :---: | :---: | --- | --- |
| `index.html` | 19,759 | 55 | 120 | 600 | 100.0% | `index, follow` | `website` | `hero-studio.jpg` | 1 | self | Org, WebSite, ProfSvc, FAQ (0) | `PIN=500081`, `IG=pixelarcdigital` |
| `about/index.html` | 19,898 | 48 | 130 | 572 | **94.6%** | `index, follow` | `website` | `hero-studio.jpg` | 1 | self | + Breadcrumb (0) | `PIN=500081`, `IG=pixelarcdigital` |
| `services/index.html` | 19,924 | 53 | 136 | 570 | **95.5%** | `index, follow` | `website` | `hero-studio.jpg` | 1 | self | + Breadcrumb (0) | `PIN=500081`, `IG=pixelarcdigital` |
| `work/index.html` | 19,848 | 45 | **114** ⚠️ | 571 | **94.3%** | `index, follow` | `website` | `hero-studio.jpg` | 1 | self | + Breadcrumb (0) | `PIN=500081`, `IG=pixelarcdigital` |
| `process/index.html` | 19,869 | 50 | **119** ⚠️ | 572 | **94.4%** | `index, follow` | `website` | `hero-studio.jpg` | 1 | self | + Breadcrumb (0) | `PIN=500081`, `IG=pixelarcdigital` |
| `blogs/index.html` | 19,855 | 51 | 126 | 567 | **95.4%** | `index, follow` | `website` | `hero-studio.jpg` | 1 | self | + Breadcrumb (0) | `PIN=500081`, `IG=pixelarcdigital` |
| `blogs/website-launch-is-only-the-beginning/index.html` | 21,072 | 54 | 127 | 579 | **94.1%** | `index, follow` | `website` ⚠️ | `hero-studio.jpg` ⚠️ | 1 | self | + Breadcrumb, BlogPosting (0) | `PIN=500081`, `IG=pixelarcdigital` |
| `blogs/making-your-business-visible-in-ai-answers/index.html` | 21,099 | 54 | 122 | 574 | **93.8%** | `index, follow` | `website` ⚠️ | `hero-studio.jpg` ⚠️ | 1 | self | + Breadcrumb, BlogPosting (0) | `PIN=500081`, `IG=pixelarcdigital` |
| `blogs/from-enquiry-to-customer/index.html` | 20,901 | 52 | **118** ⚠️ | 575 | **94.3%** | `index, follow` | `website` ⚠️ | `hero-studio.jpg` ⚠️ | 1 | self | + Breadcrumb, BlogPosting (0) | `PIN=500081`, `IG=pixelarcdigital` |
| `blogs/design-systems-that-survive-handoff/index.html` | 21,012 | 55 | 122 | 572 | **94.7%** | `index, follow` | `website` ⚠️ | `hero-studio.jpg` ⚠️ | 1 | self | + Breadcrumb, BlogPosting (0) | `PIN=500081`, `IG=pixelarcdigital` |
| `blogs/practical-ai-automation-without-black-box-risk/index.html` | 21,126 | 56 | **119** ⚠️ | 571 | **94.1%** | `index, follow` | `website` ⚠️ | `hero-studio.jpg` ⚠️ | 1 | self | + Breadcrumb, BlogPosting (0) | `PIN=500081`, `IG=pixelarcdigital` |
| `blogs/replacing-fragile-spreadsheets/index.html` | 20,975 | 49 | 120 | 569 | **94.3%** | `index, follow` | `website` ⚠️ | `hero-studio.jpg` ⚠️ | 1 | self | + Breadcrumb, BlogPosting (0) | `PIN=500081`, `IG=pixelarcdigital` |
| `contact/index.html` | 19,835 | 46 | 120 | 569 | **94.7%** | `index, follow` | `website` | `hero-studio.jpg` | 1 | self | + Breadcrumb (0) | `PIN=500081`, `IG=pixelarcdigital` |
| `privacy/index.html` | 19,841 | 46 | 124 | 563 | **95.2%** | `index, follow` | `website` | `hero-studio.jpg` | 1 | self | + Breadcrumb (0) | `PIN=500081`, `IG=pixelarcdigital` |
| `terms/index.html` | 19,815 | 44 | 123 | 566 | **95.1%** | `index, follow` | `website` | `hero-studio.jpg` | 1 | self | + Breadcrumb (0) | `PIN=500081`, `IG=pixelarcdigital` |
| `404.html` | 4,733 | 46 | 42 | 22 | **4.4%** | `noindex, nofollow` | `website` | `hero-studio.jpg` | 1 | NONE ✅ | `[]` (0) ✅ | `IG=pixelarcdigital` (`twitter:site`) |
| `admin/index.html` | 4,821 | 44 | 65 | 21 | **4.6%** | `noindex, nofollow` | `website` | `hero-studio.jpg` | 1 | NONE ✅ | `[]` (0) ✅ | `IG=pixelarcdigital` (`twitter:site`) |

- **`sitemap.xml` parity:** `15 / 15` URLs match existing `dist/` HTML files (`0` missing, `0` `.vercel.app` URLs).
- **`og:updated_time`:** `2026-12-23T11:51:33.850Z` (auto-stamped at build time).

---

## 7. `claude-seo` Deterministic Tool Results & 2026 Google Updates Context

### `page_checks.py` (47 of 49 checks run per file)

| File | Title Rel. | Desc Rel. | H1 / Skips | Missing Alt / Dims | Generic Anchors | Mixed Content | JSON-LD Invalid | Findings |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `dist/index.html` | `1.0` | `0.77` | `1` / `0` | `0` / `0` | `0` | `0` | `0` | **0** (`47/47` pass) |
| `dist/services/index.html` | `1.0` | `0.87` | `1` / `0` | `0` / `0` | `0` | `0` | `0` | **0** (`47/47` pass) |
| `dist/blogs/website-launch-is-only-the-beginning/index.html` | `1.0` | `0.50` | `1` / `0` | `0` / `0` | `0` | `0` | `0` | **0** (`47/47` pass) |

### `content_quality.py` (`.seo-fallback` HTML)

| File | Overall Quality | Filler Score | AI Pattern Score | Info Density | Repetition | Tokens / Unique |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| `dist/index.html` | **87 / 100** | `0` | `0` | `0.708` | `8` | `579 / 327` |
| `dist/services/index.html` | **87 / 100** | `0` | `0` | `0.710` | `7` | `549 / 326` |
| `dist/blogs/website-launch-is-only-the-beginning/index.html` | **86 / 100** | `0` | `0` | `0.663` | `6` | `558 / 332` |

### Relevant 2026 Google Updates (`seo_updates.py` Primary-Source Ledger)
- **2026-11-24 — December 2026 Core Update (pre-announced):** Targets deeper understanding and ranking for longer, complex questions — directly rewards expanding thin `41–71` word blog stubs and adding real service pages.
- **2026-11-24 — Ranking & Generative AI Controls Docs:** New Search Central documentation on generative AI attribution & factuality — reinforces fixing `500081` → `500084` accuracy.
- **2026-11-10 to 2026-11-24 — November 2026 Core Update:** Completed global all-language rollout.
- **2026-06-03 — GSC Generative AI Performance Reports:** Dedicated AI Overviews / AI Mode impressions report (verify once `pixelarc.co.in` is linked in GSC).
- **2026-05-15 — Google Generative AI Optimization Guide:** Confirms **existing SEO fundamentals** remain primary and **no special AI markup or `llms.txt` is required** for Google Search.
- **2026-05-07 — FAQ Rich Results Retired:** Stopped appearing in Google Search for ALL sites. Keep valid `FAQPage` as `Info` only; don't rely on it for rich snippets.
- **2026-10-23 — URL Structure Guidance:** Confirms hyphens (not underscores) for URL word separation — all Pixel Arc slugs already pass!

---

## 8. Keyword Opportunities, Competitor Snapshot & Content Gap Matrix

*Data source: **WebSearch (zero-paid-tool fallback)**. Monthly search volume, numeric keyword difficulty, and numeric rank positions are **unmeasured (`N/A`)** without GSC or DataForSEO.*

### High-Priority Keyword Opportunities

| Keyword | Cluster | Intent | Est. Diff. (SERP-inferred) | Opportunity | Current Ranking (WebSearch) | Recommended Action & Target URL |
| --- | --- | --- | :---: | :---: | --- | --- |
| `pixel arc digital innovations` | Brand | Navigational | Low | High | Observed in results (`pixelarc.co.in`) | Maintain brand consistency, fix `500081` → `500084` |
| `ai agent development company hyderabad` | AI & Agents | Commercial | Medium–High | High | Not in top 10 (WebSearch) | Create `/services/ai-agents` |
| `custom ai agents studio india` | AI & Agents | Commercial | Medium | High | Not in top 10 (WebSearch) | Create `/services/ai-agents` + case study |
| `rag application development hyderabad` | AI & Agents | Commercial | Low–Medium | High | Not in top 10 (WebSearch) | Dedicated section/page under `/services/ai-agents` |
| `geo aeo agency hyderabad` | Discovery / GEO | Commercial | Low–Medium | High | Not in top 10 (WebSearch) | Create `/services/geo-aeo` |
| `generative engine optimization india` | Discovery / GEO | Commercial | Medium | High | Not in top 10 (WebSearch) | Create `/services/geo-aeo` + expand blog guide |
| `software engineering studio hyderabad` | Engineering | Commercial | High | Medium | Not in top 10 (WebSearch) | Create `/services/software-engineering` |
| `click to whatsapp crm automation india` | Revenue | Commercial | Low–Medium | High | Not in top 10 (WebSearch) | Create `/services/crm-automation` + expand blog |
| `sme erp development hyderabad` | Transform | Commercial | Medium | Medium | Not in top 10 (WebSearch) | Create `/services/enterprise-erp` |
| `ai workflow automation human in the loop` | AI & Agents | Informational | Low–Medium | Medium | Not in top 10 (WebSearch) | Expand `/blogs/practical-ai-automation-without-black-box-risk` to 1,200+ words |
| `replace spreadsheets with custom erp` | Transform | Informational | Low | Medium | Not in top 10 (WebSearch) | Expand `/blogs/replacing-fragile-spreadsheets` to 1,200+ words |
| `design system engineering handoff` | Brand / Craft | Informational | Medium | Low–Medium | Not in top 10 (WebSearch) | Expand `/blogs/design-systems-that-survive-handoff` |
| `digital transformation agency cape town` | Regional (ZA) | Commercial | Medium | Medium | Not in top 10 (WebSearch) | Future regional page `/locations/cape-town` once street address verified |
| `digital transformation studio hitech city hyderabad` | Regional (IN) | Commercial | Low–Medium | Medium | Not in top 10 (WebSearch) | Future regional page `/locations/hyderabad` + GBP |

### Question / PAA Mining Fallback (`inferred_question` — live PAA boxes hidden in WebSearch)

| Question | Intent | Funnel | Answered on Site? | Target Page |
| --- | --- | :---: | :---: | --- |
| How much does custom AI agent development cost in India? | Commercial | BOFU | **No** | `/services/ai-agents` (pricing factors, no invented rates) |
| What is the difference between SEO, AEO, and GEO? | Informational | TOFU | Partial (41–52w stub) | `/blogs/making-your-business-visible-in-ai-answers` |
| How do you migrate off spreadsheets without downtime? | Commercial | MOFU | Partial (41w stub) | `/blogs/replacing-fragile-spreadsheets` |
| How do you prevent AI hallucination / black-box risk in workflows? | Informational | MOFU | Partial (46w stub) | `/blogs/practical-ai-automation-without-black-box-risk` |
| How do you connect WhatsApp leads directly into a CRM? | Commercial | BOFU | Partial (49w stub) | `/services/crm-automation` |

### Competitor Snapshot (Top Hyderabad SERP Overlap)

| Dimension | Pixel Arc (`PixalArc-Web`) | Hyderabad GEO/AEO Competitors *(Apexly, DigitalPopeye, OneDreamLab)* | Hyderabad AI Agent Studios *(Kode Studio, ThreeAtoms, EnabledBrains)* |
| --- | --- | --- | --- |
| Dedicated service URLs | 1 umbrella `/services` page | Dedicated GEO/AEO/SEO landing pages | Dedicated AI agent, MCP, RAG & WhatsApp pages |
| Blog depth | `41–71` words (6 stubs) | Multi-section guides & checklists | Technical architecture walkthroughs |
| Entity / Local SEO | Wrong PIN `500081` in repo | Clear Hyderabad locality positioning | Clear Gachibowli/Kukatpally/Hyderabad signals |
| Technical trust signals | Strong (`47/47` checks, `CSP-RO`, `HSTS`) | Strong schema & `llms.txt` positioning | Evaluation harnesses, cost metrics, guardrails |

---

## 9. Search & Entity Grounding Check (WebSearch Proxy) & Off-Site Consistency

*Method: **Search & Entity Grounding Check (WebSearch Proxy)**. Point-in-time directional snapshot; LLM answers vary by model, session, and location. Recheck date: **2027-01-22**.*

| # | Query Tested | Type | Appeared? | `pixelarc.co.in` Cited? | Key Findings / Discrepancies |
| --- | --- | :---: | :---: | :---: | --- |
| 1 | `site:pixelarc.co.in` | Brand | Yes | Yes | Live site indexed cleanly with ecosystem, services, Hyderabad **`500084`**, Cape Town Blouberg address. |
| 2 | `"Pixel Arc Digital Innovations" Hyderabad address PIN` | Brand / NAP | Yes | Yes | Google returns **`500084`** (`2nd Floor DHFL VC, Hitech City Rd, Kondapur, Kothaguda`) — **contradicts repo's `500081`!** |
| 3 | `"Pixel Arc" AI agents software engineering studio Hyderabad Cape Town` | Brand / Category | Yes | Yes | Strongly grounded across dual hubs and core capabilities. |
| 4 | `"Pixel Arc Digital Innovations" "Cape Town" OR "Forgent Global" OR "GrayMatter"` | Entity | Yes | Yes | All 4 ecosystem companies accurately linked to Pixel Arc. |
| 5 | `"GEO" "AEO" agency Hyderabad India` | Non-branded Commercial | **No** | **No** | Competitors Apexly, DigitalPopeye, OneDreamLab, Tworczy, Digital Catalyst appear. |
| 6 | `"AI agent" software engineering studio Hyderabad India` | Non-branded Commercial | **No** | **No** | Competitors Kode Studio, ThreeAtoms, EnabledBrains, Xigmapro, MegaViz appear. |

### Off-Site Entity Consistency Matrix

| Surface / Platform | Status / Value Observed | Match? | Action Needed |
| --- | --- | :---: | --- |
| Live `pixelarc.co.in` Hyderabad Address | `Jayabheri Silicon Towers, 2nd Floor DHFL VC, Hitech City Rd, Kondapur, Kothaguda, Hyderabad, Telangana 500084` | — | **Source of truth to verify & match** |
| This repo (`index.html`, `Footer.tsx`, `llms.txt`) | `Jayabheri Silicon Towers, Hitech City, Hyderabad 500081` | **Mismatch** ❌ | Update PIN to `500084` & add full street |
| Live `pixelarc.co.in` Cape Town Address | `D10 Montego Bay, Sandown Road, Blouberg, Cape Town` | — | **Source of truth to verify & match** |
| This repo (`index.html`, `Footer.tsx`, `llms.txt`) | `Cape Town, Western Cape, ZA` (no street) | **Incomplete** ⚠️ | Add verified street address |
| Instagram (`sameAs`) | Repo: `pixelarcdigital` · Live site: `pixelarc` | **Split** ⚠️ | Confirm ownership & consolidate |
| LinkedIn (`company/pixel-arc-digital/`) | Listed in `sameAs` (prior live `HTTP 200`) | Unverified ownership | Confirm company page & backlink to `pixelarc.co.in` |
| X (`@pixelarcdigital`) & Facebook (`pixelarcdigital`) | Listed in `sameAs` (prior live `HTTP 200`) | Unverified ownership | Confirm active ownership in browser |
| YouTube (`@pixelarcdigital`) | Removed in `951dfbf` (previously returned `HTTP 404`) | **Resolved** ✅ | Re-add only when official live URL exists |

---

## 10. Images, Assets & Performance Inventory

### `public/images/` Status
- **Active `.webp` assets (6 files, `508.0 KB` total):** `hero-architecture.webp` (**`157.2 KB`** — largest, needs `srcSet`), `hero-studio.webp` (`106.6 KB`), `pod-review.webp` (`97.8 KB`), `hero-flatlay.webp` (`76.2 KB`), `brand-showcase.webp` (`37.1 KB`), `studio-setup.webp` (`33.0 KB`).
- **Active `.jpg` (1 file, `158.3 KB`):** `hero-studio.jpg` (used only for OG/Twitter `1344×756` — replace with `1200×630` branded card).
- **Unused `.jpg`s (5 files, `668.7 KB` wasted):** `hero-architecture.jpg` (`241.7 KB`), `pod-review.jpg` (`149.4 KB`), `hero-flatlay.jpg` (`125.3 KB`), `brand-showcase.jpg` (`78.2 KB`), `studio-setup.jpg` (`74.1 KB`).

### `dist/assets/` Raw Bundle Sizes (`656.0 KB` JS + `69.9 KB` CSS)
- **Critical path chunks:** `react-vendor` (`250.3 KB`), `motion-vendor` (`134.6 KB`), `index` (`85.5 KB`), `index.css` (`66.0 KB`), `rolldown-runtime` (`0.6 KB`). *(Prior live audit confirmed Brotli reduces initial HTML + critical JS/CSS to **`~177.6 KB`** wire transfer.)*
- **Lazy route chunks:** `AdminPage` (`54.8 KB`), `BranchedMenu` (`41.2 KB` + `3.9 KB` CSS), `ServicesPage` (`17.2 KB`), `ContactPage` (`16.0 KB`), `BlogPage` (`15.3 KB`), `WorkPage` (`12.1 KB`), `ProcessPage` (`9.5 KB`), `AboutPage` (`5.7 KB`), `sanitizeHtml` (`4.3 KB`), `PrivacyPage` (`3.5 KB`), `TermsPage` (`3.3 KB`), `NotFoundPage` (`1.9 KB`).

### Icons
- `public/favicon.ico`: `5,430` bytes, valid multi-resolution ICO (`16×16` + `32×32`).
- `public/apple-touch-icon.png`: `180×180`, **`920` bytes** (add `192×192` + `512×512` PNGs to `site.webmanifest`).

---

## 11. Ready-to-Paste Quick Fixes

### A. Verified Address JSON-LD (`index.html` — confirm suite/building details first)
```json
"address": [
  {
    "@type": "PostalAddress",
    "streetAddress": "Jayabheri Silicon Towers, 2nd Floor DHFL VC, Hitech City Rd, Kondapur, Kothaguda",
    "addressLocality": "Hyderabad",
    "addressRegion": "Telangana",
    "postalCode": "500084",
    "addressCountry": "IN"
  },
  {
    "@type": "PostalAddress",
    "streetAddress": "D10 Montego Bay, Sandown Road, Blouberg",
    "addressLocality": "Cape Town",
    "addressRegion": "Western Cape",
    "addressCountry": "ZA"
  }
]
```

### B. Expanded Meta Descriptions for the 4 Short Routes (`vite.config.ts` & `SeoMeta.tsx`)
| Route | Current (len) | Proposed (`130–155` chars) |
| --- | --- | --- |
| `/work` | 114 | `Explore selected Pixel Arc engagements across branding, web platforms, and enterprise systems in 12 industries across India and South Africa.` (140) |
| `/process` | 119 | `Discover how our dedicated 5 to 6 person pods architect, build, migrate, and continuously optimise your digital systems from day one to day 365.` (144) |
| `/blogs/from-enquiry-to-customer` | 118 | `See where B2B enquiries go cold between contact form and conversation, and how connected CRM routing and WhatsApp flows help teams close faster.` (144) |
| `/blogs/practical-ai-automation-without-black-box-risk` | 119 | `Learn how operations teams deploy human-in-the-loop document triage and RAG knowledge lookup with strict data boundaries and measurable savings.` (144) |

### C. Blog `og:type` & `og:image` Patch inside `vite.config.ts` (`prerenderRoutesPlugin`)
```ts
if (isBlogPost && meta.articleImage) {
  const ogImg = `${siteUrl}${meta.articleImage}`
  html = html
    .replace(/<meta property="og:type" content="[^"]*"\s*\/?>/, '<meta property="og:type" content="article" />')
    .replace(/<meta property="og:image" content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${ogImg}" />`)
    .replace(/<meta property="og:image:secure_url" content="[^"]*"\s*\/?>/, `<meta property="og:image:secure_url" content="${ogImg}" />`)
    .replace(/<meta property="og:image:type" content="[^"]*"\s*\/?>/, '<meta property="og:image:type" content="image/webp" />')
    .replace(/<meta name="twitter:image" content="[^"]*"\s*\/?>/, `<meta name="twitter:image" content="${ogImg}" />`)
}
```
*(Best practice: generate `1200×630` `.jpg` or `.png` social covers for max WhatsApp/X/LinkedIn compatibility.)*

### D. Clean `public/robots.txt` Policy (Choose One — Option 1: Allow AI Search & Training)
```txt
User-agent: *
Allow: /
Disallow: /api/

User-agent: GPTBot
Allow: /
Disallow: /api/

User-agent: OAI-SearchBot
Allow: /
Disallow: /api/

User-agent: ClaudeBot
Allow: /
Disallow: /api/

User-agent: PerplexityBot
Allow: /
Disallow: /api/

User-agent: Google-Extended
Allow: /
Disallow: /api/

Content-Signal: search=yes, ai-input=yes, ai-train=yes

Sitemap: https://pixelarc.co.in/sitemap.xml
```
*(Or keep `ai-train=no` and change `GPTBot` + `Google-Extended` to `Disallow: /` if you want to opt out of model training.)*

---

## 12. Prioritized Action Plan

### Quick Wins (Days 1–7)

| Task | Priority | Surface | Effort | Unblocks / Depends On | Verify / Falsify Check | Leading Indicator |
| --- | :---: | --- | :---: | --- | --- | --- |
| Fix `500081` → `500084` + full verified Hyderabad & Cape Town street addresses in `index.html`, `Footer.tsx`, `llms.txt`, `pixelarcData.ts` | Critical | Codebase | Low | Ops confirms exact suite/PIN | `grep 500081 dist/` returns `0` matches | Zero NAP contradictions in WebSearch / Rich Results |
| Confirm official Instagram handle (`pixelarc` vs `pixelarcdigital`) & update `sameAs` + footer | High | Off-Site + Code | Low | Browser login check | Single handle across live site & `index.html` | Consistent brand social links |
| Fix blog `og:type=article`, `og:image`, `twitter:image`, title suffix & visible article `<h1>` | High | Codebase | Low | None | Inspect `dist/blogs/*/index.html` + WhatsApp/LinkedIn debugger | Rich article preview cards |
| Remove cold-load blocking `PreloaderGate` on `/` & drop extra 2 `fetchPriority="high"` tags | Critical | Codebase | Low | None | Cold incognito mobile reload paints `#hero` immediately | Improved PSI Mobile LCP |
| Expand 4 short meta descriptions (`<120` chars) & align `robots.txt` `Content-Signal` | Medium | Codebase | Low | None | `page_checks.py` confirms all 15 descriptions `120–160` chars | Clean metadata across all URLs |
| Delete `668.7 KB` unused `.jpg`s, remove dead `"KH Teka"` & unused `public/_headers`, link footer capabilities | Medium | Codebase | Low | None | `public/images/` holds only active `.webp` + OG cover | Leaner deploy & stronger internal links |
| Deploy `951dfbf` + Quick Wins to production `pixelarc.co.in`, verify `X-Robots-Tag` absent, test `/api/contact` | High | Hosting/DNS | Low | Domain access | `curl -I https://pixelarc.co.in/` returns `200` (no `noindex`) | GSC starts indexing all URLs |

### Strategic Investments (Weeks 2–8)

| Task | Priority | Surface | Effort | Unblocks / Depends On | Verify / Falsify Check | Leading Indicator |
| --- | :---: | --- | :---: | --- | --- | --- |
| Migrate to **true route-level SSR/SSG** (eliminating cloned `.seo-fallback`) | High | Codebase | High | None | Cross-route HTML `difflib` similarity `<30%` | AI crawlers & Googlebot index distinct page copy |
| Expand all **6 blog posts** to `900–1,500+` words + add `dateModified` & verified `Person` authors | Critical | Content + Code | High | Editorial review | Word count ≥ 900; `BlogPosting` passes Rich Results Test | Organic impressions on long-tail queries in GSC |
| Build **6 dedicated service pages** (`/services/ai-agents`, `/services/geo-aeo`, etc.) + `/work/:slug` case studies | High | Content + Code | High | True SSG + approved client metrics | Indexed in GSC; unique titles/canonicals/schema | Non-branded clicks for Hyderabad AI/GEO keywords |
| Create `1200×630` branded OG covers, `srcSet` (`640w`/`768w`/`1152w`), & `192×192`/`512×512` PWA icons | Medium | Assets + Code | Medium | Design export | Mobile loads `<= 768w` hero; valid manifest | Better mobile LCP & social CTR |
| Set up **Google Business Profile** (Hyderabad & Cape Town) + submit `sitemap.xml` in GSC & Bing Webmaster Tools | High | Off-Site | Low–Medium | Verified street addresses | Verified GBP pins & GSC sitemap `Success` | Local Pack impressions & Bing/Copilot citations |

### 30-Day Recheck Protocol (Target Date: **2027-01-22**)
1. Run **Google PageSpeed Insights** (`https://pagespeed.web.dev/`) on `https://pixelarc.co.in/` (Mobile & Desktop — targets: **LCP ≤ 2.5s**, **INP ≤ 200ms**, **CLS ≤ 0.1**).
2. Validate `/`, `/services`, and `/blogs/website-launch-is-only-the-beginning` on **Google Rich Results Test** and **`validator.schema.org`** (`0` errors, `0` warnings).
3. Probe live headers on `https://pixelarc.co.in/`: confirm `200` with **NO** `X-Robots-Tag: noindex`, `308` on `/blog` & `/insights` & `www → apex` & `http → https`, `200` on `/favicon.ico`, `404` on invalid routes.
4. Re-run the 6 **WebSearch Entity Grounding queries** from Section 9 (confirm `500084` everywhere & track appearance on non-branded Hyderabad AI/GEO queries).
5. Run `/seo setup` if you want native `claude-seo` Playwright screenshots, mobile touch-target audits, and Lighthouse Agentic Browsing (`X/N`) scoring.

---

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Built by agricidaniel. Join the AI Marketing Hub community
🆓 Free  → https://www.skool.com/ai-marketing-hub
⚡ Pro   → https://www.skool.com/ai-marketing-hub-pro
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
