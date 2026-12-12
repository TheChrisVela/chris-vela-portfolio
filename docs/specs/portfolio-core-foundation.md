# **Portfolio Core Foundation — Spec**

* **Target Repository:** `chris-vela-portfolio`  
* **Target Path:** `docs/specs/portfolio-core-foundation.md`  
* **Status:** Ready for Agent  
* **Date:** 2026-12-12

# **1\. Objective & Scope**

Stand up the static, accessible, SEO-ready foundation for Chris Vela's personal portfolio website (`chris-vela-portfolio`) using **Astro**, **Tailwind CSS**, and **DaisyUI (`retro` theme customized to Palette 1: "The Stacks & Linocut")**.

The core concept combines classic Material Design "Quantum Paper" layered sheets with a vintage Library Card Catalog and a "Stacks & Loops" metaphor:

* **Above-the-fold Resume Catalog Card (Card 01):** Anyone clicking from a resume gets Chris's complete Staff Software Engineer identity, summary, key loop-compression metrics, career timeline, skills, and links immediately above the fold without scrolling or clicking away.  
* **Shared Content Collections:** A single typed Astro Content Collection layer (`src/content/`) powers all interaction spikes and production views so parallel prototype agents never duplicate or drift copy.  
* **Deterministic Meaningful Call Numbers:** Every catalog item uses a structured, human- and machine-meaningful call number derived from its real category, ISO date (plus Unix timestamp metadata), and slug—never fabricated library codes.  
* **Hosting Strategy:** Deploy as pure static HTML/CSS/JS to **GitHub Pages** for instant desktop \+ mobile preview URLs via GitHub Actions, structured cleanly so a future move to **Google Cloud** (Cloud Storage \+ CDN or Cloud Run, alongside VoxTally and KindredClip) requires zero rewrite of content or layouts.

## **Explicit Non-Goals (Out of Scope for This Spec)**

* Interactive card-stack / swipe / sticky-sheet motion mechanics (covered in `docs/specs/portfolio-card-interaction-spikes.md`).  
* Automated Google Drive / Golden Resume sync pipelines (parked as Draft in `docs/specs/content-sync-automation.md`).  
* Backend APIs, databases, CMS admin panels, or authentication.  
* Using any AI-generated illustrations in the built site HTML or public assets.  
* Publishing personal phone numbers or NDA-sensitive employer internals.

# **2\. Architecture & Data Contracts**

## **2.1 Technology Stack & Reuse Decisions**

* **Framework:** Astro (static output mode, zero client JS by default) with TypeScript strict mode.  
* **Styling:** Tailwind CSS \+ `@tailwindcss/typography` \+ DaisyUI (`retro` base theme overridden with custom CSS variables for Palette 1).  
* **Fonts:** Google Fonts (self-hosted via `@fontsource` or preconnected with `display=swap`):  
  * Headings & Material Card Titles: `Space Grotesk` or `IBM Plex Sans`  
  * Editorial Body & Catalog Notes: `IBM Plex Sans` \+ `EB Garamond` (optional accent)  
  * Call Numbers & Technical Metadata: `IBM Plex Mono` / `JetBrains Mono`  
* **Testing & Verification:** Vitest (unit tests for call-number derivation and Zod schema contracts) \+ Playwright \+ `@axe-core/playwright` (E2E, mobile/desktop viewports, WCAG AA accessibility, print-view checks).

## **2.2 Palette 1 Tokens ("The Stacks & Linocut")**

Map DaisyUI / CSS custom properties cleanly—zero neon, zero dark-mode clichés:

```
:root {
  --bg-desk: #EDE7DA;
  --surface-cardstock: #F6F2E8;
  --surface-elevated: #FAF7F0;
  --ink-primary: #1E2224;
  --ink-muted: #52585C;
  --accent-terracotta: #C44B2C;
  --accent-forest: #3E5C38;
  --accent-ochre: #D49B2A;
  --accent-night: #1C2E42;
  --border-hairline: #CFC6B4;
}
```

