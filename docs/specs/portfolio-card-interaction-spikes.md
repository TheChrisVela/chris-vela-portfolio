# **Portfolio Card Interaction Spikes — Spec**

* **Target Repository:** `chris-vela-portfolio`  
* **Target Path:** `docs/specs/portfolio-card-interaction-spikes.md`  
* **Status:** Ready for Agent  
* **Date:** 2026-12-12  
* **Depends On:** `docs/specs/portfolio-core-foundation.md`

# **1\. Objective & Scope**

Build **three isolated, directly comparable interactive prototype routes** inside `chris-vela-portfolio` so Chris can test the tactile card-stack, library-drawer, and mobile swipe feel on real mobile and desktop hardware before committing to one production interaction model.

All three spikes MUST consume the exact same Astro Content Collections (profile, loops, stacks) and Palette 1 ("The Stacks & Linocut") design tokens from `portfolio-core-foundation.md`, and share a lightweight top Spike Switcher Bar so Chris can flip between all three on his phone from a single GitHub Pages preview URL.

The three spikes are intentionally decoupled into separate route/component directories so **up to 3 parallel coding agents** (e.g., Antigravity / Jules / Claude) can implement Spike A, Spike B, and Spike C concurrently on separate branches without merge conflicts.

## **The Three Interaction Spikes**

* **Spike A (`/spike/sticky-sheets` — Material Layered Sticky Sheets):** Pure CSS `position: sticky` vertical stack inspired by Material Design "Quantum Paper". Scrolling naturally glides each card up over the previous one while keeping resolved card headers (with call numbers) peeking and clickable at the top of the stack. Zero scrolljacking, near-zero JS.  
* **Spike B (`/spike/swiper-pack` — Booster-Pack Vertical Swipe Deck):** Reuses `Swiper.js` (`effect: "cards"` or vertical card-stack configuration) to deliver a tactile "opening a booster pack" draw-up interaction with touch swipe, keyboard arrow navigation, and explicit `↑ Draw Next Card` button fallback.  
* **Spike C (`/spike/catalog-drawer` — Library Card Drawer Horizontal Pop/Push):** Pure CSS horizontal stack using `scroll-snap-type: x mandatory` \+ `transform` peeking edges (left \= `RESOLVED`, right \= `ON THE STACK`), controlled by native horizontal swipe, keyboard left/right arrows, or `← Pop Left` / `Push Right →` buttons, inspired by pulling cards in a library catalog drawer and Magic: The Gathering's stack.

## **Explicit Non-Goals**

* Modifying shared schemas in `src/content/config.ts` or altering resume copy per spike.  
* Custom hand-rolled physics engines (reuse native CSS sticky/scroll-snap or `Swiper.js`).  
* Indexing spike routes in search engines (all `/spike/*` routes MUST emit `<meta name="robots" content="noindex, nofollow">`).  
* Bundling AI-generated illustrations (use `PlaceholderPlate.astro` neutral placeholder images only).

# **2\. Architecture & Data Contracts**

## **2.1 Parallel-Agent File Isolation Map**

To prevent file collisions when spawning parallel agents:

* **Shared (read-only during spikes, created in Foundation or Slice 0):**  
  * `src/components/SpikeSwitcher.astro` — Minimal top pill bar linking `/spike/sticky-sheets`, `/spike/swiper-pack`, and `/spike/catalog-drawer` with active indicator and a link back to `/`.  
  * `src/components/LoopCardContent.astro` — Reusable inner body for a Loop card (Call Number badge with ISO/Unix tooltip, Before → After metric compression header, Constraint → Intervention → Tighter Loop breakdown, tech tags, and optional placeholder diagram).  
  * `src/components/StacksDrawerContent.astro` — Reusable inner body for "Drawer 03: The Stacks" blog essay cards (Call Number, neutral `PlaceholderPlate` image, author/field/circulation metadata, summary, and human-written essay toggle/link).  
* **Spike A Owned Files (Agent A):**  
  * `src/pages/spike/sticky-sheets.astro`  
  * `src/components/spikes/sticky-sheets/*`  
  * `tests/e2e/spike-sticky-sheets.spec.ts`  
* **Spike B Owned Files (Agent B):**  
  * `src/pages/spike/swiper-pack.astro`  
  * `src/components/spikes/swiper-pack/*`  
  * `tests/e2e/spike-swiper-pack.spec.ts`  
