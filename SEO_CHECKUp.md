# SEO_CHECKUp.md — Full SEO Audit Report (`PixalArc-Web`)

**Audited With:** `claude-seo` v3.0.0 (`page_checks.py`, `content_quality.py`, `seo_updates.py`, WebSearch entity/SERP grounding proxy, and full source + `dist/` inspection)  
**Project Directory:** `PixalArc-Web`  
**Target Preview URL:** `https://website-redesign-pixelarc-jfzs.vercel.app/`  
**Live Production Domain Discovered:** `https://pixelarc.co.in/`  
**Audit Date:** 2026-12-23  
**Detected Business Type:** Agency / Digital Innovation Studio (B2B — AI Agents, Software Engineering, Brand, Growth, GEO/AEO)

---

## 1. Executive Verdict

- **Overall Weighted SEO Health Score:** **`60 / 100`** *(Needs Major Work before Production Cutover)*
- **Why this differs from [seo.md](file:///c:/Users/navan/OneDrive/Desktop/DUMP/PixalArc-Web/seo.md) (`92 / 100`):** The previous report only ran `page_checks.py` on 3 local HTML files and took the ~520 word counts at face value. Deeper inspection across all **15 built HTML files**, **all source files**, **live WebSearch grounding**, and **Google's 2026 update ledger** uncovered critical issues that automated single-file checks cannot see:
  1. **Preview-vs-Production Index Conflict (`Critical`):** The real site `pixelarc.co.in` is **already live and indexed**, yet this Vercel preview build is configured with `index, follow`, `robots.txt Allow: /`, and self-referencing `.vercel.app` canonicals/sitemaps/JSON-LD — creating severe duplicate-content and cannibalization risk.
  2. **Fake Prerendering — 94.8%–96.0% Duplicate HTML (`High`):** Every one of the 14 "prerendered" inner routes ships the **exact same hidden homepage `.seo-fallback` boilerplate** (only `<h1>` and 1 lead `<p>` change). Non-JS crawlers and AI answer bots (`GPTBot`, `ClaudeBot`, `PerplexityBot`) never see actual `/services`, `/about`, `/work`, or blog article content.
  3. **Severe Thin Content, Orphan Articles & Fake Contact Form (`Critical` / `High`):** All 6 built-in blog articles are **41–71 words** (while claiming `4–6 min read`), are linked only with `<button onClick>` instead of `<a href="/blogs/:slug">` (making them crawl-orphans from `/blogs`), and `ContactPage.tsx` calls `setSubmitted(true)` without sending data anywhere.
  4. **NAP & Entity Contradictions vs Live `pixelarc.co.in` (`Critical`):** This repo lists Hyderabad PIN **`500081`** (truncated street address), omits the Cape Town street address, uses **`instagram.com/pixelarcdigital/`** instead of `pixelarc.co.in`'s **`instagram.com/pixelarc`**, and fails to link sister company domains (`graymattertechnologies.co.in`, `pyramidinnovations.co.in`).
  5. **First-Visit LCP Blocker (`Critical`):** `PreloaderGate` still blocks **every cold visit, fresh tab, and Lighthouse/CrUX load** with a full-screen JS animation (`sessionStorage` only skips repeat views in the same tab), while shipping **`469.9 KB` of raw initial JS** (`react-vendor` + `motion-vendor` + `index`).
- **Single Biggest Leverage Point:** Move from client-side CSR + hidden `.seo-fallback` text to **true route-level SSR/SSG** (e.g., Vite SSG / Astro / Next.js), fix NAP & canonical domain alignment to `pixelarc.co.in`, remove the cold-load preloader gate, and turn the 6 stub blogs + 15 practices into real, linkable, in-depth pages.

### Why This Score Differs From `seo.md` (`92` → `60`)

| Area | `seo.md` Claim | Verified Reality in This Audit |
| --- | --- | --- |
| Blog word count | `527` words on `/blogs/website-launch-is-only-the-beginning` | **71 words** of real article body (450+ words were hidden homepage boilerplate) |
| Prerendered routes | "14/14 routes with unique HTML" | **94.8%–96.0% identical body text** across all 14 inner routes (`difflib`, `autojunk=False`) |
| `page_checks.py` findings | "0 findings across all tested routes" | Only 3 of 15 routes were tested; **`url-too-long` (102 chars)** missed on `/blogs/practical-ai-automation-without-black-box-risk` |
| NAP & entity accuracy | "Visible Hyderabad NAP address" | PIN **`500081`** contradicts live `pixelarc.co.in` PIN **`500084`**, Cape Town street address missing, Instagram handle split |
| Staging / production safety | Not checked | `pixelarc.co.in` is already live and indexed while `.vercel.app` allows indexing |
| Preloader LCP | "Fixed via `sessionStorage`" | Only skips repeat views in the same tab; **100% of first visits & Lighthouse runs are still blocked** |
| Internal crawlability | Not checked | Blog cards use `<button>` (not `<a href>`), footer capabilities are plain `<li>`, no case study/service subpages |
| Contact conversion (SXO) | Not checked | `ContactPage.tsx` form has **no backend/webhook/mailto** — silently drops enquiries |
| `FAQPage` schema | Listed as a positive | Google **retired FAQ rich results for all sites on May 7, 2026**; homepage FAQ is also duplicated on all 14 inner pages |

---

## 2. Coverage & Data Limitations

| Source / Tool | Status | Notes |
| --- | --- | --- |
| `claude-seo/scripts/page_checks.py` | Measured (local) | Ran on **all 15 built HTML files** in `dist/` (47/49 checks per page; `noindex-header` & `charset-mismatch` skipped because local files have no HTTP headers). |
| `claude-seo/scripts/content_quality.py` | Measured (local) | Ran on `dist/index.html` (`overall_quality: 87`, `tokens: 580`, `unique_tokens: 328`). Note: measures `.seo-fallback` copy, not rendered JS UI. |
| `claude-seo/scripts/seo_updates.py` | Measured (local) | Queried confirmed Google updates `--since 2025-06 --limit 0` (57 updates; ledger `last_verified: 2026-11-30`, `stale: false`). |
| Full `src/` + `public/` + `dist/` audit | Measured (local) | Inspected every page component, `SeoMeta.tsx`, `Header.tsx`, `Footer.tsx`, `PreloaderGate.tsx`, `ScrollMask.tsx`, `SocialIcons.tsx`, `pixelarcData.ts`, `vite.config.ts`, `vercel.json`, `index.css`, all images & JS/CSS bundles. |
| WebSearch (Entity & SERP Proxy) | Measured (online) | Ran 6+ queries covering brand, preview URL, dual hubs, ecosystem companies, and Hyderabad AI/GEO competitors. |
| `claude-seo` managed venv / Playwright | Not initialized | `runtime.py doctor` returned `ready: false`, `browser_ready: false` (missing managed env). Run `/seo setup` for Playwright screenshots & visual/mobile audits. |
| Live HTTP / TLS / response headers | Not measured | Offline sandbox — verify live headers (`curl -I`) on Vercel and `pixelarc.co.in` after deploy. |
| Google Search Console / GA4 / CrUX / PSI | Not measured | API credentials not configured; Performance score is codebase-derived, **not** field CWV. |
| DataForSEO / Bing Webmaster / Backlinks | Not measured | Paid/external credentials not configured; keyword volumes & difficulty are strictly `null`. |

---

## 3. Weighted SEO Health Score Breakdown

Uses exact **`claude-seo` v3.0.0** category weights:

| Category | Weight | Score | Weighted Points | Primary Basis |
| --- | ---: | ---: | ---: | --- |
| Technical SEO | 22% | **62 / 100** | 13.64 | Preview indexation risk, soft 404s, 95% duplicate prerendered HTML, missing HSTS/CSP/Permissions-Policy, `overflow: hidden` scroll trap, orphan blog buttons, fake form, redundant hreflang. |
| Content Quality | 23% | **48 / 100** | 11.04 | Homepage `.seo-fallback` scores 87/100, but all 6 blogs are **41–71 words**, zero author/founder E-E-A-T, zero case study pages, 15 practices trapped inside JS tabs. |
| On-Page SEO | 20% | **61 / 100** | 12.20 | Good title lengths (44–56 chars), self canonicals; but 4 descriptions `<120` chars, blog `og:type`/`og:image`/`twitter:image`/title mismatch, `/blogs/:slug` `<h1>` stuck as `"Blogs"`, missing internal cross-links. |
| Schema / Structured Data | 10% | **68 / 100** | 6.80 | Valid JSON-LD (`0` syntax errors across 15 files); penalized for **wrong Hyderabad PIN (`500081` vs `500084`)**, missing Cape Town street address, `FAQPage` duplicated on all 14 inner routes (and retired May 7, 2026), unverified/conflicting `sameAs`, missing `dateModified` / author `Person`. |
| Performance (CWV)* | 10% | **58 / 100** | 5.80 | WebP & lazy loading are good, **but** `PreloaderGate` blocks 100% of cold loads/Lighthouse LCP, `469.9 KB` raw initial JS + `65.5 KB` CSS, 3 competing `fetchPriority="high"` images, unloaded `"KH Teka"` font, continuous RAF loops. (*Code-based estimate; live CrUX unavailable.*) |
| AI Search Readiness (GEO + Agentic) | 10% | **66 / 100** | 6.60 | `llms.txt` & explicit AI bot `robots.txt` rules present; penalized because non-JS AI bots receive 95% duplicate homepage HTML, `llms.txt` points to `.vercel.app` with wrong PIN, weak off-site entity grounding (name collision), no `ai-catalog.json`/Markdown delivery. |
| Images | 5% | **76 / 100** | 3.80 | All rendered photos are `.webp` with `alt` and `width`/`height`; penalized for **668.7 KB** unused `.jpg` files in `dist/images/`, missing `srcset`/`sizes`, `157.2 KB` `hero-architecture.webp`, `1344×756` OG ratio (vs `1200×630`), and `0.9 KB` `apple-touch-icon.png`. |
| **Total Weighted Score** | **100%** | — | **59.88 → `60 / 100`** | **Needs critical structural, content, and entity fixes before production launch.** |

---

## 4. Complete List of Errors, Issues & How to Fix Them

### Critical Priority (Fix Immediately — Blocks Indexing, Trust, or Core UX)

| # | Category | Issue & Evidence | Impact | Exact Fix | Effort | Surface | Verify Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C1 | Technical | **Preview domain indexable while `pixelarc.co.in` is live.** `index.html`, `robots.txt`, `sitemap.xml`, `llms.txt`, `vite.config.ts`, `SeoMeta.tsx` all point to `website-redesign-pixelarc-jfzs.vercel.app` with `index, follow` & `Allow: /`. | Duplicate content & ranking split between preview and production. | Keep `X-Robots-Tag: noindex, nofollow` on `.vercel.app` preview deployments (`vercel.json` / Vercel env var); switch all canonicals, hreflang, sitemap, `robots.txt`, `llms.txt`, and JSON-LD `@id` to `https://pixelarc.co.in/` for production. | Low | Hosting/DNS & Codebase | `curl -I https://website-redesign-pixelarc-jfzs.vercel.app/` shows `X-Robots-Tag: noindex`; production shows `canonical: https://pixelarc.co.in/`. |
| C2 | Schema / Entity | **NAP & address contradiction vs live `pixelarc.co.in`.** Repo has `Jayabheri Silicon Towers, Hitech City, Hyderabad 500081` (missing floor/road/locality & wrong PIN) and omits Cape Town street address (`index.html`, `Footer.tsx`, `llms.txt`, `vite.config.ts`). Live `pixelarc.co.in` shows **`Jayabheri Silicon Towers, 2nd Floor DHFL VC, Hitech City Rd, Kondapur, Kothaguda, Telangana 500084`** and **`D10 Montego Bay, Sandown Road Blouberg, Cape Town`**. | Destroys local SEO trust, Google Business Profile consistency, and AI entity verification. | Confirm exact registered address for both hubs (`TO CONFIRM`), then update `index.html`, `Footer.tsx`, `ContactPage.tsx`, `llms.txt`, and JSON-LD `PostalAddress` identically everywhere. | Low | Codebase/CMS & Off-Site Accounts | `grep -r "500081"` returns 0 matches; Rich Results Test matches GBP character-for-character. |
| C3 | Content | **Severe thin content on all 6 blog posts.** `src/data/pixelarcData.ts` bodies contain only **41–71 words** each despite displaying `4–6 min read` labels. | Fails Google Helpful Content depth standards; poor AI citability; hurts brand credibility. | Expand each article to **800–1,500+ words** of original, practitioner-written depth with examples, headings, internal links, verified data/quotes, and matching read-time labels (or temporarily `noindex` stubs until expanded). | High | Codebase/CMS | Each live `/blogs/:slug` renders 800+ words of unique visible body copy. |
| C4 | Technical / SXO | **Soft 404s on unknown URLs & missing blog slugs.** `App.tsx:229-236` (`<Route path="*" element={<HomePage />} />`) serves the homepage with HTTP 200 for any broken URL; `BlogPage.tsx:52-55` silently renders `/blogs` with HTTP 200 for unknown `/blogs/:slug`. | Violates Google's Nov 27, 2026 expanded 404 guidance; wastes crawl budget & pollutes index. | Create a real `NotFoundPage` returning `noindex` (and configure HTTP `404` status on host/SSR for unknown routes and invalid blog slugs). | Low | Codebase/CMS & Hosting/DNS | `curl -o /dev/null -w "%{http_code}" https://pixelarc.co.in/nonexistent` returns `404`. |
| C5 | Performance | **`PreloaderGate` blocks 100% of cold loads & Lighthouse LCP.** `App.tsx:41-48` only skips the preloader if `sessionStorage.getItem('pixelarc_intro_seen') === '1'`. First-time visitors, fresh tabs, and Google Lighthouse always get covered by the full-screen JS logo intro. | Severe LCP delay, poor mobile bounce rate, delayed interactivity (INP). | Remove blocking full-screen preloader on `/` (or replace with a non-blocking, sub-400ms CSS-only reveal so `#hero` text & LCP image paint immediately on frame 1). | Low–Medium | Codebase/CMS | Mobile PageSpeed Insights LCP element is `hero-studio.webp` / `<h1>` with **LCP ≤ 2.5s**. |

### High Priority (Fix Within 1 Week — Significantly Impacts Rankings & Conversions)

| # | Category | Issue & Evidence | Impact | Exact Fix | Effort | Surface | Verify Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| H1 | Technical / GEO | **Fake prerendering — 94.8%–96.0% duplicate body HTML across all 14 inner routes.** `vite.config.ts` only swaps `<h1>` and 1 lead `<p>`, keeping the entire homepage `.seo-fallback` on `/services`, `/about`, `/work`, `/privacy`, `/terms`, and all 6 blog posts. | Non-JS crawlers and AI bots (`GPTBot`, `ClaudeBot`, `PerplexityBot`) index duplicate homepage copy instead of real service/article text. | Adopt true SSG/SSR (e.g., `vite-react-ssg`, Vike, Astro, or Next.js) OR inject each route's actual visible semantic HTML into `dist/<route>/index.html` and remove the hidden `.seo-fallback` hack. | High | Codebase/CMS | `curl -s /services` and `curl -s /blogs/:slug` contain full unique content (`<30%` similarity to homepage). |
| H2 | Technical / On-Page | **Orphan blog articles (no crawlable `<a href>` links).** `BlogPage.tsx:311` wraps each post card in `<button type="button" onClick={() => openPost(post)}>` instead of `<Link to={`/blogs/${post.slug}`}>`. | Crawlers cannot discover `/blogs/:slug` via internal links on `/blogs` (only `sitemap.xml` lists them); zero PageRank flows to articles. | Replace `<button>` with React Router `<Link to={`/blogs/${post.slug}`}>` (renders semantic `<a href>`). | Low | Codebase/CMS | Inspecting `/blogs` shows 6 `<a href="/blogs/...">` links. |
| H3 | SXO / Conversion | **Contact form is fake / drops leads.** `ContactPage.tsx:30-42` only calls `setSubmitted(true)` after validation — zero API POST, email service, webhook, or WhatsApp handoff. | Every visitor enquiry silently vanishes; destroys user trust and business ROI from SEO traffic. | Wire form to a real backend endpoint / Formspree / Resend / CRM webhook with error handling, server-side validation, spam protection, and real confirmation tracking (plus a prominent Click-to-WhatsApp fallback). | Medium | Codebase/CMS | Test submission arrives in `hello@pixelarc.co.in` / CRM within 30 seconds. |
| H4 | Technical | **Verify Vercel `rewrites` vs `dist/<route>/index.html`.** `vercel.json:4-8` catches all non-asset routes and rewrites to `/index.html`, alongside `trailingSlash: false`. | Risk that Vercel serves root `/index.html` instead of `dist/about/index.html` for `/about` unless filesystem precedence matches directory index cleanly. | Test live responses with `curl -s https://<domain>/services | grep "<title>"` after deploy; if root title returns, drop catch-all rewrite in favor of clean per-route HTML or Vercel static routing config. | Low | Hosting/DNS | Live `curl -s /services`, `/about`, and `/blogs/<slug>` each return their own `<title>` and `<h1>`. |
| H5 | Technical | **Missing critical security headers in `vercel.json`.** Has `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, **but lacks** `Strict-Transport-Security` (HSTS), `Content-Security-Policy` (CSP), and `Permissions-Policy`. | Lower transport security posture & audit penalties. | Add `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`, a scoped `Content-Security-Policy` (allowing self + Google Fonts), and `Permissions-Policy: camera=(), microphone=(), geolocation=()` to `vercel.json`. | Low | Hosting/DNS | `securityheaders.com` grades `A` or `A+`. |
| H6 | Content | **No dedicated service or industry landing pages.** All 6 capabilities and 15 practices (Units A–E) live inside client-side JS state (`BranchedMenu`) on `/services`; 12 industries live in tabs on `/work`. | Cannot rank for specific high-intent commercial queries (`AI agent development Hyderabad`, `GEO agency India`, `custom ERP Hyderabad`, `hospital software India`, etc.). | Build dedicated static URLs for priority capabilities (`/services/ai-agents`, `/services/software-engineering`, `/services/geo-aeo`, `/services/crm-automation`, `/services/branding`, `/services/enterprise-erp`) and top industries/case studies. | High | Codebase/CMS | Each target keyword cluster maps to a dedicated indexable URL. |
| H7 | Content / E-E-A-T | **Zero named authors/leadership & zero verifiable case studies.** `/about` names no founders/engineers; `/blogs/:slug` says `"By Pixel Arc team"`; `/work` has 4 brief non-clickable cards with `pointer-events-none` and no metrics or client proof. | Weak E-E-A-T under Google's Sept 2025 QRG update; hurts YMYL-adjacent & B2B trust. | Add verified leadership/author bios (name, role, photo, LinkedIn) on `/about` and blog posts (`author: Person`); build clickable `/work/:slug` case studies with client-approved scope & outcomes (`TO CONFIRM` — never fabricate). | Medium | Codebase/CMS | Real `Person` author schema & dedicated `/work/:slug` URLs live. |
| H8 | Schema / Entity | **Conflicting `sameAs` social profiles & missing sister-company links.** `pixelarc.co.in` links `instagram.com/pixelarc`; this repo links `instagram.com/pixelarcdigital/` plus unconfirmed YouTube/X/Facebook handles (`@pixelarcdigital`). Sister companies (`graymattertechnologies.co.in`, `pyramidinnovations.co.in`) aren't linked. | Splits brand entity graph across conflicting handles; risks 404 `sameAs` signals. | Audit every social URL live (`HTTP 200`, matching bio/logo/website link), standardize to one verified handle across both site and schema, and add `subOrganization` / links to verified ecosystem domains. | Low | Off-Site Accounts & Codebase | Every `sameAs` URL returns `200` and links back to `pixelarc.co.in`. |
| H9 | On-Page | **Broken blog post social/meta tags & SSR/CSR title mismatch.** On `/blogs/:slug`, prerendered HTML keeps `og:type="website"`, omits `article:published_time`, and reuses `hero-studio.jpg` instead of `articleImage`. Client-side `BlogPage.tsx:148` changes `og:image` to `.webp` without updating `og:image:type="image/jpeg"`, `twitter:image`, `og:type`, or `hreflang`, and overrides title suffix (`| Pixel Arc Journal` vs `| Pixel Arc`). | Wrong social previews on LinkedIn/X/WhatsApp; conflicting title signals during JS rendering. | Unify metadata source of truth; set `og:type="article"`, `article:published_time`, `article:modified_time`, matching `og:image` + `og:image:type` + `twitter:image` (prefer `.jpg`/`.png` 1200×630), and identical `<title>`. | Low | Codebase/CMS | Open Graph debugger / `page_checks.py` confirms matching `og:type`, `og:image`, `twitter:image`, and `<title>`. |
| H10 | Performance | **Heavy initial JS/CSS payload & continuous animation overhead.** `/` loads `react-vendor` (`249.7 KB`) + `motion-vendor` (`134.6 KB`) + `index` (`85.6 KB`) = **`469.9 KB` raw JS** + `65.5 KB` CSS, plus `Lenis` RAF loop, `FilmGrainCanvas`, and infinite GSAP floats (`HomePage.tsx`). | Higher TBT/INP on mid-range mobile devices (common in India/South Africa markets). | Lazy-load GSAP/Lenis below the fold or after idle; reduce `FilmGrainCanvas` cost (use static CSS noise SVG/PNG texture instead of per-frame canvas!); audit unused `index.css` & `hugeicons` tree-shaking. | Medium | Codebase/CMS | Mobile Lighthouse TBT `<200ms`, INP `≤200ms`, initial JS `<200 KB` gzipped. |
| H11 | Schema | **Homepage `FAQPage` & `ProfessionalService` duplicated on ALL 14 inner routes.** Every route inherits `baseHtml`'s JSON-LD verbatim (including `/privacy`, `/terms`, `/blogs/:slug`). Note: Google retired FAQ rich results for all sites on **May 7, 2026**. | Misleading page-level structured data on legal and article pages; wasted schema bytes. | Keep `Organization` + `WebSite` site-wide (or linked via `@id`); scope `ProfessionalService` to `/` & `/contact` (or service pages), `BlogPosting` to `/blogs/:slug`, `CollectionPage` to `/blogs`, `AboutPage` to `/about`, and **do not expect any Google SERP feature from `FAQPage`**. | Low | Codebase/CMS | `privacy/index.html` and `blogs/*/index.html` contain **zero** `FAQPage` blocks. |

### Medium Priority (Fix Within 1 Month)

| # | Category | Issue & Evidence | Impact | Exact Fix | Effort | Surface |
| --- | --- | --- | --- | --- | --- | --- |
| M1 | On-Page | **4 meta descriptions are under `page_checks.py`'s 120-char minimum:** `/work` (`114`), `/blogs/from-enquiry-to-customer` (`118`), `/process` (`119`), `/blogs/practical-ai-automation-without-black-box-risk` (`119`). | Missed SERP snippet CTR real estate. | Expand each to **130–155 characters** with a clear value prop & CTA (table in Section 12). | Low | Codebase/CMS |
| M2 | On-Page | **Heading hierarchy & hidden-text issues.** `/blogs/:slug` keeps `<h1>Blogs</h1>` while the article title is `<h2>` inside a modal drawer; `ServicesPage.tsx` hides keyword `<h1>` text in `.sr-only` while visual text `"how may we help?"` is `aria-hidden="true"`; desktop service labels are `<button>`; FAQ questions are `<button><span>`. | Dilutes semantic document outline and page topical relevance. | Render article pages as real dedicated pages (article title = visible `<h1>`); make `ServicesPage` `<h1>` visibly descriptive; use `<h3>` inside FAQ buttons. | Medium | Codebase/CMS |
| M3 | On-Page | **Weak internal cross-linking.** `Footer.tsx` `capabilities` list items (`AI & Agents`, `Software Engineering`, etc.) are unlinked plain `<li>` text; `/about`, `/services`, `/work`, `/process` barely cross-link in body copy. | Wastes internal PageRank distribution & discoverability. | Link footer capability items to `/services` (or future `/services/:slug` pages); add contextual cross-links between related services, process steps, industries, and blog posts. | Low | Codebase/CMS |
| M4 | Technical | **Redundant `hreflang` tags.** `en`, `en-IN`, `en-ZA`, and `x-default` all point to the **exact same URL** on every route. | No benefit without distinct regional pages; can trigger confusing Search Console messages. | Either remove `en-IN`/`en-ZA` until dedicated regional pages exist (keep `lang="en"`), or build true `/in/` & `/za/` versions with localized pricing/case studies/addresses. | Low | Codebase/CMS |
| M5 | Technical | **`html, body { overflow: hidden }` scroll trap (`src/index.css:41-44`).** Scrolling happens inside `#swup` (`h-dvh overflow-y-auto`). | Breaks native `window.scrollY`, anchor fragment links (`/privacy#rights`), print preview, and mobile browser URL-bar collapse. | Switch to native document scrolling (`html, body` scrollable) and refactor GSAP `ScrollTrigger` + `Lenis` to target `window` instead of `#swup`. | Medium | Codebase/CMS |
| M6 | Images | **`668.7 KB` of unused duplicate `.jpg` files in `public/images/`.** `hero-architecture.jpg` (`241.7 KB`), `pod-review.jpg` (`149.4 KB`), `hero-flatlay.jpg` (`125.3 KB`), `brand-showcase.jpg` (`78.2 KB`), `studio-setup.jpg` (`74.1 KB`) are never referenced (only `hero-studio.jpg` is used for `og:image`). | Bloats repo, deploy time, and static bundle weight. | Remove the 5 unused `.jpg` files (keep original high-res sources outside `public/`). | Low | Codebase/CMS |
| M7 | Images | **Missing responsive `srcset` / `sizes`.** `hero-architecture.webp` is `157.2 KB` (`1152×864`), `hero-studio.webp` is `106.6 KB`, `pod-review.webp` is `97.8 KB`. Mobile cards download full desktop resolution. | Slower mobile LCP & higher data usage. | Generate `480w`, `768w`, and `1152w`/`1344w` `.webp` (and `.avif`) variants with `srcset` & `sizes`. | Medium | Codebase/CMS |
| M8 | Performance | **Competing `fetchPriority="high"` on all 3 hero images (`HomePage.tsx:258,272,286`).** | Dilutes browser bandwidth priority away from the true LCP image (`hero-studio.webp`). | Keep `fetchPriority="high"` **only** on `HERO_MEDIA[0]` (`hero-studio.webp`); remove from the two flanking thumbnails. | Low | Codebase/CMS |
| M9 | Technical | **`/admin` lacks `X-Robots-Tag: noindex` HTTP header.** `robots.txt` disallows `/admin`, which prevents Googlebot from reading `<meta name="robots" content="noindex">` if `/admin` is ever linked externally — potentially indexing a bare URL! | Possible bare `/admin` listing in SERPs. | Add `X-Robots-Tag: noindex, nofollow` header for `/admin` in `vercel.json` (and remove `/admin` from `robots.txt` disallow if relying on `noindex`, or keep header + auth gate). | Low | Hosting/DNS |
| M10 | Schema | **`BlogPosting` missing `dateModified` & author `Person`.** Client-side `BlogPage.tsx:160-185` also omits `datePublished`. | Incomplete article freshness & authorship signals. | Add both `datePublished` and `dateModified` (ISO 8601) in static & client schema, plus verified `Person` author when bios exist. | Low | Codebase/CMS |
| M11 | Technical | **Incomplete `site.webmanifest`.** Only declares one `180×180` icon (`apple-touch-icon.png`, `0.9 KB`). | Fails PWA installability & rich icon checks. | Add proper `192×192` and `512×512` PNG icons (plus `maskable` icon) and high-quality favicon set. | Low | Codebase/CMS |
| M12 | AI / Agentic | **Missing Agentic Discovery & Markdown delivery.** `llms.txt` exists (optional; ignored by Google Search), **but** lacks `/.well-known/ai-catalog.json` / Markdown route equivalents (and `llms.txt` points to `.vercel.app` with wrong PIN!). | Lower readiness for AI coding/shopping/research agents. | Fix `llms.txt` URLs & NAP once `pixelarc.co.in` is cut over; optionally expose clean Markdown versions of key service/blog pages and `/.well-known/ai-catalog.json`. | Medium | Codebase/CMS |

### Low Priority & Info (Backlog / Hygiene)

| # | Category | Issue & Evidence | Exact Fix |
| --- | --- | --- | --- |
| L1 | Technical | **`url-too-long` (`page_checks.py` Low):** `/blogs/practical-ai-automation-without-black-box-risk` is **102 chars** on `.vercel.app` (will drop to ~75 chars on `pixelarc.co.in`, still good practice to keep slugs concise). | Keep future slugs under 5–6 words (e.g., `/blogs/practical-ai-automation`); redirect if changing an existing live URL. |
| L2 | Images | **`og:image` aspect ratio:** `hero-studio.jpg` is `1344×756` (16:9), whereas optimal social preview size is `1200×630` (1.91:1) to prevent edge cropping on LinkedIn/X/WhatsApp. | Export a dedicated `1200×630` `og-cover.jpg` with clean brand overlay (and per-post OG images). |
| L3 | Performance | **Unloaded font in CSS (`src/index.css:47`):** `"KH Teka"` is listed first with no `@font-face` or external font load, always falling back to `"DM Sans"`. | Remove `"KH Teka"` or self-host the WOFF2 with `font-display: swap`. |
| L4 | Technical | **Leftover unused files:** `public/_headers` (Netlify/Cloudflare file ignored by Vercel) and `src/assets/` (`hero.png`, `typescript.svg`, `vite.svg`). | Delete unused files to keep repo clean. |
| L5 | Technical | **`/admin` client-side `demoStore.ts` fallback:** Posts created in `/admin` on Vercel without a live backend only persist in that browser's `localStorage` — invisible to users and crawlers. | Deploy `server/index.js` + DB (with real auth & sitemap regeneration) or use a headless CMS (Sanity/Contentful/MDX). |
| I1 | Schema | **Google retired `FAQPage` rich results (May 7, 2026):** Existing `FAQPage` markup is valid JSON-LD (`Info` level, not an error), so it does not cause a penalty — however it no longer produces Google FAQ rich results, and we do not claim confirmed AI citation benefit. | Keep visible FAQ content for users; do not invest in new `FAQPage` schema expecting Google SERP features. |

---

## 5. Route-by-Route Built HTML Audit (All 15 Routes)

Every route below was checked directly with **`claude-seo/scripts/page_checks.py`** + HTML body similarity against `dist/index.html` (`difflib.SequenceMatcher`, `autojunk=False`):

| Route | URL Len | Title (chars) | Desc (chars) | Sim. to `/` | Canonical | `og:type` | `og:image` | JSON-LD Types | `page_checks.py` |
| --- | ---: | ---: | ---: | ---: | :---: | :---: | --- | --- | --- |
| `/` | 50 | 55 | 120 | — | self | `website` | `hero-studio.jpg` | `Org`, `WebSite`, `ProfService`, `FAQPage` | 0 findings |
| `/about` | 55 | 48 | 130 | **95.2%** | self | `website` | `hero-studio.jpg` | + `BreadcrumbList` | 0 findings |
| `/services` | 58 | 53 | 136 | **95.9%** | self | `website` | `hero-studio.jpg` | + `BreadcrumbList` | 0 findings |
| `/work` | 54 | 45 | **114** ⚠️ | **94.8%** | self | `website` | `hero-studio.jpg` | + `BreadcrumbList` | 0 findings |
| `/process` | 57 | 50 | **119** ⚠️ | **95.2%** | self | `website` | `hero-studio.jpg` | + `BreadcrumbList` | 0 findings |
| `/blogs` | 55 | 51 | 126 | **96.0%** | self | `website` | `hero-studio.jpg` | + `BreadcrumbList` | 0 findings |
| `/blogs/website-launch-is-only-the-beginning` | 92 | 54 | 127 | **95.1%** | self | `website` ⚠️ | `hero-studio.jpg` ⚠️ | + `BreadcrumbList`, `BlogPosting` | 0 findings |
| `/blogs/making-your-business-visible-in-ai-answers` | 98 | 54 | 122 | **94.8%** | self | `website` ⚠️ | `hero-studio.jpg` ⚠️ | + `BreadcrumbList`, `BlogPosting` | 0 findings |
| `/blogs/from-enquiry-to-customer` | 80 | 52 | **118** ⚠️ | **95.3%** | self | `website` ⚠️ | `hero-studio.jpg` ⚠️ | + `BreadcrumbList`, `BlogPosting` | 0 findings |
| `/blogs/design-systems-that-survive-handoff` | 91 | 55 | 122 | **95.7%** | self | `website` ⚠️ | `hero-studio.jpg` ⚠️ | + `BreadcrumbList`, `BlogPosting` | 0 findings |
| `/blogs/practical-ai-automation-without-black-box-risk` | **102** ⚠️ | 56 | **119** ⚠️ | **95.1%** | self | `website` ⚠️ | `hero-studio.jpg` ⚠️ | + `BreadcrumbList`, `BlogPosting` | **1 Low: `url-too-long`** |
| `/blogs/replacing-fragile-spreadsheets` | 86 | 49 | 120 | **95.3%** | self | `website` ⚠️ | `hero-studio.jpg` ⚠️ | + `BreadcrumbList`, `BlogPosting` | 0 findings |
| `/contact` | 57 | 46 | 120 | **95.5%** | self | `website` | `hero-studio.jpg` | + `BreadcrumbList` | 0 findings |
| `/privacy` | 57 | 46 | 124 | **95.7%** | self | `website` | `hero-studio.jpg` | + `BreadcrumbList` | 0 findings |
| `/terms` | 55 | 44 | 123 | **95.6%** | self | `website` | `hero-studio.jpg` | + `BreadcrumbList` | 0 findings |

- **Sitemap verification:** All **15 / 15** URLs in `public/sitemap.xml` exist in `dist/`.
- **Homepage `content_quality.py` (`.seo-fallback`):** `overall_quality: 87`, `filler_score: 0`, `ai_pattern_score: 0`, `information_density: 0.707`, `repetition_score: 8`, `580` tokens (`328` unique).

---

## 6. Blog Thin-Content Audit (`src/data/pixelarcData.ts`)

| Slug | Claimed Read Time | Actual Body Words | Target Min Words | Status |
| --- | :---: | ---: | ---: | --- |
| `/blogs/website-launch-is-only-the-beginning` | 5 min read | **71 words** | 900+ | Critical — Thin |
| `/blogs/making-your-business-visible-in-ai-answers` | 4 min read | **52 words** | 1,000+ | Critical — Thin |
| `/blogs/from-enquiry-to-customer` | 5 min read | **49 words** | 900+ | Critical — Thin |
| `/blogs/design-systems-that-survive-handoff` | 4 min read | **45 words** | 900+ | Critical — Thin |
| `/blogs/practical-ai-automation-without-black-box-risk` | 6 min read | **46 words** | 1,200+ | Critical — Thin |
| `/blogs/replacing-fragile-spreadsheets` | 5 min read | **41 words** | 900+ | Critical — Thin |

---

## 7. Image & Bundle Performance Audit

### Images (`public/images/` + `public/`)

| File | Dimensions | Size (KB) | Used? | Note |
| --- | :---: | ---: | :---: | --- |
| `hero-architecture.jpg` | 1152×864 | **241.7 KB** | **No** | Delete unused duplicate |
| `hero-studio.jpg` | 1344×756 | 158.3 KB | Yes (`og:image`, schema) | Prefer `1200×630` dedicated OG cover |
| `hero-architecture.webp` | 1152×864 | **157.2 KB** | Yes | Needs `480w`/`768w` `srcset` |
| `pod-review.jpg` | 1344×756 | **149.4 KB** | **No** | Delete unused duplicate |
| `hero-flatlay.jpg` | 1152×864 | **125.3 KB** | **No** | Delete unused duplicate |
| `hero-studio.webp` | 1344×756 | 106.6 KB | Yes (LCP) | Needs `srcset` for mobile |
| `pod-review.webp` | 1344×756 | 97.8 KB | Yes | Needs `srcset` |
| `brand-showcase.jpg` | 1344×756 | **78.2 KB** | **No** | Delete unused duplicate |
| `hero-flatlay.webp` | 1152×864 | 76.2 KB | Yes | Needs `srcset` |
| `studio-setup.jpg` | 1152×864 | **74.1 KB** | **No** | Delete unused duplicate |
| `brand-showcase.webp` | 1344×756 | 37.1 KB | Yes | Good |
| `studio-setup.webp` | 1152×864 | 33.0 KB | Yes | Good |
| `apple-touch-icon.png` | 180×180 | 0.9 KB | Yes | Missing `192×192` & `512×512` PWA icons |

- **Total wasted unused `.jpg` payload shipped to `dist/images/`:** **`668.7 KB`**

### JS & CSS Bundle (`dist/assets/`)

- **Critical initial JS loaded on `/`:** `react-vendor` (`249.7 KB`) + `motion-vendor` (`134.6 KB`) + `index` (`85.6 KB`) = **`469.9 KB` raw JS** + `index.css` (`65.5 KB`).
- **Lazy route chunks:** `AdminPage` (`54.1 KB`), `BranchedMenu` (`41.2 KB` + `3.9 KB` CSS), `ServicesPage` (`17.1 KB`), `BlogPage` (`15.0 KB`), `sanitizeHtml` (`13.5 KB`), `ContactPage` (`13.0 KB`), `WorkPage` (`12.1 KB`), `ProcessPage` (`9.5 KB`), `AboutPage` (`5.7 KB`), `PrivacyPage` (`3.5 KB`), `TermsPage` (`3.3 KB`), `rolldown-runtime` (`0.6 KB`).
- **Total `dist/assets/`:** **`728.1 KB` raw**.

---

## 8. AI Search Readiness (GEO + Agentic) & Off-Site Entity Audit

### AI Crawler Policy (`public/robots.txt`)

| Crawler / Signal | Current Policy | Issue |
| --- | --- | --- |
| `GPTBot` | `Allow: /` (Disallow `/admin`, `/api/`) | Receives 95% duplicate homepage text on inner routes |
| `OAI-SearchBot` | `Allow: /` | Same |
| `ClaudeBot` | `Allow: /` | Same |
| `PerplexityBot` | `Allow: /` | Same |
| `Google-Extended` | `Allow: /` | Same |
| `Content-Signal` | `search=yes, ai-input=yes, ai-train=no` | Contradicts `Allow: /` for training bots (`GPTBot`, `ClaudeBot`, `Google-Extended`) — align policy if you want `ai-train=no` enforced! |
| `/llms.txt` | Present (`35` lines) | Points to `.vercel.app` instead of `pixelarc.co.in`; contains wrong PIN `500081` & missing Cape Town street address |
| `/.well-known/ai-catalog.json` | Missing | Optional agent-discovery file not implemented |
| Markdown delivery (`Accept: text/markdown`) | Missing | Optional; true SSR HTML is higher priority |

> **Important note on `Content-Signal` vs `robots.txt`:** Declaring `ai-train=no` while explicitly putting `Allow: /` for `GPTBot` and `Google-Extended` sends mixed signals. Either allow training + citation, or keep search/citation bots (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`) allowed and disallow pure training bots if you intend `ai-train=no`.

### Search & Entity Grounding Check (WebSearch Proxy)

*Point-in-time directional snapshot (2026-12-23); AI answers vary by model, session, and location. Recheck date: **2027-01-22**.*

| Query Tested | Type | Appeared? | Domain Cited? | Sources Cited / Notes | Discrepancy / Risk |
| --- | --- | :---: | :---: | --- | --- |
| `"Pixel Arc Digital Innovations" Hyderabad` | Brand | Yes | Yes (`pixelarc.co.in`) | `pixelarc.co.in`, `quora.com` | Shows **`500084`** (`2nd Floor DHFL VC, Kondapur, Kothaguda`) — contradicts repo's `500081`! |
| `"Pixel Arc Digital Innovations" Cape Town` | Brand/Local | Yes | Yes (`pixelarc.co.in`) | `pixelarc.co.in`, `quora.com` | Shows **`D10 Montego Bay, Sandown Road Blouberg, Cape Town`** — missing in repo! |
| `"Pixel Arc Digital" OR "pixelarc.co.in" services AI agents GEO AEO` | Brand + Topic | Yes | Yes (`pixelarc.co.in`) | `pixelarc.co.in` | Strong coverage on live site; redesign repo hides services in JS tabs. |
| `"website-redesign-pixelarc-jfzs.vercel.app"` | Preview URL | Ambiguous | No | Generic gaming site summary | **Brand name collision** — "PixelArc" confused with a retro-futuristic playground! |
| `"Pixel Arc" "GrayMatter Technologies" OR "Forgent Global" OR "Pyramid Innovations"` | Ecosystem | Yes | Yes | `pixelarc.co.in`, `graymattertechnologies.co.in`, `pyramidinnovations.co.in` | Sister domains exist and are indexed — **not linked from redesign repo**. |
| `AI automation software engineering growth studio Hyderabad agency` | Category | **No** | **No** | Kode Studio, EnabledBrains, ServoSync, DestiX AI, Zyporix, BrainyGyes | Absent from competitive Hyderabad category shortlists. |
| `GEO AEO generative engine optimization agency Hyderabad India` | Category | **No** | **No** | AI Marketing Lab, Apexly, Purview Digital, Adexorb, Lemniscate Growth, Digimark | Absent despite offering GEO/AEO as a flagship capability. |

### Off-Site Entity Consistency Matrix

| Surface | URL / Source | Name Match | Address / NAP Match | Handle Match | Status / Action |
| --- | --- | :---: | :---: | :---: | --- |
| **Live Production Site** | `https://pixelarc.co.in/` | Exact | `500084` + Cape Town street address | `instagram.com/pixelarc` | Canonical baseline — confirm exact facts (`TO CONFIRM`) |
| **This Redesign Repo** | `PixalArc-Web` (`index.html`, `Footer.tsx`, `llms.txt`) | Exact | **`500081` (Mismatch)** + missing Cape Town street | **`instagram.com/pixelarcdigital/` (Mismatch)** | Fix immediately before cutover |
| **Instagram** | `instagram.com/pixelarc` vs `/pixelarcdigital/` | Split | Unverified | **Split** | Verify live handle; keep one active and redirect/remove the other |
| **LinkedIn** | `linkedin.com/company/pixel-arc-digital/` | Unverified live | Unverified | Unverified | Confirm HTTP 200, matching name, address, and `pixelarc.co.in` link |
| **YouTube / X / Facebook** | `@pixelarcdigital` / `/pixelarcdigital/` | Unverified live | Unverified | Unverified | Confirm active (no 404s) or remove dead links from `sameAs` |
| **Sister Companies** | `graymattertechnologies.co.in`, `pyramidinnovations.co.in` | Exact | Separate entities | Not linked in repo | Add reciprocal `subOrganization` / `memberOf` links + Forgent Global URL (`TO CONFIRM`) |

---

## 9. Keyword Opportunities & Question Matrix

*`data_source`: `WebSearch (zero-paid-tool fallback)`. Monthly search volume, difficulty score, and numeric positions are strictly `null` (unmeasured without GSC / DataForSEO / Google Ads Keyword Planner).*

| # | Target Keyword | Cluster | Intent | Est. Difficulty (SERP) | Opportunity | Vol. | Diff. | Current Ranking (WebSearch) | Recommended Action | Target URL |
| --- | --- | --- | --- | --- | --- | :---: | :---: | --- | --- | --- |
| 1 | `AI automation agency Hyderabad` | AI & Agents | Commercial | Medium | **High** | `null` | `null` | Not in top 10 (WebSearch) | New dedicated service page | `/services/ai-agents` |
| 2 | `AI agent development company India` | AI & Agents | Commercial | High | **High** | `null` | `null` | Not in top 10 (WebSearch) | Pillar + RAG case study | `/services/ai-agents` |
| 3 | `GEO agency Hyderabad` | GEO / AEO | Commercial | Low–Medium | **High** | `null` | `null` | Not in top 10 (WebSearch) | Dedicated GEO/AEO landing page | `/services/geo-aeo` |
| 4 | `AEO answer engine optimization India` | GEO / AEO | Commercial | Medium | **High** | `null` | `null` | Not in top 10 (WebSearch) | Service page + in-depth guide | `/services/geo-aeo` |
| 5 | `custom software engineering studio Hyderabad` | Engineering | Commercial | High | Medium | `null` | `null` | Not in top 10 (WebSearch) | Dedicated engineering page | `/services/software-engineering` |
| 6 | `WhatsApp CRM automation Hyderabad` | Revenue / CRM | Transactional | Low–Medium | **High** | `null` | `null` | Not in top 10 (WebSearch) | Dedicated CRM/WhatsApp page | `/services/crm-automation` |
| 7 | `SME ERP software development India` | Enterprise Ops | Commercial | Medium | Medium | `null` | `null` | Not in top 10 (WebSearch) | Dedicated ERP page + spreadsheet migration guide | `/services/enterprise-erp` |
| 8 | `school admissions CRM Hyderabad` | Education | Commercial | Low–Medium | **High** | `null` | `null` | Not in top 10 (WebSearch) | Vertical landing page | `/industries/education` |
| 9 | `hospital digital transformation India` | Healthcare | Commercial | Medium | Medium | `null` | `null` | Not in top 10 (WebSearch) | Vertical landing page | `/industries/healthcare` |
| 10 | `B2B manufacturing digital portal India` | Industrial | Commercial | Low–Medium | Medium | `null` | `null` | Not in top 10 (WebSearch) | Vertical landing page | `/industries/manufacturing` |
| 11 | `custom software studio Cape Town` | Geo / Dual-Hub | Commercial | High | Medium | `null` | `null` | Not in top 10 (WebSearch) | Cape Town hub page (real address) | `/locations/cape-town` |
| 12 | `how to make business visible in ChatGPT` | GEO / AEO | Informational | Medium | **High** | `null` | `null` | Not in top 10 (WebSearch) | Expand existing 52-word stub to 1,500+ words | `/blogs/making-your-business-visible-in-ai-answers` |
| 13 | `human in the loop AI automation guide` | AI & Agents | Informational | Low | **High** | `null` | `null` | Not in top 10 (WebSearch) | Expand 46-word stub to 1,200+ words | `/blogs/practical-ai-automation` |
| 14 | `replace Excel spreadsheets with ERP safely` | Enterprise Ops | Informational | Low | Medium | `null` | `null` | Not in top 10 (WebSearch) | Expand 41-word stub to 1,000+ words | `/blogs/replacing-fragile-spreadsheets` |
| 15 | `design system handoff to engineering` | Brand & Craft | Informational | Low–Medium | Medium | `null` | `null` | Not in top 10 (WebSearch) | Expand 45-word stub to 1,000+ words | `/blogs/design-systems-that-survive-handoff` |
| 16 | `lead routing from contact form to CRM` | Revenue / CRM | Informational | Low | **High** | `null` | `null` | Not in top 10 (WebSearch) | Expand 49-word stub to 1,000+ words | `/blogs/from-enquiry-to-customer` |

### Question-Mining Fallback (`live Google PAA box hidden in WebSearch`)

| Question | `source_type` | Intent | Funnel | Answered on Site? | Recommended Target |
| --- | --- | --- | --- | :---: | --- |
| What is the difference between GEO, AEO, and traditional SEO? | `inferred_question` | Informational | TOFU | Thin (52w) | `/blogs/making-your-business-visible-in-ai-answers` |
| How much does custom AI agent development cost in Hyderabad? | `inferred_question` | Commercial | MOFU/BOFU | No | `/services/ai-agents` |
| How do you connect WhatsApp Business API to a sales CRM? | `inferred_question` | Commercial | MOFU | No | `/services/crm-automation` |
| How do businesses migrate off Excel without stopping operations? | `inferred_question` | Informational | MOFU | Thin (41w) | `/blogs/replacing-fragile-spreadsheets` |
| Why do AI-built MVPs break in production? | `inferred_question` | Informational | TOFU | Short FAQ | `/blogs/website-launch-is-only-the-beginning` |

---

## 10. Competitor Snapshot & Content Gap Matrix

*Selected from top organic WebSearch overlap on Hyderabad AI automation, software engineering, and GEO/AEO queries:*

- **AI/Automation & Engineering Peers:** Kode Studio (`kodestudio.in`), EnabledBrains (`enabledbrains.com`), ServoSync (`servosync.in`)
- **GEO/AEO Peers in Hyderabad:** AI Marketing Lab (`aimarketinglab.in`), Apexly (`apexly.in`), Digimark Agency (`digimarkagency.com`)

| Dimension | `PixalArc-Web` (Current) | Hyderabad Competitors | Winner |
| --- | --- | --- | --- |
| Dedicated service landing pages | 1 JS-tabbed `/services` page | Separate URLs for AI agents, RAG, WhatsApp, GEO, AEO | Competitors |
| Long-form educational content | 6 stubs (41–71 words each) | In-depth guides, checklists, pricing/architecture breakdowns | Competitors |
| Industry landing pages | 12 industries trapped in JS tree | Dedicated sector pages (healthcare, real estate, edtech, pharma) | Competitors |
| Case studies & proof | 4 short cards, non-clickable, no metrics | Named outcomes, latency/conversion benchmarks, client proof | Competitors |
| Visual craft & brand identity | High (distinct Swiss editorial design) | Mostly standard agency templates | **Pixel Arc** |
| Ecosystem backing (4 companies) | Strong differentiator (unlinked) | Mostly solo boutique studios | **Pixel Arc** *(under-leveraged)* |
| True SSR/crawlable HTML | Fake hidden fallback (95% dup) | Standard server-rendered CMS/Next.js HTML | Competitors |

---

## 11. Relevant Google Search Updates (from `seo_updates.py`)

*Primary-source ledger `last_verified: 2026-11-30` (`freshness.stale: false`).*

| Date | Update | Relevance to `PixalArc-Web` |
| --- | --- | --- |
| **2026-11-27** | 404 error handling & sitemap clarifications | Directly flags **C4** (soft 404 catch-all `<Route path="*">` returning 200). |
| **2026-11-24** | December 2026 Core Update (pre-announced) | Prioritizes deeper understanding of complex questions — penalizes 41–71 word stub articles. |
| **2026-11-10** | November 2026 Core Update (completed Nov 24) | General quality & authority re-evaluation across all languages. |
| **2026-10-21** | "Control what you share with Google Search" updated | Covers `noindex`, `X-Robots-Tag`, `data-nosnippet` — directly relevant to **C1** (preview site) and **M9** (`/admin`). |
| **2026-05-15** | Generative AI optimization guide + spam policies | Confirms **existing SEO fundamentals** (real crawlable content, E-E-A-T, clean markup) govern AI Overviews/AI Mode; no special AI files required. |
| **2026-05-07** | **FAQ rich results retired** | Confirms **I1**: `FAQPage` no longer earns Google FAQ rich results on any site. |
| **2025-09-11** | QRG update (Sept 2025) | Added AI Overview rating examples — reinforces **H7** (need real author/company E-E-A-T proof). |

---

## 12. Ready-to-Paste Code Fixes

### Fix 1: Corrected Meta Descriptions (`>=120` chars for the 4 short pages)

| Route | Current (chars) | Proposed (chars) |
| --- | --- | --- |
| `/work` | 114 | `Explore Pixel Arc's selected client work across branding, platforms, and scalable digital systems built for 12 industries.` (`121` — even better: `Explore Pixel Arc's selected client work across branding, custom platforms, and scalable digital systems spanning 12 industries worldwide.` `138`) |
| `/process` | 119 | `See how our dedicated 5–6 person pods scope, pilot, build, launch, and continuously optimise your digital systems past day 365.` (`127`) |
| `/blogs/from-enquiry-to-customer` | 118 | `Discover where leads go cold between form fill and first call, and how connected CRM routing and WhatsApp flows close faster.` (`125`) |
| `/blogs/practical-ai-automation-without-black-box-risk` | 119 | `Learn how teams deploy human-in-the-loop document triage and private RAG lookup with strict data boundaries and real ROI.` (`121`) |

### Fix 2: Preview `X-Robots-Tag` & Security Headers (`vercel.json`)

```json
{
  "headers": [
    {
      "source": "/admin(.*)",
      "headers": [
        { "key": "X-Robots-Tag", "value": "noindex, nofollow" }
      ]
    },
    {
      "source": "/(.*)",
      "headers": [
        { "key": "Strict-Transport-Security", "value": "max-age=63072000; includeSubDomains; preload" },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" },
        { "key": "Content-Security-Policy", "value": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self';" }
      ]
    }
  ]
}
```

> **Preview deployment guard:** Set `X-Robots-Tag: noindex, nofollow` specifically on `*.vercel.app` (via Vercel environment / middleware or branch header) and serve `index, follow` **only** on `pixelarc.co.in`. Verify CSP in DevTools Console before finalizing!

### Fix 3: Verified-Facts Organization JSON-LD Template (For Production Cutover)

*(Double-check `TO CONFIRM` items before deploying live — never leave unverified handles or street lines.)*

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://pixelarc.co.in/#organization",
      "name": "Pixel Arc Digital Innovations",
      "alternateName": "Pixel Arc",
      "url": "https://pixelarc.co.in/",
      "logo": {
        "@type": "ImageObject",
        "url": "https://pixelarc.co.in/icon-512.png",
        "width": 512,
        "height": 512
      },
      "image": "https://pixelarc.co.in/images/og-cover.jpg",
      "description": "Pixel Arc connects AI agents, software engineering, branding, discovery (SEO, GEO, AEO), and revenue systems into one dedicated pod built for lasting scale.",
      "email": "hello@pixelarc.co.in",
      "telephone": "+917993338071",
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
      ],
      "subOrganization": [
        { "@type": "Organization", "name": "GrayMatter Technologies", "url": "https://graymattertechnologies.co.in/" },
        { "@type": "Organization", "name": "Pyramid Innovations", "url": "https://pyramidinnovations.co.in/" }
      ],
      "sameAs": [
        "https://www.linkedin.com/company/pixel-arc-digital/",
        "https://www.instagram.com/pixelarc/"
      ]
    }
  ]
}
```

> **`TO CONFIRM` before going live:**
> 1. Exact Hyderabad PIN (`500084` vs `500081`) & unit/floor line (`2nd Floor DHFL VC, Kondapur, Kothaguda`)
> 2. Exact Cape Town postal code & street line (`D10 Montego Bay, Sandown Road, Blouberg`)
> 3. Active official Instagram handle (`instagram.com/pixelarc` vs `instagram.com/pixelarcdigital/`) and whether YouTube, X, and Facebook handles are live (not 404)
> 4. Official website URL for Forgent Global
> 5. Named leadership/founder & blog author bios + approved client case study metrics

### Fix 4: Make Blog Cards Crawlable (`src/pages/BlogPage.tsx`)

Replace `<button type="button" onClick={() => openPost(post)}>` with:

```tsx
<Link
  to={`/blogs/${post.slug}`}
  className="w-full text-left no-underline flex flex-col sm:flex-row gap-6 items-start"
>
  {/* card image & text */}
