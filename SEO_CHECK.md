# SEO_CHECK.md — Full SEO Audit Report (`PixalArc-Web`)

**Audit Framework:** `claude-seo` v3.0.0 methodology (full-site audit rubric, deliverables standard, and Search & Entity Grounding Check via WebSearch proxy)  
**Project Directory:** [PixalArc-Web](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web)  
**Target Preview URL:** `https://website-redesign-pixelarc-jfzs.vercel.app/`  
**Live Production Domain Discovered:** `https://pixelarc.co.in/`  
**Audit Date:** 2026-12-23  
**Detected Business Type:** Agency / Digital Innovation Studio (B2B — AI Agents, Software Engineering, Brand, Growth, GEO/AEO)  
**Overall Weighted SEO Health Score:** **`63 / 100`** *(Improved from `60 / 100` in [SEO_CHECKUp.md](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/SEO_CHECKUp.md) after verified technical & UX fixes; still requires critical domain, content, NAP, and SSR fixes before production cutover)*

---

## 1. Executive Verdict (Answer-First)

1. **Where the site stands today:** `PixalArc-Web` has already fixed several critical launch blockers flagged earlier (preview & `/admin` `X-Robots-Tag: noindex`, real `404.html` / `NotFoundPage`, crawlable `<Link>` blog cards, real `/api/contact` serverless handler, and one-time `128×128` film-grain canvas tile). However, it still scores **`63 / 100`** and is **not ready to replace `pixelarc.co.in` without major fixes**.
2. **Top remaining blockers:**
   - **Domain & NAP mismatch (`Critical`):** All canonicals, `sitemap.xml`, `robots.txt`, `llms.txt`, and JSON-LD still point to `.vercel.app`, while the repo uses Hyderabad PIN **`500081`** and **`instagram.com/pixelarcdigital/`** — contradicting the live indexed site `pixelarc.co.in` (**`500084`**, full street address, Cape Town street address, and **`instagram.com/pixelarc`**).
   - **Fake prerendering & severe thin content (`Critical` / `High`):** All 14 inner built routes ship **94.8%–96.1% identical homepage `.seo-fallback` HTML** (`404.html` is **99.7% identical**), and all 6 blog articles contain only **41–71 words** each despite claiming `4–6 min read`.
   - **Cold-load LCP blocker (`Critical`):** `PreloaderGate` still covers **100% of first visits, fresh tabs, and Lighthouse/CrUX loads** while shipping **`470.4 KB` raw initial JS** (`react-vendor` + `motion-vendor` + `index`) and `66.0 KB` CSS.
3. **Single biggest leverage point:** Replace the hidden `.seo-fallback` CSR shell with **true route-level SSR/SSG**, align canonical URLs/NAP/social handles to `pixelarc.co.in`, remove the blocking cold-load preloader, and turn the 6 stub blogs + 15 practices + 12 industries into dedicated, substantive pages.

### Progress Verified Since Previous Audits ([seo.md](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/seo.md) & [SEO_CHECKUp.md](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/SEO_CHECKUp.md))