* **Spike C Owned Files (Agent C):**  
  * `src/pages/spike/catalog-drawer.astro`  
  * `src/components/spikes/catalog-drawer/*`  
  * `tests/e2e/spike-catalog-drawer.spec.ts`

## **2.2 Shared Deck Sequence Contract**

Every spike MUST render the same ordered card sequence so comparisons are apples-to-apples:

1. **Card 01:** Above-the-fold Resume Catalog Card (`CatalogCard.astro`, `CAT 2026.12.12 .VELA`).  
2. **Cards 02–06:** Ordered Loop cards from `src/content/loops/` (`T. Rowe Price`, `TalkMachine`, `PayPal`, `Meta / CodePath`, `Earlier Craft`).  
3. **Card 07 (Drawer 03 — "The Stacks"):** The "weird blog section" catalog drawer featuring the 4 seed essays from `src/content/stacks/` with neutral placeholder plates, call numbers, and clickable essay expansion/navigation.  
4. **Card 08 (Borrower Record / About):** Concise colophon noting `"Human words. AI helps me code (and draft ADRs/TDRs)."` and links to GitHub, LinkedIn, Email, and Resume PDF.

# **3\. Functional Requirements & Edge Cases**

1. **Zero Scrolljacking & Native Reading Inside Long Cards:**  
   * Users MUST always be able to read every line of a tall card on a small mobile screen (`390x844`) without text clipping or fighting a wheel/touch hijack.  
   * In Spike B (`Swiper.js`), vertical swipe-to-advance MUST NOT trap normal internal card scrolling; include an explicit `↑ Draw Next Card` button and deck index dots/tabs so users can always advance cleanly on both mouse and touch devices.  
2. **Reduced Motion & No-JS Fallback (All Spikes):**  
   * When `prefers-reduced-motion: reduce` is active, disable animated card flies/rotations/springs and degrade to crisp, instant state switches or plain vertical stacked cards.  
   * When JavaScript is disabled, all 3 spike routes MUST still display all cards (Catalog Card, Loops, and The Stacks) in readable semantic DOM order.  
3. **Keyboard & Screen-Reader Accessibility:**  
   * Every spike MUST support full keyboard navigation (`Tab`, `Enter`/`Space` on buttons/headers, plus Arrow keys where appropriate) with visible focus rings.  
   * Active card transitions MUST NOT break `Ctrl+F` / browser find-in-page or trap focus inside off-screen cards (`inert` or `aria-hidden` managed cleanly on non-visible slides, or keep all cards naturally in flow as in Spike A).  
   * Zero `axe` WCAG 2.1 AA violations on every spike route at desktop (`1440x900`) and mobile (`390x844`).  
4. **Mobile Touch Targets & Layout Integrity:**  
   * All tap controls (`↑ Next Sheet`, `↑ Draw Next Card`, `← Pop Left`, `Push Right →`, peeking card headers, and `SpikeSwitcher` links) MUST be at least `44x44px` on mobile.  
   * Zero unintended horizontal page overflow (`document.documentElement.scrollWidth <= window.innerWidth`) at `390x844` on all three spikes.  
5. **SEO Guardrail on Prototype Routes:**  
   * All `/spike/*` pages MUST include `<meta name="robots" content="noindex, nofollow">` in `<head>`.

# **4\. Ordered TDD Implementation Slices**

## **Slice 0: Shared Spike Scaffolding (`SpikeSwitcher`, `LoopCardContent`, `StacksDrawerContent`)**

* **Red:** Write `tests/e2e/spike-shared.spec.ts` verifying `/` displays links to all 3 spikes and that shared content cards render meaningful call numbers with ISO/Unix tooltips and neutral placeholder plates.  
* **Green:** Build `src/components/SpikeSwitcher.astro`, `src/components/LoopCardContent.astro`, and `src/components/StacksDrawerContent.astro`.  
* **Verify:** `npm run build && npx playwright test tests/e2e/spike-shared.spec.ts`

## **Slice A (Parallel Agent A): Spike A — Material Layered Sticky Sheets (`/spike/sticky-sheets`)**