</Link>
```

### Fix 5: Hero `fetchPriority` (`src/pages/HomePage.tsx`)

Keep `fetchPriority="high"` **only** on `HERO_MEDIA[0]` (the main center LCP image), and set `loading="eager"` without `fetchPriority="high"` on `HERO_MEDIA[1]` and `HERO_MEDIA[2]`.

---

## 13. Prioritized Action Plan

### Quick Wins (Days 1–7)

| Task | Priority | Surface | Effort | Unblocks / Depends On | Verify Check | Leading Indicator |
| --- | --- | --- | --- | --- | --- | --- |
| Add `X-Robots-Tag: noindex, nofollow` on `.vercel.app` & `/admin` | Critical | Hosting/DNS | Low | — | `curl -I` shows `X-Robots-Tag: noindex` | 0 `.vercel.app` URLs in Google `site:` |
| Reconcile NAP (`500084`, Cape Town address, `sameAs` handles) | Critical | Codebase & Off-Site | Low | `TO CONFIRM` list | Rich Results Test + live social HTTP 200 | Consistent citations across web |
| Replace `<button>` with `<Link to="/blogs/:slug">` | High | Codebase/CMS | Low | — | Inspect `/blogs` DOM for `<a href>` | Blog posts discovered via crawl |
| Wire `ContactPage.tsx` form to real API/email/webhook | High | Codebase/CMS | Medium | Email/CRM creds | Submit test enquiry & confirm inbox receipt | Real enquiries logged |
| Add real `404` page + fix unknown `/blogs/:slug` soft 404 | Critical | Codebase & Hosting | Low | — | `curl -w "%{http_code}"` returns `404` | 0 soft 404s in GSC |
| Disable blocking `PreloaderGate` on cold loads | Critical | Codebase/CMS | Low | — | Mobile PSI shows `#hero` painted on frame 1 | Mobile LCP drops ≤ 2.5s |
| Fix blog `og:type="article"`, `og:image`, `twitter:image`, `<title>` parity, & 4 short meta descriptions | High | Codebase/CMS | Low | — | OG debugger + `page_checks.py` | Improved social CTR |
| Remove 5 unused `.jpg` files (`668.7 KB`), `public/_headers`, `src/assets/` templates, `"KH Teka"` fallback | Medium | Codebase/CMS | Low | — | `dist/images/` shrinks by `668.7 KB` | Faster build & deploy |
| Add HSTS, CSP, `Permissions-Policy` in `vercel.json` | High | Hosting/DNS | Low | — | `securityheaders.com` grade `A` | Zero header warnings |
| Keep `fetchPriority="high"` on center hero image only; scope `FAQPage` off inner routes | Medium | Codebase/CMS | Low | — | PSI network waterfall + schema check | Faster hero LCP |