## **2.3 Deterministic Call Number Contract (`src/lib/callNumber.ts`)**

Call numbers MUST encode real, verifiable meaning and be generated/validated deterministically from item metadata:

* **Format:** `<DRAWER> <YYYY.MM[.DD]> .<CODE>`  
  * `DRAWER`:  
    * `CAT` — Main Resume Catalog Card  
    * `LOOP` — Project / Experience Loop Card  
    * `STK` — "The Stacks" Blog Essay Card  
    * `REC` — Borrower Record / About & Writing Philosophy  
  * `ISO Date`: Real date (`YYYY.MM` for career roles/loops, `YYYY.MM.DD` for published essays or catalog revision date).  
  * `CODE`: Uppercase alphanumeric slug (3–10 chars, e.g., `VELA`, `TRP-CI`, `TLK-MVP`, `PYP-SDK`, `META-85`, `VDI-01`).  
* **Companion Machine Metadata:** Every call number helper also computes and exposes `isoDate` (`YYYY-MM-DD`) and `unixEpoch` (seconds since 1970-01-01T00:00:00Z) so hovering or inspecting a card's call number (`title` / `aria-label` / `<time datetime="...">`) explains its real timestamp and meaning.  
* **Examples:**  
  * Main Catalog Card: `CAT 2026.12.12 .VELA` (epoch `1797033600`)  
  * T. Rowe Price Loop: `LOOP 2026.04 .TRP-CI`  
  * TalkMachine Loop: `LOOP 2024.10 .TLK-MVP`  
  * PayPal Loop: `LOOP 2020.08 .PYP-SDK`  
  * Meta / CodePath Loop: `LOOP 2022.04 .META-85`  
  * Stacks Essay 1: `STK 2026.12.12 .VDI-01`

## **2.4 Astro Content Collections & Zod Schemas (`src/content/config.ts`)**

```
import { defineCollection, z } from 'astro:content';

const CALL_NUMBER_REGEX = /^(CAT|LOOP|STK|REC) \d{4}\.\d{2}(\.\d{2})? \.[A-Z0-9-]{2,12}$/;
|---|---|
export const resumeProfileSchema = z.object({
  fullName: z.string(),
  catalogName: z.string(), // e.g. "VELA, CHRIS."
  headline: z.string(),
  location: z.string(),
  experienceYears: z.string(),
  callNumber: z.string().regex(CALL_NUMBER_REGEX),
  updatedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  summary: z.string().max(420),
  writingNote: z.string(), // e.g. "Human words. AI helps me code (and draft ADRs/TDRs)."
  links: z.object({
    email: z.string().email(),
    github: z.string().url(),
    linkedin: z.string().url(),
    resumePdfPath: z.string(),
  }),
  keyImpact: z.array(z.string()).min(3).max(5),
  experienceHighlights: z.array(z.object({
    company: z.string(),
    role: z.string(),
    period: z.string(),
  })),
  capabilities: z.array(z.string()).min(4).max(8),
});

export const loopCardSchema = z.object({
  order: z.number().int().positive(),
  callNumber: z.string().regex(CALL_NUMBER_REGEX),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  company: z.string(),
  role: z.string(),
  period: z.string(),
  title: z.string(),
  loopMetricBefore: z.string(),
  loopMetricAfter: z.string(),
  loopMetricLabel: z.string(),
  secondaryMetrics: z.array(z.string()).default([]),
  constraint: z.string(),
  intervention: z.string(),
  tighterLoop: z.string(),
  techStack: z.array(z.string()),
  diagramImage: z.object({
    src: z.string(),
    alt: z.string().min(10),
    isPlaceholder: z.boolean(),
    caption: z.string().optional(),
  }).optional(),
});

export const stacksPostSchema = z.object({
  order: z.number().int().positive(),
  callNumber: z.string().regex(CALL_NUMBER_REGEX),
  publishDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  title: z.string(),
  subtitle: z.string(),
  field: z.string(),
  circulationStatus: z.enum(['OPEN', 'DRAFT']).default('OPEN'),
  summary: z.string(),
  tags: z.array(z.string()),
  artwork: z.object({
    src: z.string(),
    alt: z.string().min(10),
    isPlaceholder: z.boolean(),
    artistName: z.string(),
    artistUrl: z.string().url().optional(),
    permissionVerified: z.boolean(),
  }).refine(
    (art) => art.isPlaceholder || art.permissionVerified === true,
    { message: 'Non-placeholder guest artwork must have permissionVerified: true' }
  ),
});
```