* **Red:** Write `tests/e2e/spike-sticky-sheets.spec.ts` verifying:  
  * Desktop (`1440x900`) and mobile (`390x844`) render Card 01 above the fold with zero horizontal overflow.  
  * Scrolling down causes Card 02 (`T. Rowe Price`) to layer cleanly while Card 01's call-number header remains visible/clickable at top (`position: sticky`).  
  * Clicking a peeking header scrolls smoothly back to that card; clicking `↑ Next Sheet` advances to the next card.  
  * Drawer 03 ("The Stacks") renders all 4 seed blog cards with neutral placeholder plates.  
  * Passes `axe` WCAG AA, `prefers-reduced-motion: reduce`, `noindex` meta tag, and `javaScriptEnabled: false`.  
* **Green:** Implement `src/pages/spike/sticky-sheets.astro` and `src/components/spikes/sticky-sheets/*` using pure CSS `position: sticky` with staggered top offsets (`calc(var(--stack-index) * 44px)`) and Material paper Z-axis shadows.  
* **Verify:** `npm run build && npx playwright test tests/e2e/spike-sticky-sheets.spec.ts`

## **Slice B (Parallel Agent B): Spike B — Booster-Pack Vertical Swipe Deck (`/spike/swiper-pack`)**

* **Red:** Write `tests/e2e/spike-swiper-pack.spec.ts` verifying:  
  * Desktop and mobile render Card 01 on top of peeking card edges below with zero horizontal overflow.  
  * Clicking `↑ Draw Next Card` (and pressing `ArrowDown` / `ArrowRight`) advances from Card 01 to Card 02 and updates the live deck counter (`02 / 08`).  
  * Clicking any card in the desktop Pack Index rail jumps directly to that card.  
  * Tall card content remains scrollable on mobile (`390x844`) without clipping.  
  * Passes `axe` WCAG AA, `prefers-reduced-motion: reduce`, `noindex` meta tag, and `javaScriptEnabled: false` fallback.  
* **Green:** Install `swiper` and implement `src/pages/spike/swiper-pack.astro` and `src/components/spikes/swiper-pack/*` using Swiper's built-in card-stack effect configured cleanly for touch \+ button \+ keyboard navigation.  
* **Verify:** `npm run build && npx playwright test tests/e2e/spike-swiper-pack.spec.ts`

## **Slice C (Parallel Agent C): Spike C — Library Card Drawer Horizontal Pop/Push (`/spike/catalog-drawer`)**

* **Red:** Write `tests/e2e/spike-catalog-drawer.spec.ts` verifying:  
  * Desktop and mobile render Card 01 centered with peeking `RESOLVED` (left) and `ON THE STACK` (right) card edges and zero page-level horizontal overflow.  
  * Clicking `Push Right →` / `← Pop Left` (or pressing `ArrowRight` / `ArrowLeft`) smoothly shifts cards horizontally using CSS `scroll-snap-type: x mandatory` and updates active card state (`aria-current="step"`).  
  * Drawer 03 ("The Stacks") opens cleanly inside the card track with neutral placeholder plates.  
  * Passes `axe` WCAG AA, `prefers-reduced-motion: reduce`, `noindex` meta tag, and `javaScriptEnabled: false`.  
* **Green:** Implement `src/pages/spike/catalog-drawer.astro` and `src/components/spikes/catalog-drawer/*` using native CSS horizontal scroll-snap \+ subtle CSS scale/elevation transitions.  
* **Verify:** `npm run build && npx playwright test tests/e2e/spike-catalog-drawer.spec.ts`

# **5\. Acceptance Criteria & Verification**

- [ ] All three spike routes (`/spike/sticky-sheets`, `/spike/swiper-pack`, `/spike/catalog-drawer`) render from the exact same `src/content/` collections with zero duplicated resume/blog copy.  
- [ ] `SpikeSwitcher.astro` allows seamless one-tap switching between all 3 spikes on mobile and desktop from the live GitHub Pages preview URL.  
- [ ] `npm run test:e2e` passes all 3 spike test suites at `1440x900` and `390x844` with zero `axe` WCAG 2.1 AA violations and zero horizontal page overflow.  
- [ ] Every spike degrades cleanly under `prefers-reduced-motion: reduce` and `javaScriptEnabled: false`.  
- [ ] Every `/spike/*` route includes `<meta name="robots" content="noindex, nofollow">` and uses only neutral placeholder images (zero AI art).  
- [ ] After Chris tests all three on his phone and laptop, the winning spike can be promoted to `/` by swapping a single Astro import while deleting the unused `/spike/*` folders.