### Strategic Investments (Weeks 2–8)

| Task | Priority | Surface | Effort | Unblocks / Depends On | Verify Check | Leading Indicator |
| --- | --- | --- | --- | --- | --- | --- |
| Migrate to true SSG/SSR (eliminate 95% duplicate `.seo-fallback` HTML) | Critical | Codebase/CMS | High | Cutover to `pixelarc.co.in` | `<30%` HTML similarity across routes | Full content indexed by Google & AI bots |
| Expand 6 blog articles from 41–71w to 900–1,500+ words each | Critical | Codebase/CMS | High | Subject-matter input | Visible word count ≥ 900w | Non-brand impressions & citations |
| Launch 6 dedicated `/services/:slug` pages + top industry pages | High | Codebase/CMS | High | True SSG/SSR | Each keyword cluster mapped to 1 URL | Rankings for Hyderabad AI & GEO queries |
| Add `/work/:slug` case studies + named leadership/author E-E-A-T bios | High | Codebase/CMS | Medium | Client sign-off (`TO CONFIRM`) | Real `Person` schema & clickable case studies | Higher B2B conversion rate |
| Replace `html, body { overflow: hidden }` with native document scroll | Medium | Codebase/CMS | Medium | — | Anchor `#rights` scrolls properly | Better UX & mobile bar collapse |
| Responsive `srcset` (`480w`/`768w`/`1152w`) + `1200×630` OG cover + `192`/`512` PWA icons | Medium | Codebase/CMS | Medium | — | Smaller mobile image transfer | Lower mobile LCP |
| Connect `server/index.js` + DB (or headless CMS) for live blog publishing & auto-sitemap | Medium | Hosting & Codebase | Medium | Hosting decision | New post persists across browsers & hits `sitemap.xml` | Sustainable content cadence |

