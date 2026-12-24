# Pixel Arc Digital Innovations (`pixelarc-recreation`) — Complete Wireframe, Animation & Architecture Blueprint

> **Scope:** Complete structural, wireframe, motion, and engineering documentation for `pixelarc-recreation`.  
> **Note on Visuals:** Per specification, **no color values or palettes** are included in this document. Surfaces are denoted structurally as **Primary Surface**, **Inverted Surface**, **Accent A**, and **Accent B**.

---

## 1. Tech Stack & Project Overview

| Layer | Technology |
| :--- | :--- |
| **Framework** | React 19 (`^19.3.1`) + TypeScript (`~7.1.2`) |
| **Build Tool** | Vite 8 (`^8.4.5`) with custom `nonBlockingCssPlugin` and manual vendor chunking (`react-vendor`, `motion-vendor`) |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite` `^4.3.5`) + custom CSS grid & fluid typography variables (`src/index.css`) |
| **Routing** | `react-router-dom` (`^7.18.8`) with `React.lazy` + `Suspense` route-level code splitting |
| **Motion & Scroll** | GSAP + ScrollTrigger (`^3.15.1`), Lenis smooth scroll (`^1.3.32`), CSS `grid-template-rows` accordions, Canvas 2D |
| **Icons** | `@hugeicons/react` + `@hugeicons/core-free-icons` |
| **Backend (Optional)** | Node.js HTTP server (`server/index.js`) on `127.0.0.1:3001` with SQLite (`server/db.js`), session auth (`server/auth.js`), HTML sanitization & validation (`server/validation.js`), plus automatic `localStorage` Demo Mode (`src/lib/demoStore.ts`) when deployed to static hosting |
| **Hosting & Caching** | Vercel (`vercel.json`) + `public/_headers` with immutable 1-year caching for `/assets/*`, `/images/*`, and media extensions |

---

## 2. What Has Been Built (Chronological Feature & Commit Log)

1. **`94c2643` — Initial Application Architecture:**
   - Full multi-page React SPA (`/`, `/about`, `/services`, `/work`, `/process`, `/blogs`, `/contact`, `/privacy`, `/terms`, `/admin`) wrapped in Lenis smooth scroll inside `#swup` and an offscreen-generated `FilmGrainCanvas`.
   - Custom Node.js + SQLite CMS backend (`server/`) for Admin authentication, blog CRUD, category management, and image uploads.
2. **`e75c8cb` — Dot-Origin Circular Iris Preloader Exit:**
   - `PreloaderGate` (`src/components/preloader/PreloaderGate.tsx`) renders the animated pixel logo sequence (`LogoAnimation.jsx`), measures the live coordinates of `[data-preloader-dot="true"]`, and expands a GSAP-driven `clip-path: circle(...)` iris reveal over the fixed stage with a matching expanding ring and subtle hero scale-settle (`1.05 -> 1`).
3. **`061cee9` — Mobile Navigation, Process Stacking Cards, Blog Pagination & Admin Template:**
   - Added responsive mobile hamburger drawer in `FixedHeader` (`Header.tsx`) with outside-click, `Escape`, and resize-to-desktop auto-close.
   - Added `ProcessPage` sticky stacking cards (`process-sticky-card`) with `gsap.matchMedia()` separating desktop and mobile parallax/scale physics.
   - Added `BlogPage` dynamic category filtering, pagination (`5 / 10 / 15` per page), and structured blog modal (Introduction, Subheadings, Conclusion, Gallery).
   - Added structured Admin blog editor (`BlogManagementPanel`, `RichTextEditor`, `BlogPreviewModal`, `CategoryManagementPanel`, `AdminManagementPanel`).
4. **`501a64c`, `08fa708`, `37d1773`, `41eaa79`, `ee6d4b2` — SEO, Performance, WebP & Static Hosting Hardening:**
   - Added `SeoMeta.tsx` for dynamic per-route `<title>`, `<meta name="description">`, canonical URLs, and OpenGraph tags.
   - Added `public/robots.txt`, `public/sitemap.xml`, `public/apple-touch-icon.png`, and `Schema.org ProfessionalService` (`hasOfferCatalog`) structured data in `index.html`.
   - Converted all hero/studio/work images in `public/images/` to `.webp` alongside compressed `.jpg` assets.
   - Added `nonBlockingCssPlugin` in `vite.config.ts` (preloads CSS and swaps `rel="stylesheet"` onload) and route-level `React.lazy` splitting in `App.tsx`.
   - Configured `vercel.json` SPA rewrites, security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`), and `Cache-Control` / `Expires` headers.
5. **`c3a643d` — Static Hosting Demo-Mode Fallback:**
   - Added `src/lib/demoStore.ts` and updated `src/lib/adminApi.ts` so `/admin` and `/blogs` seamlessly fall back to browser `localStorage` when no backend API is reachable.
6. **`7ff2bb6` — Explore Index Redesign, BranchedMenu Integration & Mobile Stacking Refinements:**
   - Redesigned `HomePage` Section 3 (`explore-section`) into a Swiss editorial typographic ledger index (`01`–`05`) with hover opacity dimming and bottom hairline sweeps.
   - Built `BranchedMenu.tsx` + `BranchedMenu.css` (dynamic SVG trunk & rounded elbow paths with `stroke-dashoffset` draw animation and gliding vertical active marker).
   - Integrated `BranchedMenu` + sticky editorial detail canvas across `ServicesPage` (5 Units / 15 Practices), `WorkPage` (4 Sector Groups / 12 Industries), and `ProcessPage` (3 Phases / 6 Engagement Steps).
   - Added mobile sticky stacking card deck (`service-mobile-card`) with depth-dimming scrims on `ServicesPage`.

*(Note: `src/components/ColorSweepSection.tsx`, `src/components/ServicesShowcase.tsx`, and `src/lib/flyThroughMotion.ts` currently exist in the workspace as empty 0-byte placeholder files.)*

---

## 3. Global Grid & Layout System (Wireframe Rules)

- **Grid Container (`.layout-grid`):**
  - **Mobile (`< 640px`):** `6` equal columns (`repeat(6, minmax(0, 1fr))`), gutter `4vw`, horizontal padding `max(7vw, env(safe-area-inset-left))`.
  - **Desktop (`>= 640px`):** `12` equal columns (`repeat(12, minmax(0, 1fr))`), gutter `1.3889vw`, horizontal padding `2.75vw`.
- **Fluid Typography Scale:**
  - `--text-small-size`: `clamp(15px, 3.8vw, 22px)` mobile / `1.6vw` desktop (weight `500`, tracking `-0.05em`).
  - `--text-medium-size`: `clamp(20px, 5.2vw, 30px)` mobile / `2.3vw` desktop (line-height `1`, tracking `-0.04em`).
  - `--text-body-size`: `clamp(15px, 3.8vw, 17px)` mobile / `1.2vw` desktop (line-height `1.45`).
  - `.extra-small-text`: `clamp(12px, 3vw, 13px)` mobile / `max(12px, 0.9vw)` desktop.
- **Scroll Architecture:**
  - `html, body, #root` are `height: 100%; overflow: hidden`.
  - `<main id="swup">` is the sole scroll container (`h-dvh w-full overflow-y-auto overflow-x-hidden`), driven by **Lenis** (`duration: 1.15`, `smoothWheel: true`) with hidden scrollbars.
  - Scroll resets to `0` on every route change.
- **Global Overlay Layers (`z-index` stack):**
  - `z-[9999]`: `FilmGrainCanvas` (`pointer-events-none`, fixed full-viewport noise tile).
  - `z-[510]` (during exit): `stageRef` clipped by circular iris.
  - `z-[200]`: `MusicPlayerPanel` (fixed right drawer, `w-full sm:w-[360px]`).
  - `z-[100]`: `FixedHeader` (fixed top bar).
  - `z-20`: `Footer` (pinned above overscroll).

---

## 4. Page-by-Page Wireframes

### 4.1 Global Shell (`AppShell`, `FixedHeader`, `MusicPlayerPanel`, `Footer`)

```text
+-----------------------------------------------------------------------------+
| [FixedHeader: fixed top, backdrop-blur, 12-col desktop / 6-col mobile]      |
|  [Col 1-3: "pixelarc" Link]  [Col 4-9: About, Services, Work, Process, Blogs]|
|                              [Col 10-12: MainButton "Talk to us" + ("m" hint)]
|  (Mobile <640px: Col 1-2 Wordmark | Col 3-6 MainButton + 44x44 Hamburger)   |
|  (Mobile Dropdown: #mobile-nav-menu animated grid-row drawer below header)  |
+-----------------------------------------------------------------------------+
|                                                                             |
|  <main id="swup" ref={mainRef}>  (Lenis Smooth Scroll Container)            |
|    <Suspense> -> Active Route Page                                          |
|    <Footer /> (Hidden on /admin)                                            |
|                                                                             |
+-----------------------------------------------------------------------------+

+-------------------------------------+   (Slide-over Drawer: MusicPlayerPanel)
| [eyebrow] studio player | 'esc'     |   Triggered by 'm' key or header hint.
| +---------------------------------+ |   data-lenis-prevent="" isolates scroll.
| | [35% sq] | Title / Artist       | |
| |          | [Progress Bar] 0:00  | |
| |  [Prev]   [Play/Pause]   [Next] | |
| +---------------------------------+ |
| Tracklist (scrollable list)         |
|  > 01 Track Title          duration |
|    02 Track Title          duration |
+-------------------------------------+

+-----------------------------------------------------------------------------+
| [Footer: Inverted Surface, container-type: inline-size]                     |
|  [Col 1-3: Wordmark + Tagline + SocialIcons]                                |
|  [Col 4-5: Navigation]  [Col 6-8: Capabilities]  [Col 9-10: Connect]        |
|  (Mobile <768px: Each column becomes a 44px accordion button + .faq-answer) |
|  [Col 11-12: MainButton "Talk to us"]                                       |
| --------------------------------------------------------------------------- |
|  [Col 1-4: Copyright]  [Col 5-7: "↑ back to top"]  [Col 8-12: Privacy/Terms]|
|  [Full-width Oversized Clipped Wordmark: font-size: calc(100cqw / (8*0.52))]|
+-----------------------------------------------------------------------------+
```

---

### 4.2 Home Page (`/`) — `HomePage.tsx`

1. **PreloaderGate** (mounts only when initial path is `/`): Fullscreen overlay -> `LogoAnimation.jsx` -> dot-origin circular iris reveal.
2. **Section 1: Hero (`#hero`, `min-h-100svh`, Primary Surface)**
```text
+-----------------------------------------------------------------------------+
|  [Col 1-12: Centered Giant H1 "pixelarc" (26vw mobile / 20vw desktop)]      |
|             (Each character wrapped in .hero-letter inline-block)           |
|                                                                             |
|       +------------+     +--------------------+     +------------+          |
|       | Card Left  |     |    Card Center     |     | Card Right |          |
|       | (4:3 tilt) |     |   (16:10 tilt)     |     | (4:3 tilt) |          |
|       +------------+     +--------------------+     +------------+          |
|                                                                             |
|  [Col 1-5: Value Prop Copy]              [Col 6-12: "Hyderabad · Cape Town"]|
+-----------------------------------------------------------------------------+
```
3. **Section 2: `ScrollMask` (`h-[160svh]` mobile / `h-[200svh]` desktop)**
```text
+-----------------------------------------------------------------------------+
|  Sticky 100svh Viewport                                                     |
|  +-----------------------------------------------------------------------+  |
|  |  Expanding Clip-Path Media Layer (/images/pod-review.webp)            |  |
|  |    [Intro Overlay - centered, fades out 0 -> 0.4 progress]            |  |
|  |    "the 365-day reality / Building in 3 days is easy..."              |  |
|  |                                                                       |  |
|  |    [End Overlay - bottom layout-grid, fades in 0.58 -> 0.90 progress] |  |
|  |    Col 1-7: "one front door / AI, software..." | Col 8-12: MainButton |  |
|  +-----------------------------------------------------------------------+  |
+-----------------------------------------------------------------------------+
```
4. **Section 3: Explore Index (`.explore-section`, Inverted Surface)**
```text
+-----------------------------------------------------------------------------+
|  Top Meta Bar: [Col 1-6: ■ explore pixelarc] | [Col 7-12: Build·Attract...] |
|  Editorial Lead: [Col 1-8: "Five disciplines..."] | [Col 9-12: Summary]     |
| --------------------------------------------------------------------------- |
|  01  | About    | Philosophy & 4-company ecosystem + meta    | [Explore ↗] |
|  02  | Services | 6 capabilities · 15 practices + meta       | [Explore ↗] |
|  03  | Work     | 12 industries · selected scope + meta      | [Explore ↗] |
|  04  | Process  | 5–6 person pods · day 365 + meta           | [Explore ↗] |
|  05  | Blogs    | Journal · AI, architecture & GEO + meta    | [Explore ↗] |
| --------------------------------------------------------------------------- |
|  Colophon: [01 — 05 Index]  |  [Hyderabad · Cape Town]  |  [Start a project]|
+-----------------------------------------------------------------------------+
```
5. **Section 4: Ecosystem + FAQ (`faqSectionRef`, Primary Surface)**
```text
+-----------------------------------------------------------------------------+
|  Header Split: [Col 1-4: Four companies] | [Col 5-12: "no siloed vendors"]  |
| --------------------------------------------------------------------------- |
|  [Col 1-4: ■ any questions?        ] | [Col 5-12: FAQ Accordion List]       |
|  [         Tilted Image (-4deg)    ] |  - Question 1                   [■]  |
|                                      |    (Expanded answer via .faq-answer) |
|                                      |  - Question 2                   [■]  |
+-----------------------------------------------------------------------------+
```
6. **Section 5: Pre-Footer CTA (`preFooterRef`, Inverted Surface, `min-h-[85svh] sm:min-h-[1080px]`)**
```text
+-----------------------------------------------------------------------------+
|  Full-bleed Background Image + Scrim                                        |
|  [Floating Prop Left: "AI · 365" (-8deg)]                                   |
|               [Col 3-10 Centered: Headline + MainButton "Talk to us"]       |
|                                   [Floating Prop Right: "SCALE" (+7deg)]    |
+-----------------------------------------------------------------------------+
```

---

### 4.3 About Page (`/about`) — `AboutPage.tsx`

- **Hero Split (Primary Surface):** Col 1–4 eyebrow (`about pixel arc`) + intro copy; Col 5–12 large H1.
- **Philosophy Band (Inverted Surface):** Col 1–5 studio photo (`4:3`); Col 7–12 3 left-bordered pillar blocks (*We love AI. Not blindly.*, *Built to convert*, *Partner, not supplier*) + `MainButton`.
- **Operating Rules (Primary Surface):** Eyebrow header + 4-column grid (`01`–`04`, `sm:col-span-3` each).
- **Ecosystem Grid (Primary Surface):** Top split (`The Ecosystem` | `Four companies. One front door.`) + 2×2 card grid (`sm:col-span-6` each).

---

### 4.4 Services Page (`/services`) — `ServicesPage.tsx`

1. **Page Header (Primary Surface):** `how may we help?` (left) | `6 capabilities · 15 practices` (right).
2. **Capabilities Stage (`#services-stage`):**
   - **Mobile (`< 640px`):** Sticky stacking cards (`.service-mobile-card`), alternating Inverted/Primary surfaces, containing Meta Bar (`01/06`), `16:9` image, Title, Tagline, Summary, and a depth-dimming scrim overlay.
   - **Desktop (`>= 640px`):** 3-column stage:
     - Col 1–3 (sticky `top-[28vh]`): Left flanking tilted photo (`-5deg`) + caption.
     - Col 4–9: Vertically stacked interactive capability titles (hover/click/scroll-spy selects active capability).
     - Col 10–12 (sticky `top-[28vh]`): Right flanking tilted photo (`+5deg`) + caption.
     - Bottom centered summary + `MainButton("Discuss a capability")`.
3. **Solutions Architecture (Inverted Surface):**
   - Section Header (`solutions architecture · 5 units` / `15 practices. One branched system.`).
   - 2-Column Split:
     - **Left (Col 1–5):** `BranchedMenu` (Units A–E, 15 practices).
     - **Right (Col 7–12, sticky `top-[8vw]`):** Editorial Detail Canvas showing unit label, `01 / 15` counter, oversized number + title, summary, Core Deliverables list, and `MainButton`. Unmounts when its parent unit is collapsed.

---

### 4.5 Work Page (`/work`) — `WorkPage.tsx`

1. **Editorial Split (Primary Surface):**
   - Top bar: `who we have built for` | `selected scope`.
   - Col 2–5: Stacked H1 (`built for impact / made for culture`).
   - Col 6–11: Numbered principles (`01.`–`04.`) + sign-off statement.
2. **3D Scroll-Linked Carousel (`.work-carousel`):**
   - `4` absolute-positioned `16:10` cards (`50vw` mobile / `35vw` desktop) inside `[perspective:1200px]` container, sweeping horizontally and rotating in 3D space as the user scrolls.
3. **12 Industries Served (Inverted Surface):**
   - Section Header (`12 industries · one digital mindset`).
   - 2-Column Split:
     - **Left (Col 1–5):** `BranchedMenu` (4 groups: Education & Health, Industrial & Supply Chain, Commerce & Hospitality, Business & Financial).
     - **Right (Col 7–12, sticky `top-[8vw]`):** Editorial Detail Canvas (Sector tag, `01 / 12` counter, summary, Typical Scope list, `MainButton`).

---

### 4.6 Process Page (`/process`) — `ProcessPage.tsx`

1. **Page Header (Inverted Surface):** `how we work` | `One pod. Connected from day one to day 365.`
2. **Sticky Stacking Cards (`PROCESS_STEPS`):**
   - Full-width `.process-row.process-sticky-card` cards sticking at `--process-top-mobile: calc(88px + idx * 18px)` and `--process-top-desktop: calc(15vh + idx * 24px)`.
   - Inside each card: Col 1–5 (oversized step number, title, description) | Col 6–12 (`16:9` image with `.process-img` parallax).
3. **6-Step Engagement Loop (Primary Surface):**
   - Section Header (`engagement flow · 6 steps`).
   - 2-Column Split:
     - **Left (Col 1–5):** `BranchedMenu` (Phases 01–03, Steps `01`–`06`, `defaultOpen={[0, 1]}`).
     - **Right (Col 7–12, sticky `top-[8vw]`):** Editorial Detail Canvas (Phase + cadence, `01 / 06` counter, summary, Key Outputs list, `MainButton`).

---

### 4.7 Blog / Insights Page (`/blogs`, `/insights`, `/blog`) — `BlogPage.tsx`

- **Hero Split (Primary Surface):** Eyebrow (`journal & insights`) + H1 (`Thinking on AI, engineering & growth.`).
- **Dynamic Category Filter Bar:** Pill buttons (`All` + dynamic categories from API or derived from posts). Resets page to `1` on change.
- **Paginated Article List (`ref={listingTopRef}`):**
  - Displays `5`, `10`, or `15` posts per page. Each row: thumbnail (`16:10`), category badge, date, read time, title, excerpt, and `Read article ->`.
  - Bottom pagination bar: Per-page selector (`5 / 10 / 15`), item range indicator, and smart ellipsis page buttons (`buildPageNumbers`).
- **Article Reader Modal:** Fullscreen/centered overlay (closes on `Escape` or backdrop click) rendering sanitized HTML (`sanitizeHtml.ts`) or structured `introduction`, `subheadings`, `images`, and `conclusion`.

---

### 4.8 Contact Page (`/contact`) — `ContactPage.tsx`

- **Hero Split (Primary Surface):** `Contact us` + reply SLA copy | `let's hear what you've got.`
- **Two-Column Sticky Split:**
  - **Left (Col 1–4, sticky `top-[7vw]`):** `connect` eyebrow, `SocialIcons`, phone/email, `4:3` studio image.
  - **Right (Col 5–12):** `contact form` with honeypot (`botcheck`), validation, and 3 logical groups:
    1. *About the job* (`topic`, `stage`, `timeline`, `location`)
    2. *Your details* (`name`, `company`, `email`, `companySite`, `CalendarPicker` widget)
    3. *Project brief* (`message` textarea + `MainButton` submit -> swaps to confirmation card).

---

### 4.9 Admin Portal (`/admin`) — `AdminPage.tsx` & `src/components/admin/*`

- **Auth Gate:** Checks `/api/auth/session` (or `demoStore` session). Renders `AdminLogin` if unauthenticated.
- **Authenticated Layout (Flex Row on `>= md`, Stacked on mobile):**
  - **Left (`AdminSidebar`):** Tab switcher (`blogs`, `categories`, `admins`) with live counts, active admin email, and Logout button.
  - **Right (Main Workspace):** Demo-mode notice banner (when static), toast feedback banner, and active panel:
    - `BlogManagementPanel`: Create/edit/delete blogs using `RichTextEditor` (structured intro, subheadings, conclusion, HTML, image upload) + `BlogPreviewModal` + `ConfirmDialog`.
    - `CategoryManagementPanel`: Create/rename/delete blog categories.
    - `AdminManagementPanel`: List/create/delete admin accounts.
- **Note:** Global `Footer` is hidden on `/admin`.

---

## 5. Complete Animation & Motion Inventory

All GSAP animations respect `window.matchMedia('(prefers-reduced-motion: reduce)')` and clean up via `gsap.context()` / `ScrollTrigger` listeners.

### 5.1 Preloader & Page Entry (`PreloaderGate.tsx` + `LogoAnimation.jsx`)
- **Logo Sequence:** Pixelated brand intro (`BackgroundParticles`, `BrandLogo`, `ParticleExplosion`, `PixelCharacter`, `PixelTrail`, `Reflection`) culminating in `[data-preloader-dot="true"]`.
- **Dot-Origin Circular Iris Exit:**
  1. Measures live bounding box center `(cx, cy)` and radius `startR` of `[data-preloader-dot="true"]`.
  2. Calculates `maxRadius = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy)) + 8` to guarantee full-viewport corner coverage.
  3. Fixes `#stage` (`z-index: 510`) with `clip-path: circle(0px at cx cy)`.
  4. Animates `irisState.r` from `0` to `maxRadius` over `1.2s` (`power4.inOut`), expanding both `stage.style.clipPath` and an outer iris-edge ring (`ringRef`), while `#hero` settles from `scale: 1.05` to `1` (`1.25s`, `power3.out`).

### 5.2 Global Smooth Scroll & Grain
- **Lenis (`App.tsx`):** Wraps `<main id="swup">` (`duration: 1.15`, `smoothWheel: true`), synced via `requestAnimationFrame`. `data-lenis-prevent=""` isolates inner scroll on `MusicPlayerPanel`.
- **FilmGrainCanvas (`FilmGrainCanvas.tsx`):** Generates a `128x128` offscreen `<canvas>` noise tile once on mount (`alpha: 5/255`) and tiles it via CSS `backgroundImage` (`bg-repeat`) on a `fixed inset-0 pointer-events-none z-[9999]` layer.

### 5.3 HomePage Animations (`HomePage.tsx` & `ScrollMask.tsx`)
- **Hero Stagger:** `.hero-letter` animates from `yPercent: 115, rotate: 5, opacity: 0` (`0.9s`, `stagger: 0.045`, `power4.out`).
- **Hero Cards Entrance & Idle Float:** `.hero-card` enters from `y: 70, scale: 0.86, opacity: 0` (`1s`, `stagger: 0.12`). Side cards float via `.hero-card-float-a` (`y: -10`, `3.2s`, `yoyo`, `repeat: -1`, `sine.inOut`) and center card via `.hero-card-float-b` (`y: 10`, `3.8s`, `yoyo`, `repeat: -1`).
- **Hero Scroll Parallax:** `.hero-cards-wrap` scrubs `y: -60` across `#hero` (`start: 'top top'`, `end: 'bottom top'`).
- **ScrollMask (`ScrollMask.tsx`):** Scroll-driven progress `[0..1]` across `160svh`/`200svh` sticky track:
  - `clipPath` interpolates from `inset(14% 20% 16% 20% round 26px)` (desktop) / `inset(18% 6% 20% 6% round 18px)` (mobile) to `inset(0% 0% 0% 0% round 0px)`.
  - Image scales from `1.12` -> `1.0`.
  - Intro text fades out (`progress 0 -> 0.4`); end-state CTA fades in & rises `24px -> 0` (`progress 0.58 -> 0.90`).
- **Explore Index (`explore-section`):**
  - GSAP `ScrollTrigger` entrance on `.explore-lead` (`y: 30, opacity: 0`) and `.explore-row-inner` (`y: 28, opacity: 0, stagger: 0.07`).
  - CSS hover choreography: hovering `.explore-index` dims sibling rows (`md:group-hover/index:opacity-35 md:hover:!opacity-100`), slides title right (`translate-x-2 sm:translate-x-4`), scales a `2px` bottom hairline (`scale-x-0 -> scale-x-100`, `500ms`), and reveals the `Explore ↗` button.
- **Pre-Footer Props:** `.prefooter-prop-left` scrubs `y: -70, rotate: 4`; `.prefooter-prop-right` scrubs `y: 65, rotate: -5`.

### 5.4 ServicesPage Animations (`ServicesPage.tsx`)
- **Desktop Scroll-Spy & Hover:** Tracks vertical center of `.service-item` elements relative to `48%` viewport height (paused while hovering), updating active capability.
- **Desktop Flanking Photo Swap:** `gsap.fromTo` on `leftImgRef` (`rotate: -9 -> -5, scale: 0.92 -> 1`) and `rightImgRef` (`rotate: 9 -> 5, scale: 0.92 -> 1`) over `0.45s` (`power3.out`).
- **Desktop Flanking Parallax:** `.service-parallax-left` scrubs `y: 45 -> -45`; `.service-parallax-right` scrubs `y: -45 -> 45`.
- **Mobile Stacking Deck (`max-width: 639px`):** Each `.service-mobile-card` sticks at `88px + idx * 10px`. As the next card enters (`top 90% -> top 18%`), the covered card scales down (`1 -> 0.93 + idx * 0.012`), its `.service-mobile-card-dim` scrim fades `0 -> 0.35`, and its image scrubs `yPercent: -5 -> 5`.

### 5.5 WorkPage Animations (`WorkPage.tsx`)
- **3D Scroll-Linked Carousel:** On scroll (`scrollTop / min(maxScroll, 1400)`), each of the 4 `.work-card` elements updates via `gsap.set` with `transformPerspective: 1200`, horizontal `x` (`vw`), depth `z` (`-Math.abs(...) * 140px`), `rotateY` (`-18deg` per offset), and `rotateZ` (`±3.5deg + sweep * 2`).

### 5.6 ProcessPage Animations (`ProcessPage.tsx`)
- **Sticky Stacking Cards:** `.process-row` cards stick at `88px + idx * 18px` (mobile) or `15vh + idx * 24px` (desktop).
- **Scrubbed Scale & Image Parallax:**
  - Desktop (`>= 768px`): `.process-img` scrubs `yPercent: -8 -> 8, scale: 1.16 -> 1.08`; covered `.process-card-inner` scales `1 -> 0.93`.
  - Mobile (`<= 767px`): `.process-img` scrubs `yPercent: -5 -> 5, scale: 1.1 -> 1.04`; covered `.process-card-inner` scales `1 -> 0.93 + idx * 0.015`.

### 5.7 `BranchedMenu` Interactive Tree (`BranchedMenu.tsx` + `BranchedMenu.css`)
- **Dynamic SVG Path Generation (`useLayoutEffect` + `ResizeObserver`):** Measures each child item's vertical midpoint and builds rounded SVG `<path>` elbows (`M` -> `V` -> `Q` -> `H`) from the vertical trunk.
- **Stroke Draw Animation:** `.branched-menu__reach` animates `stroke-dashoffset` (`drawDuration: 420ms`, `cubic-bezier(0.23, 1, 0.32, 1)`) from the top of the branch to the selected child item.
- **Gliding Section Marker:** `.branched-menu__marker` (`2px × 16px`) glides vertically (`top 220ms`) to align with the active section header when its group is open.
- **Accordion Fold:** `.branched-menu__body` uses CSS `grid-template-rows: 0fr -> 1fr` (`foldDuration: 320ms`).
- **Detail Panel Reveal:** `.practice-panel-enter` runs `@keyframes practiceFadeIn` (`opacity: 0 -> 1`, `translateY: 10px -> 0`).

### 5.8 Micro-Interactions (`src/index.css` & `Header.tsx`)
- **`.main-btn`:** Square icon morphs `border-radius: 0 -> 50%` on hover/active; dual-span label (`.main-btn__from`, `.main-btn__to`) performs a vertical text roll (`translateY(-100%)`, `320ms`) on pointer-fine hover.
- **`.faq-answer` & Footer Mobile Accordions:** Smooth `grid-template-rows: 0fr -> 1fr` (`340ms`), while `.eyebrow-sq` morphs from square to circle.
- **`.link-underline`:** `background-size: 0% 1px -> 100% 1px` (`250ms`) underline slide-in.
- **Mobile Nav Drawer (`Header.tsx`):** Hamburger bars morph to `×` (`rotate-45` / `opacity-0` / `-rotate-45`, `300ms`), paired with a `grid-rows-[0fr] -> grid-rows-[1fr]` dropdown reveal.