## **2.5 Repository Structure**

* `src/content/profile/chris-vela.json` — Canonical NDA-safe profile & above-the-fold resume catalog data.  
* `src/content/loops/*.md` — 4–5 NDA-safe project loop cards seeded from Chris Vela's Golden Resume (Neon).  
* `src/content/stacks/*.md` — 4 seed essays from Chris Vela's Blog Post Roadmap (Drawer 03: "The Stacks").  
* `src/lib/callNumber.ts` — Deterministic call-number formatter, parser, ISO/Unix converter, and validator.  
* `src/layouts/BaseLayout.astro` — Semantic HTML5 shell, SEO meta tags, OpenGraph, JSON-LD `Person` structured data, skip-to-content link, `@media print` resume stylesheet, and optional `noindex` prop for `/spike/*` routes.  
* `src/components/CatalogCard.astro` — Reusable above-the-fold Resume Catalog Card component shared across `/` and all `/spike/*` routes.  
* `src/components/PlaceholderPlate.astro` — Neutral, non-AI placeholder image wrapper (e.g., `https://placehold.co/800x450/EFE8D8/1E2224?text=...` or `https://picsum.photos/seed/.../800/450` with fallback `alt` and explicit "Placeholder Plate" caption) so zero AI-generated artwork is ever bundled into the site.  
* `.github/workflows/deploy.yml` — Runs unit tests, Astro static build, Playwright/axe verification, and deploys `dist/` to GitHub Pages.

# **3\. Functional Requirements & Edge Cases**

1. **Above-the-Fold Resume Completeness (No Clicks Required):**  
   * At standard desktop (`1440x900` and `1280x720`) and mobile (`390x844`) viewports, Card 01 (`CatalogCard.astro`) MUST render Chris Vela's name, headline, location (`Baltimore, MD · Open to Remote`), email (`thechrisvela@gmail.com`), GitHub (`https://github.com/TheChrisVela`), LinkedIn (`https://www.linkedin.com/in/thechrisvela/`), resume PDF link, summary, key loop-compression metrics, experience highlights, and core capabilities immediately on initial load without requiring JS execution.  