### 30-Day Recheck Protocol (Target Date: **2027-01-22**)

1. **Google Search Console:** Submit `https://pixelarc.co.in/sitemap.xml`, confirm **0 soft 404s**, **0 duplicate preview URLs indexed**, and inspect `/`, `/services`, and `/blogs/making-your-business-visible-in-ai-answers`.
2. **PageSpeed Insights (Mobile & Desktop):** Confirm **LCP ≤ 2.5s**, **INP ≤ 200ms**, **CLS ≤ 0.1** on live URLs (field CrUX once traffic accrues).
3. **Rich Results Test & `validator.schema.org`:** Confirm **0 errors**, verified `500084` / Cape Town address, no `FAQPage` on legal/article routes.
4. **Live HTTP Headers (`curl -I`):** Verify `200` on valid routes, `404` on `/nonexistent`, `X-Robots-Tag: noindex` on `.vercel.app` & `/admin`, HSTS + CSP + `nosniff` present.
5. **Re-run 6 WebSearch / Assistant Grounding Queries:** Track appearance on `AI automation agency Hyderabad`, `GEO agency Hyderabad`, and resolution of the `"PixelArc"` entity collision.

---

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Built by agricidaniel. Join the AI Marketing Hub community
🆓 Free  → https://www.skool.com/ai-marketing-hub
⚡ Pro   → https://www.skool.com/ai-marketing-hub-pro
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```