| Item | Status Today (Verified on Disk) | Evidence |
| --- | --- | --- |
| Preview domain `X-Robots-Tag: noindex, nofollow` | **Fixed** | [vercel.json](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/vercel.json#L11-L21) matches `.*\.vercel\.app` |
| `/admin` `X-Robots-Tag: noindex, nofollow` & `robots.txt` allow read | **Fixed** | [vercel.json](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/vercel.json#L22-L33); `Disallow: /admin` removed from [robots.txt](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/public/robots.txt) |
| Vercel catch-all rewrite to `/index.html` | **Fixed** | [vercel.json](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/vercel.json#L4-L9) only rewrites `/admin`, `/blog`, `/insights` |
| Real 404 page & static `dist/404.html` | **Partially Fixed** | [NotFoundPage.tsx](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/pages/NotFoundPage.tsx) + [vite.config.ts](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/vite.config.ts#L283-L295) emit `404.html`, **but** it still inherits homepage `canonical`, `og:url`, JSON-LD `@graph`, and `99.7%` identical body text |
| Crawlable `<Link>` blog cards on `/blogs` | **Fixed** | [BlogPage.tsx](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/pages/BlogPage.tsx#L329-L332) uses `<Link to={/blogs/${post.slug}}>` |
| Real contact form backend handler | **Fixed (Needs Env Vars)** | [ContactPage.tsx](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/pages/ContactPage.tsx#L77-L115) posts to [api/contact.js](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/api/contact.js) → [contactHandler.js](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/server/contactHandler.js) (returns honest HTTP `503` until `RESEND_API_KEY` + `CONTACT_TO_EMAIL` or `CONTACT_WEBHOOK_URL` are set) |
| Continuous full-screen film-grain canvas overhead | **Fixed** | [FilmGrainCanvas.tsx](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/components/FilmGrainCanvas.tsx#L10-L28) generates one `128×128` tile once |
| Lenis RAF deferred until post-preloader | **Fixed** | [App.tsx](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/App.tsx#L53-L56) skips Lenis while `showPreloader` is true |
| Production domain URLs, NAP, Instagram handle | **Still Broken** | `.vercel.app`, `500081`, and `instagram.com/pixelarcdigital/` remain across code & `dist/` |
| Fake prerendering (`94.8%–96.1%` duplicate HTML) | **Still Broken** | Only `<h1>` and 1 `<p>` change in `vite.config.ts` |
| Thin blog articles (41–71 words) | **Still Broken** | Unchanged in [pixelarcData.ts](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/data/pixelarcData.ts) |
| Blocking `PreloaderGate` on cold visits | **Still Broken** | [App.tsx](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/App.tsx#L43-L50) still shows full-screen intro on every new session/Lighthouse load |
| Missing HSTS / CSP / Permissions-Policy headers | **Still Broken** | Absent in [vercel.json](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/vercel.json#L84-L91) |

---

## 2. Coverage & Data Limitations

| Source / Tool | Status | Notes |
| --- | --- | --- |
| `claude-seo` managed runtime (`runtime.py doctor`) | **Not initialized** | Returned `ready: false`, `browser_ready: false` (`managed environment is missing`, `runtime_schema changed`, `python changed`). Run `/seo setup` in Claude Code / plugin host to enable bundled `page_checks.py`, `crawl_site.py`, `transport_check.py`, and Playwright desktop/mobile screenshots. |
| Direct codebase + `dist/` HTML/CSS/JS/asset audit | **Measured (local)** | Audited all **16 built HTML files** (`/` + 14 routes + `404.html`), `sitemap.xml` parity, `difflib` HTML similarity (`autojunk=False`), JSON-LD parsing, image usage/sizes, JS/CSS bundles, blog word counts, and source grep across `src/`, `public/`, root configs. |
| WebSearch (Entity & SERP Proxy) | **Measured (online)** | Ran 7 targeted queries covering Hyderabad & Cape Town NAP, ecosystem companies, Instagram handles, preview URL indexing, and Hyderabad AI/GEO competitors. |
| Google Search Console / GA4 / CrUX / PageSpeed Insights | **Not measured** | No Google API credentials configured. Performance score is **code-derived**, not field CWV (`LCP`, `INP`, `CLS`). |
| DataForSEO / Bing Webmaster / Common Crawl Backlinks | **Not measured** | External/paid credentials unavailable. Monthly search volume, keyword difficulty, and numeric SERP positions are strictly `null`. |
| Live HTTP headers / TLS / rendered screenshots | **Not measured** | Verify live headers (`curl -I`) on Vercel and `pixelarc.co.in` post-deploy, and run Playwright visual/WCAG touch-target checks after `/seo setup`. |

---

## 3. Weighted SEO Health Score Breakdown

Uses exact **`claude-seo` v3.0.0** category weights:

| Category | Weight | Score | Weighted Points | Primary Basis |
| --- | ---: | ---: | ---: | --- |
| Technical SEO | 22% | **71 / 100** | 15.62 | **Credit:** preview & `/admin` `X-Robots-Tag: noindex`, catch-all rewrite removed, `404.html` + `NotFoundPage`, `<Link>` blog cards, real `/api/contact`. **Deductions:** `.vercel.app` URLs hardcoded everywhere, `94.8%–96.1%` duplicate HTML (`99.7%` on `404.html`), missing HSTS/CSP/Permissions-Policy, `overflow: hidden` scroll trap, redundant `hreflang`. |
| Content Quality | 23% | **48 / 100** | 11.04 | All 6 blog posts are **41–71 words** (labeled `4–6 min read`), zero named authors/leadership bios, zero clickable case-study detail pages or verified metrics, 15 practices & 12 industries trapped inside JS tabs. |
| On-Page SEO | 20% | **65 / 100** | 13.00 | **Credit:** strong title lengths (44–56 chars), self canonicals on routes, crawlable `<Link>` blog cards. **Deductions:** 4 meta descriptions `<120` chars, blog `og:type`/`og:image`/`twitter:image`/title mismatch, `/blogs/:slug` `<h1>` stuck as `"Blogs"`, `ServicesPage` hides keyword `<h1>` in `.sr-only`, unlinked footer capabilities. |
| Schema / Structured Data | 10% | **68 / 100** | 6.80 | Valid JSON-LD (`0` syntax errors across all 16 HTML files); penalized for **wrong Hyderabad PIN (`500081` vs `500084`)**, missing Cape Town street address, conflicting Instagram `sameAs`, `FAQPage` & `ProfessionalService` duplicated across all 14 inner routes + `404.html`, missing `dateModified` & `Person` author. |
| Performance (CWV)* | 10% | **63 / 100** | 6.30 | **Credit:** WebP photos, lazy below-fold loading, `FilmGrainCanvas` fixed to one-time `128×128` tile, Lenis deferred. **Deductions:** `PreloaderGate` still blocks 100% of cold loads/Lighthouse LCP, **`470.4 KB` raw initial JS** + `66.0 KB` CSS, 3 competing `fetchPriority="high"` hero images, unloaded `"KH Teka"` font. (*Code-based estimate; field CrUX unavailable.*) |
| AI Search Readiness (GEO + Agentic) | 10% | **66 / 100** | 6.60 | `llms.txt` and explicit AI crawler rules present; penalized because non-JS AI bots receive 95% duplicate homepage HTML, `llms.txt` points to `.vercel.app` with wrong PIN `500081`, `Content-Signal: ai-train=no` contradicts `Allow: /` for training bots, absent from Hyderabad category shortlists, no `ai-catalog.json` / Markdown delivery. |
| Images | 5% | **76 / 100** | 3.80 | All rendered photos are `.webp` with `alt` (`0` missing `alt` across 16 built HTML files) and explicit `width`/`height`; penalized for **`668.7 KB`** unused `.jpg` duplicates in `public/images/`, missing `srcset`/`sizes`, `157.2 KB` `hero-architecture.webp`, `1344×756` OG ratio (vs `1200×630`), and `0.9 KB` `apple-touch-icon.png`. |
| **Total Weighted Score** | **100%** | — | **63.16 → `63 / 100`** | **Improved (+3 vs previous 60); cutover-blocked until C1–C4 & H1–H6 are resolved.** |

---

## 4. Complete List of Errors, Issues & How to Fix Them

### Critical Priority (Fix Immediately — Blocks Indexing, Trust, or LCP)

| # | Category | Issue & Exact Evidence | Impact | Exact Fix | Effort | Surface | Verify Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C1 | Technical | **Production domain URLs still hardcoded to `.vercel.app`.** `website-redesign-pixelarc-jfzs.vercel.app` appears in [index.html](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/index.html) (`19×`), [llms.txt](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/public/llms.txt) (`16×`), [sitemap.xml](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/public/sitemap.xml) (`15×`), [robots.txt](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/public/robots.txt) (`1×`), [vite.config.ts](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/vite.config.ts#L7) (`1×`), and [SeoMeta.tsx](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/components/SeoMeta.tsx#L4) (`1×`). | If shipped to `pixelarc.co.in` as-is, canonicals, sitemaps, and JSON-LD `@id`s would point to the `noindex` Vercel preview domain — de-indexing production! | Centralize `SITE_URL` via env var (`VITE_SITE_URL=https://pixelarc.co.in`) for production builds while keeping `X-Robots-Tag: noindex, nofollow` active on `*.vercel.app` preview hosts. | Low | Codebase/CMS & Hosting/DNS | Production `dist/` has **0** occurrences of `.vercel.app`; `pixelarc.co.in` canonical & sitemap match live host. |
| C2 | Schema / Entity | **NAP & address contradiction vs live `pixelarc.co.in`.** Repo lists `Jayabheri Silicon Towers, Hitech City, Hyderabad 500081` (`500081` appears in [index.html](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/index.html) `×2`, [Footer.tsx](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/components/Footer.tsx#L33) `×1`, [llms.txt](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/public/llms.txt#L5) `×1`; `500084` appears `0×`) and omits Cape Town street address. Live indexed `pixelarc.co.in` shows **`Jayabheri Silicon Towers, 2nd Floor DHFL VC, Hitech City Rd, Kondapur, Kothaguda, Hyderabad, Telangana 500084`** and **`D10 Montego Bay, Sandown Road, Blouberg, Cape Town, South Africa`**. | Breaks Local SEO / GBP consistency and reduces AI entity confidence. | Confirm official registered addresses (`TO CONFIRM`), then update `index.html`, `Footer.tsx`, `ContactPage.tsx`, `llms.txt`, and JSON-LD `PostalAddress` identically everywhere. | Low | Codebase/CMS & Off-Site Accounts | Repo grep for `500081` returns `0` matches; Rich Results Test matches GBP character-for-character. |
| C3 | Content | **Severe thin content on all 6 built-in blog articles.** Body copy in [pixelarcData.ts](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/data/pixelarcData.ts#L315-L412) is only **41–71 words** per post while displaying `4–6 min read`. | Fails Google Helpful Content depth expectations; weak AI citation probability; damages buyer trust. | Expand every article to **900–1,500+ words** with clear H2/H3 structure, practical architecture/implementation steps, internal links, verified examples, and accurate read times (or temporarily `noindex` stubs until expanded). | High | Codebase/CMS | Each live `/blogs/:slug` renders 900+ words of unique visible body copy. |
| C4 | Performance | **`PreloaderGate` still blocks 100% of cold visits, fresh tabs, and Lighthouse/CrUX LCP.** [App.tsx](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/App.tsx#L43-L50) only skips it if `sessionStorage.getItem('pixelarc_intro_seen') === '1'`. | Delays Largest Contentful Paint (LCP) for every new visitor and search-engine performance evaluation; hurts mobile bounce rate. | Remove the blocking full-screen JS preloader on `/` (or convert to a non-blocking, sub-400ms CSS overlay that never hides the `<h1>` or LCP image from first paint). | Low–Medium | Codebase/CMS | Mobile PageSpeed Insights LCP element is `hero-studio.webp` / `<h1>` with **LCP ≤ 2.5s**. |

### High Priority (Fix Within 1 Week — Major Ranking, Conversion & Trust Impact)

| # | Category | Issue & Exact Evidence | Impact | Exact Fix | Effort | Surface | Verify Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| H1 | Technical / GEO | **Fake prerendering — `94.8%–96.1%` duplicate body HTML across all 14 inner routes (`99.7%` on `404.html`).** [vite.config.ts](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/vite.config.ts#L204-L209) only replaces `<h1>` and 1 `<p>`, leaving the entire homepage `.seo-fallback` inside every HTML file (`558–593` words). | Non-JS crawlers and AI answer bots (`GPTBot`, `ClaudeBot`, `PerplexityBot`) index duplicated homepage copy instead of real `/services`, `/about`, `/work`, or blog article text. | Migrate to true SSG/SSR (`vite-react-ssg`, Vike, Astro, or Next.js) OR inject each route's full real semantic body HTML into `dist/<route>/index.html` and retire the hidden `.seo-fallback` div. | High | Codebase/CMS | `curl -s /services` and `curl -s /blogs/:slug` have `<30%` body similarity to `/` and contain full visible copy. |
| H2 | Content | **No dedicated service, capability, industry, or case-study URLs.** All 6 capabilities + 15 practices (Units A–E) live inside JS state (`BranchedMenu`) on [ServicesPage.tsx](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/pages/ServicesPage.tsx); 12 industries live in tabs on [WorkPage.tsx](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/pages/WorkPage.tsx); 4 `WORK_CARDS` are non-clickable (`pointer-events-none`). | Prevents ranking for specific commercial keywords (`AI automation agency Hyderabad`, `GEO agency India`, `WhatsApp CRM automation`, `SME ERP India`). | Ship dedicated static URLs for priority services (`/services/ai-agents`, `/services/geo-aeo`, `/services/software-engineering`, `/services/crm-automation`, `/services/branding`, `/services/enterprise-erp`), top industries, and `/work/:slug` case studies. | High | Codebase/CMS | Each commercial keyword cluster maps to its own indexable URL with unique H1 & body copy. |
| H3 | Content / E-E-A-T | **Zero named authors/leadership & zero verifiable outcomes.** `/about` names no founders/leads; `/blogs/:slug` prints `"By Pixel Arc team"`; `/work` has 4 brief non-clickable cards with no metrics or proof. | Weak E-E-A-T signals (Experience, Expertise, Authoritativeness, Trustworthiness) for B2B buyers and Google quality evaluation. | Add verified founder/author bios (name, role, photo, LinkedIn) on `/about` and articles (`author: Person` JSON-LD); add client-approved case studies (`TO CONFIRM` — never invent metrics). | Medium | Codebase/CMS | Real `Person` author markup and `/work/:slug` pages live with signed-off outcomes. |
| H4 | Schema / Entity | **Conflicting Instagram handle & unlinked sister companies.** Repo links `instagram.com/pixelarcdigital/` ([pixelarcData.ts](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/data/pixelarcData.ts#L67), [index.html](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/index.html#L148)) while live `pixelarc.co.in` links **`instagram.com/pixelarc`**. YouTube/X/Facebook handles (`@pixelarcdigital`) are unverified live. Sister domains (`graymattertechnologies.co.in`, `pyramidinnovations.co.in`) are not linked. | Splits brand entity graph and risks broken/404 `sameAs` URLs. | Verify every social profile URL returns `HTTP 200`, standardize to one handle everywhere, remove dead profiles from `sameAs`, and link verified ecosystem domains (`subOrganization` / `memberOf`). | Low | Off-Site Accounts & Codebase | Every `sameAs` URL returns `200` and links back to `pixelarc.co.in`. |
| H5 | On-Page | **Blog social/meta mismatch across prerendered HTML vs CSR.** Prerendered `/blogs/:slug` ships `og:type="website"`, `hero-studio.jpg`, and omits `article:published_time`. Client-side [BlogPage.tsx](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/pages/BlogPage.tsx#L127-L150) updates `og:image` to `.webp` without updating `og:image:type="image/jpeg"`, `twitter:image`, `og:type`, or `hreflang`, and changes title suffix (`| Pixel Arc Journal` vs `| Pixel Arc`). | Broken LinkedIn/X/WhatsApp previews and conflicting `<title>` signals between raw HTML and rendered DOM. | Unify route metadata source of truth: set `og:type="article"`, `article:published_time`, `article:modified_time`, matching `og:image` + `og:image:type` + `twitter:image` (`1200×630` JPG/PNG), and identical `<title>`. | Low | Codebase/CMS | Raw HTML and hydrated DOM match identically for `title`, `og:type`, `og:image`, and `twitter:image`. |
| H6 | Schema / Technical | **Homepage `FAQPage` & `ProfessionalService` duplicated on all 14 inner routes + `404.html`**, and `404.html` leaks `canonical` `/` and `og:url` `/`. | Pollutes legal/article/404 pages with irrelevant homepage structured data; sends contradictory canonical signal on `404.html`. | Emit `Organization` + `WebSite` site-wide via `@id`; scope `ProfessionalService` to `/` & `/contact`, `AboutPage` to `/about`, `CollectionPage` to `/blogs`, `BlogPosting` to `/blogs/:slug`. Strip `canonical`, `hreflang`, `og:url`, and JSON-LD from `404.html`. | Low | Codebase/CMS | `privacy/index.html`, `blogs/*/index.html`, and `404.html` have **0** `FAQPage` blocks; `404.html` has **0** `canonical`. |
| H7 | Technical | **Missing security headers in [vercel.json](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/vercel.json#L84-L91).** Present: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`. **Missing:** `Strict-Transport-Security` (HSTS), `Content-Security-Policy` (CSP), and `Permissions-Policy`. | Incomplete transport/security posture. | Add `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`, scoped `Content-Security-Policy` (allowing `'self'` + Google Fonts + optional Turnstile), and `Permissions-Policy: camera=(), microphone=(), geolocation=()` to `vercel.json`. | Low | Hosting/DNS | `securityheaders.com` grades `A` or `A+`. |
| H8 | Performance | **Heavy initial JS & CSS payload on `/`.** `react-vendor-D1mas8R1.js` (`249.7 KB`) + `motion-vendor-4p-L25_5.js` (`134.6 KB`) + `index-BWIHehTJ.js` (`86.1 KB`) = **`470.4 KB` raw initial JS** + `index-CcBNvfmI.css` (`66.0 KB`). | Higher parse/execution cost and worse **INP / TBT** on mid-range mobile devices in India and South Africa. | Lazy-load GSAP/ScrollTrigger & Lenis below the fold or on idle; audit unused CSS and `@hugeicons` imports; measure gzipped/brotli transfer sizes and mobile INP in PageSpeed Insights. | Medium | Codebase/CMS | Mobile PSI: `INP ≤ 200ms`, `TBT < 200ms`, initial JS `< 200 KB` compressed. |

### Medium Priority (Fix Within 1 Month)

| # | Category | Issue & Exact Evidence | Impact | Exact Fix | Effort | Surface |
| --- | --- | --- | --- | --- | --- | --- |
| M1 | On-Page | **4 meta descriptions `< 120` chars:** `/work` (`114`), `/blogs/from-enquiry-to-customer` (`118`), `/process` (`119`), `/blogs/practical-ai-automation-without-black-box-risk` (`119`). | Leaves SERP snippet space and CTR messaging on the table. | Expand each to **130–155 chars** (exact ready-to-paste rows in Section 11). | Low | Codebase/CMS |
| M2 | On-Page | **Heading hierarchy & `.sr-only` text:** `/blogs/:slug` keeps `<h1>Blogs</h1>` ([BlogPage.tsx](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/pages/BlogPage.tsx#L302)) while the article title is `<h2>` in a modal drawer; [ServicesPage.tsx](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/pages/ServicesPage.tsx#L424-L426) hides keyword `<h1>` text in `.sr-only` while displaying `"how may we help?"` as `aria-hidden="true"`. | Weakens semantic outline and visible topical relevance. | Render `/blogs/:slug` as a dedicated page where the article title is the visible `<h1>`; make `ServicesPage` `<h1>` visibly descriptive. | Medium | Codebase/CMS |
| M3 | On-Page | **Weak internal cross-linking:** [Footer.tsx](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/components/Footer.tsx#L105-L110) capabilities (`AI & Agents`, `Software Engineering`, etc.) are unlinked plain `<li>` items; sparse contextual links inside page bodies. | Wastes PageRank flow and topical clustering signals. | Link footer capability items to `/services` (and future `/services/:slug` pages); add contextual cross-links between services, work, process, and blog articles. | Low | Codebase/CMS |
| M4 | Technical | **Redundant `hreflang` tags:** `en`, `en-IN`, `en-ZA`, and `x-default` all point to the **exact same URL** on every route. | No international targeting value without distinct regional URLs. | Remove `en-IN` and `en-ZA` until dedicated `/in/` and `/za/` pages exist (keep `<html lang="en">` and self-canonical). | Low | Codebase/CMS |
| M5 | Technical | **`html, body { overflow: hidden }` scroll trap** ([index.css](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/index.css#L37-L42)); scrolling lives inside `#swup`. | Breaks native `window.scrollY`, anchor fragment links (`/privacy#rights`), print preview, and mobile URL-bar collapse. | Restore native document scrolling on `html, body` and point GSAP `ScrollTrigger` + `Lenis` at `window`. | Medium | Codebase/CMS |
| M6 | Images | **`668.7 KB` unused `.jpg` duplicates in `public/images/`:** `hero-architecture.jpg` (`241.7 KB`), `pod-review.jpg` (`149.4 KB`), `hero-flatlay.jpg` (`125.3 KB`), `brand-showcase.jpg` (`78.2 KB`), `studio-setup.jpg` (`74.1 KB`). | Unnecessary repo & deploy bloat. | Move source `.jpg` masters out of `public/images/` and delete unused copies (only keep `hero-studio.jpg` or replace with dedicated `og-cover.jpg`). | Low | Codebase/CMS |
| M7 | Images | **Missing responsive `srcset` / `sizes`:** `hero-architecture.webp` (`157.2 KB`), `hero-studio.webp` (`106.6 KB`), `pod-review.webp` (`97.8 KB`). | Mobile devices download full desktop dimensions. | Generate `480w`, `768w`, `1152w`/`1344w` WebP (and optional AVIF) variants with `srcset` & `sizes`. | Medium | Codebase/CMS |
| M8 | Performance | **Competing `fetchPriority="high"` on all 3 hero images** ([HomePage.tsx](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/pages/HomePage.tsx#L256-L290)). | Dilutes browser bandwidth priority away from the primary LCP image (`hero-studio.webp`). | Keep `fetchPriority="high"` **only** on `HERO_MEDIA[0]` (`hero-studio.webp`). | Low | Codebase/CMS |
| M9 | Schema | **`BlogPosting` missing `dateModified` & `Person` author.** Client-side [BlogPage.tsx](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/pages/BlogPage.tsx#L160-L185) also omits `datePublished`. | Incomplete article freshness & authorship signals. | Emit ISO-8601 `datePublished` + `dateModified` in both static and client JSON-LD, plus `Person` author once bios are confirmed. | Low | Codebase/CMS |
| M10 | Technical | **Incomplete [site.webmanifest](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/public/site.webmanifest).** Declares only one `180×180` icon (`apple-touch-icon.png`, `0.9 KB`). | Fails PWA installability & rich icon criteria. | Add proper `192×192` and `512×512` PNG icons (plus `maskable` purpose). | Low | Codebase/CMS |
| M11 | AI / Agentic | **`Content-Signal: ai-train=no` contradicts `Allow: /` for `GPTBot`, `ClaudeBot`, `Google-Extended`** in [robots.txt](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/public/robots.txt#L5-L25). Also [llms.txt](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/public/llms.txt) still references `.vercel.app` & wrong PIN `500081`, and `/.well-known/ai-catalog.json` / Markdown route equivalents are absent. | Mixed AI crawler policy signal; outdated discovery metadata. | Decide explicit policy (if disallowing training while allowing citation/search, keep `OAI-SearchBot`/`PerplexityBot` allowed and review training bots). Update `llms.txt` to `pixelarc.co.in` with verified NAP. | Low–Medium | Codebase/CMS |
| M12 | SXO / Ops | **Production contact delivery env vars not yet verified.** [contactHandler.js](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/server/contactHandler.js#L317-L327) correctly returns HTTP `503` if neither Resend (`RESEND_API_KEY` + `CONTACT_TO_EMAIL`) nor `CONTACT_WEBHOOK_URL` is set. | Live enquiries fail with an error banner until configured on Vercel. | Set `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` (or `CONTACT_WEBHOOK_URL`) + optional `TURNSTILE_SECRET_KEY` in Vercel Production env vars and run a live test submission. | Low | Hosting/DNS |

### Low Priority & Info (Backlog / Hygiene)

| # | Category | Issue & Evidence | Exact Fix |
| --- | --- | --- | --- |
| L1 | Technical | **Long URL (`102` chars):** `/blogs/practical-ai-automation-without-black-box-risk` on `.vercel.app` (~`75` chars on `pixelarc.co.in`). | Keep future blog slugs concise (3–5 words); add 301 redirect if changing any indexed URL. |
| L2 | Images | **`og:image` aspect ratio:** `hero-studio.jpg` is `1344×756` (16:9) vs ideal `1200×630` (1.91:1). | Export a dedicated `1200×630` `og-cover.jpg` (+ per-article OG images). |
| L3 | Performance | **Unloaded `"KH Teka"` font** ([index.css](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/index.css#L45)). No `@font-face` or external request; always falls back to `"DM Sans"`. | Remove `"KH Teka"` or self-host WOFF2 with `font-display: swap`. |
| L4 | Technical | **Unused [public/_headers](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/public/_headers)** (Netlify/Cloudflare format, ignored by Vercel). | Delete to avoid config drift with `vercel.json`. |
| L5 | Technical | **`/admin` client-side `demoStore.ts` fallback:** Without a deployed backend API + DB, admin-created blog posts persist only in one browser's `localStorage`. | Deploy `server/index.js` + database with sitemap regeneration, or switch blog publishing to MDX / headless CMS (Sanity, Contentful). |
| L6 | Technical | **Static `dist/404.html` ships `99.7%` duplicate homepage HTML, `canonical` `/`, and full JSON-LD `@graph`.** | Emit a minimal clean `404.html` with `noindex, nofollow` and no canonical/JSON-LD. |
| I1 | Schema | **`FAQPage` rich results retired (May 7, 2026):** Per `claude-seo` v3.0.0 (`skills/seo/SKILL.md`), Google retired FAQ rich results for all sites on May 7, 2026. Existing valid `FAQPage` markup is `Info` (not an error) — no removal required, no SERP rich result expected, and no confirmed AI/LLM citation benefit is claimed here. | Keep visible FAQ content on `/` for users; do not invest in new `FAQPage` schema expecting Google rich results. |

---

## 5. Route-by-Route Built HTML Audit (All 16 Files in `dist/`)

Measured directly from [dist/](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/dist) using `difflib.SequenceMatcher(..., autojunk=False)` against `dist/index.html`:

| Route | URL Len | Title (chars) | Desc (chars) | Words | Sim. to `/` | Robots | `og:type` | `og:img` | `h1` | No-Alt Imgs | JSON-LD Errs | JSON-LD `@type` |
| --- | ---: | ---: | ---: | ---: | ---: | :---: | :---: | --- | ---: | ---: | ---: | --- |
| `/` | 50 | 51 | 120 | 593 | 100.0% | `index, follow` | `website` | `hero-studio.jpg` | 1 | 0 | 0 | `Org`, `WebSite`, `ProfService`, `FAQPage` |
| `/about` | 55 | 48 | 130 | 565 | **95.2%** | `index, follow` | `website` | `hero-studio.jpg` | 1 | 0 | 0 | + `BreadcrumbList` |
| `/services` | 58 | 49 | 136 | 564 | **96.0%** | `index, follow` | `website` | `hero-studio.jpg` | 1 | 0 | 0 | + `BreadcrumbList` |
| `/work` | 54 | 45 | **114** ⚠️ | 566 | **94.8%** | `index, follow` | `website` | `hero-studio.jpg` | 1 | 0 | 0 | + `BreadcrumbList` |
| `/process` | 57 | 50 | **119** ⚠️ | 563 | **95.2%** | `index, follow` | `website` | `hero-studio.jpg` | 1 | 0 | 0 | + `BreadcrumbList` |
| `/blogs` | 55 | 47 | 126 | 561 | **96.1%** | `index, follow` | `website` | `hero-studio.jpg` | 1 | 0 | 0 | + `BreadcrumbList` |
| `/blogs/website-launch-is-only-the-beginning` | 92 | 54 | 127 | 570 | **95.1%** | `index, follow` | `website` ⚠️ | `hero-studio.jpg` ⚠️ | 1 | 0 | 0 | + `BreadcrumbList`, `BlogPosting` |
| `/blogs/making-your-business-visible-in-ai-answers` | 98 | 54 | 122 | 566 | **94.8%** | `index, follow` | `website` ⚠️ | `hero-studio.jpg` ⚠️ | 1 | 0 | 0 | + `BreadcrumbList`, `BlogPosting` |
| `/blogs/from-enquiry-to-customer` | 80 | 52 | **118** ⚠️ | 567 | **95.3%** | `index, follow` | `website` ⚠️ | `hero-studio.jpg` ⚠️ | 1 | 0 | 0 | + `BreadcrumbList`, `BlogPosting` |
| `/blogs/design-systems-that-survive-handoff` | 91 | 55 | 122 | 565 | **95.7%** | `index, follow` | `website` ⚠️ | `hero-studio.jpg` ⚠️ | 1 | 0 | 0 | + `BreadcrumbList`, `BlogPosting` |
| `/blogs/practical-ai-automation-without-black-box-risk` | **102** ⚠️ | 56 | **119** ⚠️ | 564 | **95.1%** | `index, follow` | `website` ⚠️ | `hero-studio.jpg` ⚠️ | 1 | 0 | 0 | + `BreadcrumbList`, `BlogPosting` |
| `/blogs/replacing-fragile-spreadsheets` | 86 | 49 | 120 | 564 | **95.3%** | `index, follow` | `website` ⚠️ | `hero-studio.jpg` ⚠️ | 1 | 0 | 0 | + `BreadcrumbList`, `BlogPosting` |
| `/contact` | 57 | 46 | 120 | 563 | **95.4%** | `index, follow` | `website` | `hero-studio.jpg` | 1 | 0 | 0 | + `BreadcrumbList` |
| `/privacy` | 57 | 46 | 124 | 558 | **95.7%** | `index, follow` | `website` | `hero-studio.jpg` | 1 | 0 | 0 | + `BreadcrumbList` |
| `/terms` | 55 | 44 | 123 | 560 | **95.6%** | `index, follow` | `website` | `hero-studio.jpg` | 1 | 0 | 0 | + `BreadcrumbList` |
| `/404.html` | 50 ⚠️ | 46 | 42 | 592 | **99.7%** | `noindex, nofollow` | `website` | `hero-studio.jpg` | 1 | 0 | 0 | `Org`, `WebSite`, `ProfService`, `FAQPage` ⚠️ |

- **Sitemap Parity:** `15 / 15` URLs in [sitemap.xml](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/public/sitemap.xml) exist in `dist/`.
- **Image Alt Breakdown:** Content images missing `alt`: **`0`**. Interactive control images missing `alt`: **`0`**. Unmarked decorative images missing `alt=""`: **`0`** in built static HTML (verify hydrated UI & icons with Playwright after `/seo setup`).

---

## 6. Blog Thin-Content Audit ([pixelarcData.ts](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/src/data/pixelarcData.ts))

| Slug | Claimed Read Time | Actual Body Words | Target Min Words | Status |
| --- | :---: | ---: | ---: | --- |
| `/blogs/website-launch-is-only-the-beginning` | 5 min read | **71 words** | 900+ | Critical — Thin |
| `/blogs/making-your-business-visible-in-ai-answers` | 4 min read | **52 words** | 1,000+ | Critical — Thin |
| `/blogs/from-enquiry-to-customer` | 5 min read | **49 words** | 900+ | Critical — Thin |
| `/blogs/design-systems-that-survive-handoff` | 4 min read | **45 words** | 900+ | Critical — Thin |
| `/blogs/practical-ai-automation-without-black-box-risk` | 6 min read | **46 words** | 1,200+ | Critical — Thin |
| `/blogs/replacing-fragile-spreadsheets` | 5 min read | **41 words** | 900+ | Critical — Thin |

---

## 7. Images & Bundle Performance Audit

### Images (`public/images/` + `public/`)

| File | Size (KB) | Referenced? | Action |
| --- | ---: | :---: | --- |
| `hero-architecture.jpg` | **241.7 KB** | **No** | Delete unused duplicate |
| `hero-studio.jpg` | 158.3 KB | Yes (`og:image` / schema) | Replace with `1200×630` `og-cover.jpg` |
| `hero-architecture.webp` | **157.2 KB** | Yes | Add `480w`/`768w` `srcset` |
| `pod-review.jpg` | **149.4 KB** | **No** | Delete unused duplicate |
| `hero-flatlay.jpg` | **125.3 KB** | **No** | Delete unused duplicate |
| `hero-studio.webp` | 106.6 KB | Yes (LCP) | Keep `fetchPriority="high"` only here; add `srcset` |
| `pod-review.webp` | 97.8 KB | Yes | Add `srcset` |
| `brand-showcase.jpg` | **78.2 KB** | **No** | Delete unused duplicate |
| `hero-flatlay.webp` | 76.2 KB | Yes | Remove `fetchPriority="high"`; add `srcset` |
| `studio-setup.jpg` | **74.1 KB** | **No** | Delete unused duplicate |
| `brand-showcase.webp` | 37.1 KB | Yes | Good |
| `studio-setup.webp` | 33.0 KB | Yes | Good |
| `apple-touch-icon.png` | 0.9 KB | Yes | Add `192×192` & `512×512` PWA icons |

- **Total wasted unused `.jpg` files in `public/images/`:** **`668.7 KB`**

### JS & CSS Bundles (`dist/assets/`)

- **Initial critical payload on `/`:** `react-vendor-D1mas8R1.js` (`249.7 KB`) + `motion-vendor-4p-L25_5.js` (`134.6 KB`) + `index-BWIHehTJ.js` (`86.1 KB`) = **`470.4 KB` raw JS** + `index-CcBNvfmI.css` (`66.0 KB`).
- **Lazy chunks:** `AdminPage` (`54.8 KB`), `BranchedMenu` (`41.2 KB` + `3.9 KB` CSS), `ServicesPage` (`17.1 KB`), `ContactPage` (`16.0 KB`), `BlogPage` (`15.4 KB`), `WorkPage` (`12.1 KB`), `ProcessPage` (`9.5 KB`), `AboutPage` (`5.7 KB`), `sanitizeHtml` (`4.3 KB`), `PrivacyPage` (`3.5 KB`), `TermsPage` (`3.3 KB`), `NotFoundPage` (`1.9 KB`), `rolldown-runtime` (`0.6 KB`).
- **Total `dist/assets/`:** **`725.9 KB` raw**.

---

## 8. AI Search Readiness (GEO + Agentic), Grounding & Entity Matrix

### AI Crawler Policy (`public/robots.txt`)

| Bot / Directive | Current Rule | Issue |
| --- | --- | --- |
| `GPTBot` | `Allow: /` (`Disallow: /api/`) | Gets 95% duplicate homepage HTML; conflicts with `ai-train=no` |
| `OAI-SearchBot` | `Allow: /` (`Disallow: /api/`) | Gets 95% duplicate homepage HTML |
| `ClaudeBot` | `Allow: /` (`Disallow: /api/`) | Gets 95% duplicate homepage HTML; conflicts with `ai-train=no` |
| `PerplexityBot` | `Allow: /` (`Disallow: /api/`) | Gets 95% duplicate homepage HTML |
| `Google-Extended` | `Allow: /` (`Disallow: /api/`) | Gets 95% duplicate homepage HTML; conflicts with `ai-train=no` |
| `Content-Signal` | `search=yes, ai-input=yes, ai-train=no` | Contradicts explicit `Allow: /` for training bots |
| `/llms.txt` | Present (`2.9 KB`, 35 lines) | Uses `.vercel.app`, PIN `500081`, missing Cape Town street address *(optional; ignored by Google Search)* |
| `/.well-known/ai-catalog.json` | Missing | Optional agent discovery file not present |
| Markdown delivery (`text/markdown`) | Missing | Lower priority than true SSR HTML |

### Search & Entity Grounding Check (WebSearch Proxy)

*Point-in-time directional snapshot (2026-12-23); AI answers vary by model, session, and location. Recheck target date: **2027-01-22**.*

| Query Tested | Query Type | Appeared? | Domain Cited? | Sources Cited / Notes | Factual Discrepancy / Risk |
| --- | --- | :---: | :---: | --- | --- |
| `"Pixel Arc Digital Innovations" Hyderabad` | Brand / Local | Yes | Yes (`pixelarc.co.in`) | `pixelarc.co.in`, `quora.com` | Shows **`2nd Floor DHFL VC, Hitech City Rd, Kondapur, Kothaguda, Hyderabad, Telangana 500084`** — repo says **`500081`**! |
| `"Pixel Arc Digital Innovations" Cape Town` | Brand / Local | Yes | Yes (`pixelarc.co.in`) | `pixelarc.co.in`, `quora.com` | Shows **`D10 Montego Bay, Sandown Road, Blouberg, Cape Town, South Africa`** — omitted in repo! |
| `site:instagram.com "pixelarc" OR "pixelarcdigital" Hyderabad` | Social Entity | Yes | Yes (`pixelarc.co.in`) | `pixelarc.co.in` | Live site points to **`instagram.com/pixelarc`** — repo points to **`instagram.com/pixelarcdigital/`**! |
| `"Pixel Arc" "GrayMatter Technologies" OR "Forgent Global" OR "Pyramid Innovations"` | Ecosystem | Yes | Yes | `pixelarc.co.in`, `graymattertechnologies.co.in`, `pyramidinnovations.co.in` | Sister domains exist and are indexed — **not linked in redesign repo**. |
| `"website-redesign-pixelarc-jfzs.vercel.app"` | Preview URL | No direct index | No | Generic `pixelarc.co.in` ref only | Good: preview URL is not publicly dominating search (keep `X-Robots-Tag: noindex`). |
| `AI automation agency Hyderabad GEO AEO` | Category | **No** | **No** | ElevAIte Labs, Artomation, Evoqube, DigitalPopeye, Brilliant Brains AI | Absent from competitive Hyderabad AI-automation & GEO/AEO shortlists. |
| `"GEO" "AEO" agency Hyderabad India` | Category | **No** | **No** | DigitalPopeye, AI Marketing Lab, OneDreamLab, Apexly, Digital Catalyst, Tworczy, Purview Digital | Absent despite listing GEO/AEO as a flagship service. |

### Off-Site Entity Consistency Matrix

| Platform / Surface | URL / Source | Name Match | Address / Handle Match | Status / Required Action |
| --- | --- | :---: | :---: | --- |
| Live Production Site | `https://pixelarc.co.in/` | Exact | `500084`, full street, Cape Town street, `instagram.com/pixelarc` | Canonical baseline (`TO CONFIRM` exact registered legal facts) |
| Redesign Repo | `PixalArc-Web` | Exact | **`500081` (Mismatch)**, missing Cape Town street, **`instagram.com/pixelarcdigital/` (Mismatch)** | Fix before cutover |
| Instagram | `/pixelarc` vs `/pixelarcdigital/` | Split | **Mismatch** | Confirm active official handle and remove the other |
| LinkedIn / YouTube / X / Facebook | `linkedin.com/company/pixel-arc-digital/`, `@pixelarcdigital` | Unverified live | Unverified live | Verify each returns `HTTP 200` and links back to `pixelarc.co.in` |
| Sister Companies | `graymattertechnologies.co.in`, `pyramidinnovations.co.in` | Exact | Unlinked in repo | Add reciprocal links + `subOrganization` / `memberOf`; verify `Forgent Global` official URL (`TO CONFIRM`) |

---

## 9. Keyword Opportunities & Questions

*`data_source`: `WebSearch (zero-paid-tool fallback)`. Monthly search volume, difficulty score, and numeric positions are strictly `null` (unmeasured without GSC, DataForSEO, or Google Ads Keyword Planner).*

| # | Keyword | Cluster | Intent | Est. Difficulty (SERP) | Opportunity | Vol. | Diff. | Current Ranking (WebSearch) | Recommended Action | Target URL |
| --- | --- | --- | --- | --- | --- | :---: | :---: | --- | --- | --- |
| 1 | `AI automation agency Hyderabad` | AI & Agents | Commercial | Medium | **High** | `null` | `null` | Not in top 10 (WebSearch) | New dedicated service page | `/services/ai-agents` |
| 2 | `AI agent development company India` | AI & Agents | Commercial | High | **High** | `null` | `null` | Not in top 10 (WebSearch) | Pillar + RAG architecture case study | `/services/ai-agents` |
| 3 | `GEO agency Hyderabad` | GEO / AEO | Commercial | Low–Medium | **High** | `null` | `null` | Not in top 10 (WebSearch) | Dedicated GEO/AEO service page | `/services/geo-aeo` |
| 4 | `AEO answer engine optimization India` | GEO / AEO | Commercial | Medium | **High** | `null` | `null` | Not in top 10 (WebSearch) | Service page + deep guide | `/services/geo-aeo` |
| 5 | `WhatsApp CRM automation Hyderabad` | Revenue / CRM | Transactional | Low–Medium | **High** | `null` | `null` | Not in top 10 (WebSearch) | Dedicated CRM/WhatsApp page | `/services/crm-automation` |
| 6 | `custom software engineering studio Hyderabad` | Engineering | Commercial | High | Medium | `null` | `null` | Not in top 10 (WebSearch) | Dedicated engineering page | `/services/software-engineering` |
| 7 | `SME ERP software development India` | Enterprise Ops | Commercial | Medium | Medium | `null` | `null` | Not in top 10 (WebSearch) | Dedicated ERP page | `/services/enterprise-erp` |
| 8 | `school admissions CRM Hyderabad` | Education | Commercial | Low–Medium | **High** | `null` | `null` | Not in top 10 (WebSearch) | Vertical landing page | `/industries/education` |
| 9 | `hospital digital transformation India` | Healthcare | Commercial | Medium | Medium | `null` | `null` | Not in top 10 (WebSearch) | Vertical landing page | `/industries/healthcare` |
| 10 | `B2B manufacturing digital portal India` | Industrial | Commercial | Low–Medium | Medium | `null` | `null` | Not in top 10 (WebSearch) | Vertical landing page | `/industries/manufacturing` |
| 11 | `n8n workflow automation Hyderabad` | AI & Agents | Commercial | Low | **High** | `null` | `null` | Not in top 10 (WebSearch) | Automation practice sub-page | `/services/ai-agents` |
| 12 | `custom software studio Cape Town` | Dual-Hub Local | Commercial | High | Medium | `null` | `null` | Not in top 10 (WebSearch) | Dedicated Cape Town hub page | `/locations/cape-town` |
| 13 | `how to make business visible in ChatGPT` | GEO / AEO | Informational | Medium | **High** | `null` | `null` | Not in top 10 (WebSearch) | Expand 52w stub → 1,200+ words | `/blogs/making-your-business-visible-in-ai-answers` |
| 14 | `human in the loop AI automation guide` | AI & Agents | Informational | Low | **High** | `null` | `null` | Not in top 10 (WebSearch) | Expand 46w stub → 1,200+ words | `/blogs/practical-ai-automation-without-black-box-risk` |
| 15 | `replace Excel spreadsheets with ERP safely` | Enterprise Ops | Informational | Low | Medium | `null` | `null` | Not in top 10 (WebSearch) | Expand 41w stub → 1,000+ words | `/blogs/replacing-fragile-spreadsheets` |
| 16 | `design system handoff to engineering` | Brand & Craft | Informational | Low–Medium | Medium | `null` | `null` | Not in top 10 (WebSearch) | Expand 45w stub → 1,000+ words | `/blogs/design-systems-that-survive-handoff` |
| 17 | `lead routing from contact form to CRM` | Revenue / CRM | Informational | Low | **High** | `null` | `null` | Not in top 10 (WebSearch) | Expand 49w stub → 1,000+ words | `/blogs/from-enquiry-to-customer` |

### Question-Mining Fallback (`live Google PAA box hidden in WebSearch`)

| Question | `source_type` | Intent | Funnel | Answered on Site? | Target URL |
| --- | --- | --- | --- | :---: | --- |
| What is the difference between GEO, AEO, and traditional SEO? | `inferred_question` | Informational | TOFU | Thin (52w) | `/blogs/making-your-business-visible-in-ai-answers` |
| How much does custom AI agent development cost in Hyderabad? | `inferred_question` | Commercial | MOFU/BOFU | No | `/services/ai-agents` |
| How do you integrate WhatsApp Business API with HubSpot or Zoho CRM? | `inferred_question` | Commercial | MOFU | No | `/services/crm-automation` |
| How do growing teams migrate off spreadsheets without halting operations? | `inferred_question` | Informational | MOFU | Thin (41w) | `/blogs/replacing-fragile-spreadsheets` |
| Why do AI-built prototypes fail in production? | `inferred_question` | Informational | TOFU | Short FAQ | `/blogs/website-launch-is-only-the-beginning` |

---

## 10. Competitor Snapshot & Content Gap Matrix

*Competitors observed in top WebSearch overlap for Hyderabad AI automation & GEO/AEO queries:*
- **AI Automation:** ElevAIte Labs (`elevaitelabs.in`), Artomation (`artomation.in`), Evoqube (`evoqube.in`)
- **GEO / AEO:** DigitalPopeye (`digitalpopeye.com`), Apexly (`apexly.in`), AI Marketing Lab (`aimarketinglab.in`)

| Dimension | `PixalArc-Web` (Current) | Hyderabad Competitors | Winner |
| --- | --- | --- | --- |
| Dedicated service URLs | 1 JS-tabbed `/services` page | Dedicated pages for AI agents, n8n/Make, voice, GEO, AEO | Competitors |
| Long-form content depth | 6 stubs (41–71 words) | Deep technical guides, GEO checklists, service breakdowns | Competitors |
| Case studies & proof | 4 brief non-clickable cards | Named outcomes, vertical examples, client proof | Competitors |
| True crawlable HTML | Hidden `.seo-fallback` (`95%` dup) | Server-rendered HTML pages | Competitors |
| Visual craft & brand design | Swiss editorial, bespoke design system | Mostly standard agency templates | **Pixel Arc** |
| Multi-company ecosystem | 4-company group *(under-linked)* | Mostly boutique solo agencies | **Pixel Arc** *(if linked & proven)* |

---

## 11. Ready-to-Paste Fixes

### Fix 1: Expand the 4 Short Meta Descriptions (`130–155` chars)

| Route | Current (`len`) | Proposed Replacement (`len`) |
| --- | --- | --- |
| `/work` | `See how Pixel Arc builds brand identities, digital platforms, and scalable systems across 12 industries worldwide.` (`114`) | `Explore selected Pixel Arc engagements across brand identity, custom platforms, AI systems, and scalable growth spanning 12 real-world industries.` (`145`) |
| `/process` | `Discover how our dedicated 5 to 6 person pods architect, build, launch, and continuously optimise your digital systems.` (`119`) | `See how our dedicated 5 to 6 person pods take projects from first call and small pilot to zero-downtime launch and ongoing day-365 optimisation.` (`143`) |
| `/blogs/from-enquiry-to-customer` | `Where leads go cold between a contact form and a conversation, and how connected CRM routing helps teams close faster.` (`118`) | `Learn where high-intent leads go cold between enquiry and reply, and how connected CRM routing with WhatsApp follow-up helps teams close faster.` (`144`) |
| `/blogs/practical-ai-automation-without-black-box-risk` | `How teams use human-in-the-loop document triage and RAG lookup with strict data boundaries and measurable time savings.` (`119`) | `A practical guide to human-in-the-loop AI automation, private RAG grounding, strict data boundaries, and auditable workflows without black-box risk.` (`146`) |

### Fix 2: Add Missing Security Headers to [vercel.json](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/vercel.json#L84-L91)

```json
{
  "source": "/(.*)",
  "headers": [
    { "key": "X-Content-Type-Options", "value": "nosniff" },
    { "key": "X-Frame-Options", "value": "DENY" },
    { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
    { "key": "Strict-Transport-Security", "value": "max-age=63072000; includeSubDomains; preload" },
    { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" },
    { "key": "Content-Security-Policy", "value": "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; connect-src 'self' https://challenges.cloudflare.com;" }
  ]
}
```
*(Verify inline `<script>` / Vite styles work with zero console violations before enforcing CSP strictly — consider `Content-Security-Policy-Report-Only` first.)*

### Fix 3: Verified-Facts / `TO CONFIRM` Honesty Gate

Confirm these facts **before** deploying updated JSON-LD, `llms.txt`, or `/about` copy:
- `TO CONFIRM`: Exact official Hyderabad registered street address & PIN (`500084` per live `pixelarc.co.in` vs `500081` in repo).
- `TO CONFIRM`: Exact official Cape Town street address (`D10 Montego Bay, Sandown Road, Blouberg, Cape Town` per live `pixelarc.co.in`).
- `TO CONFIRM`: Canonical Instagram handle (`instagram.com/pixelarc` vs `instagram.com/pixelarcdigital/`) and whether YouTube, X, and Facebook `@pixelarcdigital` accounts exist and are active.
- `TO CONFIRM`: Official website URL for `Forgent Global`, plus whether to link `graymattertechnologies.co.in` and `pyramidinnovations.co.in` as sister organizations.
- `TO CONFIRM`: Named leadership / blog authors (name, role, bio, LinkedIn) and client-approved case study metrics.
- `TO CONFIRM`: AI training policy (`ai-train=no` vs allowing `GPTBot`, `ClaudeBot`, `Google-Extended`).

---

## 12. Prioritized Action Plan (Quick Wins vs Strategic Investments)

### Quick Wins (Days 1–7)

| Task | Priority | Surface | Effort | Unblocks / Depends On | Verify / Falsify Check | Leading Indicator |
| --- | --- | --- | --- | --- | --- | --- |
| Cut over `SITE_URL` env var to `https://pixelarc.co.in` (C1) | Critical | Codebase/CMS & Hosting/DNS | Low | Unblocks sitemap, canonicals, JSON-LD | `0` `.vercel.app` refs in production `dist/` | GSC indexed canonical matches `pixelarc.co.in` |
| Standardize NAP (`500084` + Cape Town street) & Instagram handle (C2, H4) | Critical | Codebase/CMS & Off-Site Accounts | Low | Depends on `TO CONFIRM` check | `0` `500081` refs; Rich Results matches GBP | Brand/local Knowledge Panel consistency |
| Remove blocking `PreloaderGate` on cold loads (C4) | Critical | Codebase/CMS | Low–Medium | Unblocks real LCP measurement | Mobile PSI LCP element = `hero-studio.webp` / `<h1>` | Field/Lab LCP drops `≤ 2.5s` |
| Fix blog OG/meta/title mismatch + strip `404.html` canonical/schema (H5, H6, L6) | High | Codebase/CMS | Low | — | Raw HTML matches hydrated DOM; `0` `FAQPage` on inner/404 pages | Clean social cards on LinkedIn/WhatsApp/X |
| Add HSTS, CSP (report-only first), Permissions-Policy in `vercel.json` (H7) | High | Hosting/DNS | Low | — | `curl -I` shows headers; `0` CSP console errors | SecurityHeaders grade `A`/`A+` |
| Configure `RESEND_API_KEY` + `CONTACT_TO_EMAIL` (or webhook) + Turnstile on Vercel (M12) | Medium | Hosting/DNS | Low | Unblocks lead capture | Live form test arrives in inbox (no HTTP `503`) | First real enquiry logged |
| Expand 4 short meta descriptions, drop extra `fetchPriority="high"`, delete `668.7 KB` unused `.jpg`s + `_headers` (M1, M6, M8, L4) | Medium | Codebase/CMS | Low | — | `dist/images/` shrinks by `668.7 KB`; all descs `130–155` chars | Lower deploy size, better hero preload priority |
| Align `robots.txt` `Content-Signal` vs bot rules & update `llms.txt` (M11) | Medium | Codebase/CMS | Low | Depends on C1, C2 | `llms.txt` lists `pixelarc.co.in` & verified NAP | Consistent AI crawler access policy |

### Strategic Investments (Weeks 2–8)

| Task | Priority | Surface | Effort | Unblocks / Depends On | Verify / Falsify Check | Leading Indicator |
| --- | --- | --- | --- | --- | --- | --- |
| Move from `.seo-fallback` CSR to true route-level SSR/SSG (H1) | High | Codebase/CMS | High | Unblocks full crawler & AI bot indexing | `<30%` HTML similarity across routes in `curl -s` | Non-JS crawlers extract full service & blog copy |
| Expand all 6 blog posts to `900–1,500+` words + real `<h1>` page layout (C3, M2) | Critical | Codebase/CMS | High | Depends on H1 for non-JS visibility | Each article `≥ 900` unique words, `dateModified` set | Impressions on informational queries in GSC |
| Build dedicated URLs for 6 core services, top industries & `/work/:slug` case studies (H2, H3) | High | Codebase/CMS | High | Unblocks commercial keyword rankings | Each target cluster maps to unique indexed URL | Non-brand impressions in Hyderabad/Cape Town |
| Add named leadership/author bios (`Person` schema) & signed-off outcomes (H3) | High | Codebase/CMS | Medium | Depends on client/team sign-off | Valid `Person` author in Rich Results Test | Stronger B2B lead quality & brand trust |
| Code-split / lazy-load GSAP & Lenis; add responsive `srcset` / `sizes`; fix `overflow: hidden` scroll trap (H8, M5, M7) | Medium | Codebase/CMS | Medium | — | Mobile PSI `TBT < 200ms`, `INP ≤ 200ms` | Improved mobile CrUX CWV pass rate |

### 30-Day Recheck Protocol (Target Date: **2027-01-22**)

1. Run `/seo setup` once so `claude-seo` Playwright screenshots, `page_checks.py`, `transport_check.py`, and `crawl_site.py` run natively.
2. Connect Google Search Console + run Rich Results Test on `/`, `/services`, `/about`, and 2 `/blogs/:slug` URLs.
3. Verify live HTTP status codes (`200` on valid routes, **`404`** on `/does-not-exist` and `/blogs/does-not-exist`, `X-Robots-Tag: noindex` on `*.vercel.app` and `/admin`).
4. Re-run the 7 WebSearch grounding queries from Section 8 (brand Hyderabad, brand Cape Town, Instagram handle, ecosystem, preview URL, AI automation Hyderabad, GEO/AEO Hyderabad).
5. **Success thresholds:** Weighted score **`≥ 82 / 100`**, `0` Critical issues, `0` `.vercel.app` references on `pixelarc.co.in`, `<30%` cross-route HTML similarity, all live blog posts `≥ 900` words, and mobile LCP `≤ 2.5s` / INP `≤ 200ms`.

---

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Built by agricidaniel. Join the AI Marketing Hub community
🆓 Free  → https://www.skool.com/ai-marketing-hub
⚡ Pro   → https://www.skool.com/ai-marketing-hub-pro
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