2. **Privacy & NDA-Safe Seed Content:**  
   * Public HTML MUST NOT include Chris Vela's personal phone number.  
   * Seed `src/content/loops/` using verified NDA-safe facts from the Golden Resume (Neon):  
     * **01 — T. Rowe Price (`LOOP 2026.04 .TRP-CI`):** Cut offshore onboarding Time to First Commit `4–6 wks -> 1 wk` (\~75% reduction) via Linux VDIs; built first automated CI pipeline (15–20m runs, Lint, SonarQube, R8, 80% coverage, cloud E2E across 300K+ installs, \~99.9%+ crash-free); shifted release cadence `4–6 wks -> 2-wk train`; MVVM to MVI/UDF \+ mobile design system \+ Spec-Driven Development enabling \~30 engineering teams; unblocked Plaid by inner-sourcing upstream microservices behind BFF.  
     * **02 — TalkMachine / Vela Apps (`LOOP 2024.10 .TLK-MVP`):** Compressed `1-month -> 1-week` AI-accelerated sprint to build low-level Android pause/resume audio recorder \+ WebSocket streaming \+ AI translation/summarization; took unreleased Capacitor app to production and migrated to native Kotlin & Jetpack Compose.  
     * **03 — PayPal (`LOOP 2020.08 .PYP-SDK`):** Doubled mobile checkout conversion `30% -> 60%` in 6 months; partnered with Uber, Instacart, and Under Armour to launch PayPal & Venmo Native Checkout SDKs; built greenfield GraphQL/Apollo Client SDK in `1 month`; cut new-hire Time to First Commit to `Day 1`.  
     * **04 — Meta via CodePath (`LOOP 2022.04 .META-85`):** Directed `85 engineering interns` and `5 TAs` at Meta University; owned end-to-end Android curriculum, technical mentorship, and career readiness.  
     * **05 — Earlier Craft (`LOOP 2014.06 .FOUNDATION`):** Leafly (1M+ installs Android app), Big Nerd Ranch (GE BLE/Wi-Fi smart device black-box integration, contributor to *Android Programming: The Big Nerd Ranch Guide*), Vonage/Nexmo (Developer Advocate & SDK Lead across Android, iOS, JS, Ruby), Groupon / OrderUp.  
   * Seed `src/content/stacks/` with 4 starter essay cards from the Blog Post Roadmap (`Cutting Offshore Android Onboarding from 6 Weeks to 1 Week Using Linux VDIs`, `Using Jira Cycle-Time Diagnostics Before Buying More AI`, `From 100% False-Positive Tests to Deterministic CI/CD for AI Agents`, `The Inner-Sourcing Playbook for Enterprise SDKs`).  
3. **Zero AI Art in Built Site:**  
   * Built HTML and `public/` MUST NOT bundle or reference any AI-generated illustrations.  
   * Until Chris adds real guest artist illustrations (with `permissionVerified: true`) or his own scanned pencil notebook diagrams, use standard neutral web placeholder images (e.g., `placehold.co` or `picsum.photos` deterministic seeded images with clear `alt` text and `isPlaceholder: true`).  
4. **Progressive Enhancement, Accessibility & Print:**  
   * Full content MUST be readable and crawlable with JavaScript disabled.  
   * All text/background combinations MUST meet WCAG 2.1 AA contrast (`>= 4.5:1` for body text, `>= 3:1` for large text and UI controls).  
   * Every page MUST include a visible-on-focus "Skip to main content" link, single `<h1>`, semantic landmarks (`<header>`, `<nav>`, `<main>`, `<article>`, `<footer>`), and valid `<time datetime="...">` elements.  
   * `@media print` stylesheet MUST hide decorative chrome/navigation buttons and format the catalog card and loop highlights cleanly onto a readable resume page.  
5. **SEO & Hosting Portability:**  
   * Include canonical `<link rel="canonical">`, meta description, OpenGraph tags, `robots.txt`, and `sitemap.xml` (excluding `/spike/*` routes via `noindex, nofollow`).  
   * Support GitHub Pages base-path configuration via `astro.config.mjs` (`site` and optional `base` env var) so switching later to a custom domain or Google Cloud Storage / Cloud Run requires changing only config env vars.

# **4\. Ordered TDD Implementation Slices**

## **Slice 1: Project Scaffold & Call Number Engine**

* **Red:** Write `tests/unit/callNumber.test.ts` testing:  
  * `formatCallNumber({ drawer: 'LOOP', isoDate: '2026-04-01', code: 'TRP-CI' })` returns `LOOP 2026.04 .TRP-CI`.  
  * `formatCallNumber({ drawer: 'STK', isoDate: '2026-12-12', code: 'VDI-01', includeDay: true })` returns `STK 2026.12.12 .VDI-01`.  
  * `parseCallNumber(...)` extracts drawer, ISO date, and deterministic UTC Unix epoch seconds.  
  * Invalid drawer codes, malformed dates, or lowercase/overlong slugs throw validation errors.  
* **Green:** Initialize Astro \+ TypeScript \+ Tailwind \+ DaisyUI (`retro` theme \+ Palette 1 tokens) and implement `src/lib/callNumber.ts`.  
* **Refactor:** Ensure zero external runtime dependencies in `src/lib/callNumber.ts`.  
* **Verify:** `npm run test:unit`

## **Slice 2: Typed Content Collections & Privacy/Artwork Guards**

* **Red:** Write `tests/unit/contentContracts.test.ts` asserting:  
  * All seeded entries in `src/content/profile/`, `src/content/loops/`, and `src/content/stacks/` pass Zod validation.  
  * No seeded content file contains Chris's personal phone number (US 10-digit phone pattern or `tel:` links).  
  * Every `stacks` entry with `isPlaceholder: false` fails validation unless `permissionVerified: true`.  
  * Every call number matches its entry's `startDate` / `publishDate` / `updatedDate`.  
* **Green:** Implement `src/content/config.ts` and seed `chris-vela.json`, 5 loop cards, and 4 Stacks essay cards using neutral placeholder image URLs (`isPlaceholder: true`).  
* **Verify:** `npm run test:unit && npm run build`

## **Slice 3: BaseLayout, CatalogCard, SEO, Print & Accessibility Invariants**

* **Red:** Write `tests/e2e/foundation.spec.ts` (Playwright \+ `@axe-core/playwright`) checking on both desktop (`1440x900`) and mobile (`390x844`):  
  * Root page `/` returns HTTP 200 and renders `VELA, CHRIS.`, headline, summary, links, and at least 3 key impact bullets above the fold without errors.  
  * Valid `application/ld+json` `Person` schema exists in `<head>`.  
  * Zero `axe` WCAG 2.1 AA violations.  
  * Page renders full readable content when Playwright runs with `javaScriptEnabled: false`.  
  * Print media emulation (`page.emulateMedia({ media: 'print' })`) hides interactive nav buttons and displays resume content cleanly.  
* **Green:** Implement `src/layouts/BaseLayout.astro`, `src/components/CatalogCard.astro`, `src/components/PlaceholderPlate.astro`, and default `src/pages/index.astro` (linking to the `/spike/*` comparison hub).  
* **Verify:** `npm run build && npm run test:e2e`

## **Slice 4: GitHub Pages CI/CD Workflow**

* **Red:** Verify local production build works cleanly with a non-root `BASE_PATH=/chris-vela-portfolio` env var so internal links and assets never break on GitHub Pages project URLs.  
* **Green:** Add `.github/workflows/deploy.yml` running `npm ci`, `npm run test:unit`, `npm run build`, `npm run test:e2e`, and deploying via `actions/deploy-pages`.  
* **Verify:** `BASE_PATH=/chris-vela-portfolio npm run build && npm run test:e2e`

# **5\. Acceptance Criteria & Verification**

- [ ] `npm run test:unit` passes all call-number, Zod schema, privacy (no phone number), and artwork-permission contract tests.  
- [ ] `npm run build` compiles static Astro output with zero TypeScript or schema errors, both at `/` and with `BASE_PATH=/chris-vela-portfolio`.  
- [ ] `npm run test:e2e` passes Playwright desktop (`1440x900`) and mobile (`390x844`) tests with zero WCAG 2.1 AA `axe` violations.  
- [ ] Disabling JavaScript still renders the full resume catalog card, loops, and Stacks essays semantically.  
- [ ] Zero AI-generated image files exist anywhere in the repository; all placeholder art uses neutral web placeholder plates with explicit `isPlaceholder: true`.  
- [ ] Every card displays a deterministic, meaningful call number whose tooltip/metadata exposes its real ISO date and Unix epoch.  
- [ ] GitHub Actions workflow builds, tests, and publishes cleanly to GitHub Pages.

