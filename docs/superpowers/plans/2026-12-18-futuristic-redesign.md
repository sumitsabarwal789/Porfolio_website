# Futuristic Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild every page of the portfolio in one "deep space + sci-fi interface" visual language: a 3D particle-sphere hero, glass project panels, a skills orbit, a real About page and a terminal-style contact form.

**Architecture:** Content moves into one typed module that every section reads. A design-token layer (CSS custom properties + Tailwind names + one Astryx theme) carries every colour, font and glow. Effects and 3D are client components that ask one hook (`useMotionTier`) how much motion the device should get. Astryx renders the form, buttons and notifications; Tailwind, framer-motion and react-three-fiber render everything else.

**Tech Stack:** Next.js 14.1 (App Router), React 19, Tailwind 3, framer-motion 11, three + @react-three/fiber 9 alpha + drei 10, cobe, @astryxdesign/core 0.7.28 + theme-neutral, next/font. New dev dependencies: vitest, @vitejs/plugin-react, jsdom, @testing-library/react, @testing-library/jest-dom, @testing-library/user-event.

**Spec:** `docs/superpowers/specs/2026-12-18-futuristic-redesign-design.md`

## Global Constraints

- One palette: near-black, cyan, violet. No colour, font or glow written as a literal in a page: everything goes through the tokens from Task 2.
- One display font plus one monospace font for labels (Task 2 picks: **Sora** and **JetBrains Mono** via `next/font/google`).
- One motion timing: the `--ease-out` and `--dur-*` tokens from Task 2.
- Reduced motion: no intro, no auto-rotation, no scroll-driven movement.
- Phones: the heavy 3D runs as the light version (`tier: "lite"`).
- The intro is under ~1 s, shown once per session, and skippable.
- `/api/contactme` keeps its request and response shape: `POST {name, email, message}` → `200 {message}` | `4xx/5xx {error}`.
- Dark-only site: `color-scheme: dark` on `<html>`.
- Astryx is used only for the form inputs, buttons and toasts. AGENTS.md's Astryx rules (no raw `<div>`, theme-only colours) apply to Astryx-rendered parts. The spec scopes Astryx to that layer, so effect markup stays in Tailwind.
- `pnpm build` and `docker compose build` must pass at the end of every task that touches runtime code.
- Use `cn` from `@/lib/utils` (16 of 20 importers). `@/utils/cn` is removed in Task 10.

## Review Focus

1. **No WebGL** (blocked GPU, old phone): the hero shows the CSS fallback orb with all text and buttons, with no blank area and no crash. Tested in Task 3 (`tier` is `"static"` when WebGL is missing) and Task 5 (`Hero` renders the fallback for `"static"`).
2. **Hydration:** hooks read `window`, `matchMedia` or `sessionStorage` only after mount; the first render returns the safe default. Tested in Task 3 (the first render returns `{tier: "static", isReady: false}`).
3. **Keyboard-only visitor:** Escape or the Skip button ends the intro, and focus lands on the page. Every nav link and CTA is reachable with a visible focus ring. Tested in Task 5 (Escape dismisses) and Task 4 (nav links are links inside `<nav>`).
4. **Contact failure** (API 500 or network error): an error toast appears and the typed message is kept. Tested in Task 9.
5. **Narrow screens (320 px) and long titles:** no horizontal scroll, and no text clipped inside glass panels. Checked in Task 10's 320 / 768 / 1440 px visual pass.

## UI checklist (ui-consistency, read 2026-12-18)

Pages against "portfolio page" (all four are App Router routes under `src/app`, rendered inside the one root layout). Reference: home (`src/app/page.tsx` → `LandingPage`), chosen as the page the others' shared pieces are imported into (level 7). Family: 3 members of 4 candidates in `src/` (home, about, contact; `/onlyf` removed as a joke page with no layout of its own). The spec gives the shape (level 2: "as asked"). The family gives what fills each role, except where the spec replaces it.

- [ ] page holder: the root layout (`src/app/layout.tsx`) wraps every page in nav + `<main>` + footer. Today, footer and section shells are written inside the home page only, 1 of 3, so there is no convention; the spec asks for "everywhere", so the footer moves into the layout.
- [ ] section frame: `.section-container` / `.section-grid` / `.section-top` / `.section-title-gap` (shared classes in `globals.css`, used in 5 files, by all 4 home sections). Kept as the layout rhythm. Values: Tailwind's 4 px scale (`px-5 sm:px-8 lg:px-10`, `gap-4 lg:gap-6`, `pt-16 md:pt-20 lg:pt-24`).
- [ ] section heading: today it's a gradient `bg-gradient-to-b from-neutral-50 to-neutral-400` written by hand (5 places in 4 files) as `<h1>`. That gives three `<h1>`s on home, with the hero as `<h2>`. **Proposal:** one shared `SectionHeading` (mono eyebrow + `<h2>`), and one `<h1>` per page (hero name on home, page title elsewhere).
- [ ] glass surface: no instance yet; the spec asks for glass panels on projects, nav, skills, about and contact. **Proposal:** one shared `GlassPanel`, so 5 places don't each write their own.
- [ ] project panel: the shared 3D tilt card (`CardContainer`/`CardBody`/`CardItem` from `components/ui/3d-card.tsx`, the only project card today) is kept for the tilt. Restyled through tokens.
- [ ] nav: a floating bar (`components/ui/floating-navbar.tsx`) in the root layout, rendering links. Rebuilt as `<nav>` with `<a>`/`Link` items plus the status dot (as asked). Its items fix "About → /#about", "Services → /#service" to the new routes and anchors.
- [ ] buttons/CTAs: no shared button in use (`components/ui/button.tsx` renders a hand-styled `<a>`, 1 use). Astryx `Button` with `href` for CTAs and for the form submit (spec: Astryx for buttons).
- [ ] form fields: hand-written `Label` + `Input` (shadcn) with `required`; the message uses a one-line `Input`. Replaced by Astryx `TextInput` / `TextArea` with `isRequired` and `status` (as asked). The submit stays disabled until all three are filled (kept from the reference).
- [ ] request feedback: react-toastify `toast.success/error` (1 of 1). Replaced by Astryx `useToast` (as asked); react-toastify is removed in Task 10.
- [ ] colour, type and spacing through the theme: today 120 palette literals across 25 files and no fonts loaded. All new code uses the Task 2 tokens only; nothing off the 4 px scale.
- [ ] not copied from home: the vortex, lamp, meteors, background boxes and wavy background; the hand-written gradient headings; hot-linked avatar images from third-party sites (bento); the "Fights Counter" code block; the flowbite.com footer link and the © 2025 year.

Search used for the counts above: `section-container|section-grid|section-top|section-title-gap`, `bg-gradient-to-b from-neutral-50 to-neutral-400`, `<h[1-6]`, `from "@/(lib/utils|utils/cn)"`, and the palette-literal pattern `(text|bg|border|from|via|to)-(neutral|slate|cyan|…)-\d+|#hex`, run over `src/`.

---

### Task 1: Test harness and typed site content

**Files:**
- Create: `vitest.config.mts`, `vitest.setup.ts`, `src/content/site.ts`, `src/content/__tests__/site.test.ts`
- Modify: `package.json` (devDependencies + `"test": "vitest run"`), `tsconfig.json` (add `"vitest/globals"` to `types` only if globals are enabled)

**Interfaces:**
- Produces (from `src/content/site.ts`):
  ```ts
  export type Project = { slug: string; title: string; summary: string; image: string; imageFit: "cover" | "contain"; tags: string[]; liveUrl: string; repoUrl?: string };
  export type SkillGroupId = "frontend" | "backend" | "infra";
  export type SkillGroup = { id: SkillGroupId; label: string; skills: string[] };
  export type TimelineEntry = { period: string; title: string; body: string; isDraft: boolean };
  export type SocialLink = { label: string; href: string; icon: "github" | "instagram" | "mail" };
  export type NavItem = { label: string; href: string };
  export const PROFILE: { name: string; role: string; tagline: string; location: string; isAvailable: boolean; email: string };
  export const PROJECTS: Project[]; export const SKILL_GROUPS: SkillGroup[];
  export const TIMELINE: TimelineEntry[]; export const SOCIAL_LINKS: SocialLink[]; export const NAV_ITEMS: NavItem[];
  ```
- Test setup: `vitest.setup.ts` imports `@testing-library/jest-dom/vitest` and stubs `window.matchMedia` (default `matches: false`). The config uses `environment: "jsdom"`, `plugins: [react()]`, and `resolve.alias {"@": "./src"}`.

- [ ] **Step 1: Install test tooling.** `pnpm add -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event`, then add the `test` script, the config and the setup file.
- [ ] **Step 2: Write the failing test** `src/content/__tests__/site.test.ts`:
  - `PROJECTS` has the 2 current projects: slugs `printmycase`, `docbook`. `liveUrl`s are `https://print-my-case.vercel.app/` and `https://docbook-frontend-bkvm.onrender.com`. Images are `/PMC.png` (`cover`) and `/DOC.jpg` (`contain`).
  - Every project has ≥ 1 tag, and every `liveUrl` starts with `https://`.
  - `SKILL_GROUPS` ids are exactly `["frontend","backend","infra"]`, and every skill from today's two bento lists appears in exactly one group (no duplicates across groups).
  - `SOCIAL_LINKS` mail entry `href` === `"mailto:sumitsabarwal7@gmail.com"`. No link points at `flowbite.com`, and the Google/mail icon no longer points at GitHub.
  - `NAV_ITEMS` hrefs === `["/", "/#projects", "/#skills", "/about", "/contact"]`.
  - Every `TIMELINE` entry with `isDraft: true` has a non-empty `body` (drafts are marked, never empty).
- [ ] **Step 3: Run it and check it fails.** `pnpm test` → FAIL: cannot resolve `@/content/site`.
- [ ] **Step 4: Write `src/content/site.ts`.** Project copy comes from today's `landingPage.tsx`, profile copy from `spotlightbg.tsx`, and skills from `bento.tsx`, grouped: frontend = HTML/CSS/JS, TypeScript, React, Redux, Zustand, Next.js, Tailwind CSS, Bootstrap, Aceternity, shadcn/ui, Flowbite; backend = MongoDB, PostgreSQL, MySQL, Zod, WebSockets, Redis, Pub/Sub, OpenAPI, WebRTC, gRPC, Kafka, Python/C++/Java (basics); infra = Docker, Kubernetes, CI/CD, Cloudflare Workers, Monorepo/Turborepo, Zapier. `TIMELINE`: 3–4 entries drafted from the About text, all `isDraft: true`. `PROFILE.location` = `"India · open to remote"`.
- [ ] **Step 5: Run the tests.** `pnpm test` → PASS.
- [ ] **Step 6: Commit.** `git add vitest.config.mts vitest.setup.ts src/content package.json pnpm-lock.yaml && git commit -m "Add test harness and typed site content"`

### Task 2: Design tokens, fonts, Astryx wiring and the page holder

**Files:**
- Modify: `src/app/globals.css` (replace the unused shadcn stone variables with the tokens below; keep the `.section-*` classes), `tailwind.config.ts` (add the token names; keep the shadcn colour block and its variables until Task 10, since old components still use `bg-background`/`border-border`), `src/app/layout.tsx`
- Create: `src/app/providers.tsx` (client: Astryx `Theme` + `LinkProvider` with Next `Link`), `src/theme/portfolio-theme.ts` (via `pnpm exec astryx theme add neutral`, then `defineTheme({ extends: <neutral> , … })` per `pnpm exec astryx docs author-a-theme`), `src/components/kit/GlassPanel.tsx`, `src/components/kit/SectionHeading.tsx`, `src/components/kit/__tests__/kit.test.tsx`

**Interfaces:**
- Produces, as CSS custom properties on `:root`, plus Tailwind names:
  | Token | Value | Tailwind name |
  |---|---|---|
  | `--c-void` | `#05060a` | `bg-void` |
  | `--c-surface` | `rgb(255 255 255 / 0.04)` | `bg-surface` |
  | `--c-line` | `rgb(255 255 255 / 0.10)` | `border-line` |
  | `--c-ink` | `#e8ecf5` | `text-ink` |
  | `--c-ink-muted` | `#8a93a6` | `text-ink-muted` |
  | `--c-signal` (cyan) | `#22d3ee` | `*-signal` |
  | `--c-pulse` (violet) | `#8b5cf6` | `*-pulse` |
  | `--glow-signal` | `0 0 24px rgb(34 211 238 / 0.35)` | `shadow-glow` |
  | `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | `ease-out-expo` |
  | `--dur-fast` / `--dur-base` / `--dur-slow` | `150ms` / `400ms` / `900ms` | `duration-fast/base/slow` |
  | fonts | Sora → `--font-display`; JetBrains Mono → `--font-mono` | `font-display`, `font-mono` |
- The Astryx theme maps its accent/primary to `--c-signal`, its surface to `--c-void` and its text to `--c-ink`, and is fixed to dark mode.
- `GlassPanel({ as = "div", className, children }: { as?: React.ElementType; className?: string; children: React.ReactNode })`: `bg-surface border border-line backdrop-blur-xl rounded-2xl`.
- `SectionHeading({ id, eyebrow, title }: { id?: string; eyebrow: string; title: string })` renders a mono eyebrow `<p>` plus `<h2 id={id}>` in `font-display`.
- `layout.tsx`: `<html lang="en" className={sora.variable + jetbrains.variable} style colour-scheme dark>`, `<body class="bg-void text-ink font-display">`, `<Providers><Nav/><main>{children}</main><Footer/></Providers>`. Nav and Footer are added in Task 4; until then, keep the old `FloatingNavDemo`. Metadata description: `"Sumit Singh — software engineer building full-stack web apps."`
- Imports `@astryxdesign/core/reset.css` then `@astryxdesign/core/astryx.css`, before `globals.css`.

- [ ] **Step 1: Write the failing test** `kit.test.tsx`: `SectionHeading` renders a heading of level 2 with the title text and the id; `GlassPanel as="section"` renders a `<section>` with its children.
- [ ] **Step 2: Run it.** `pnpm test src/components/kit` → FAIL: module not found.
- [ ] **Step 3: Implement** the tokens, the Tailwind mapping, the fonts, the Astryx theme + providers, `GlassPanel` and `SectionHeading`.
- [ ] **Step 4: Run the tests.** `pnpm test` → PASS. Then run `pnpm exec astryx doctor` and confirm the `core-stylesheets` and `themes` warnings are gone.
- [ ] **Step 5: Build.** `pnpm build` → exit 0.
- [ ] **Step 6: Commit.** `git commit -m "Add design tokens, fonts, Astryx theme and shared glass/heading pieces"`

### Task 3: Motion tier and once-per-session intro hooks

**Files:**
- Create: `src/hooks/useMotionTier.ts`, `src/hooks/useIntroOnce.ts`, `src/lib/sphere.ts`, `src/hooks/__tests__/hooks.test.tsx`, `src/lib/__tests__/sphere.test.ts`

**Interfaces:**
- `type MotionTier = "full" | "lite" | "static"`
- `useMotionTier(): { tier: MotionTier; isReady: boolean }`. The first render is `{tier: "static", isReady: false}`. After mount: `"static"` if `(prefers-reduced-motion: reduce)` matches or a WebGL context can't be created; `"lite"` if `(max-width: 767px)` matches or `navigator.hardwareConcurrency <= 4`; otherwise `"full"`. It updates when the reduced-motion query changes.
- `useIntroOnce(tier: MotionTier, isReady: boolean, key = "intro-seen"): { isShowing: boolean; dismiss: () => void }`. `isShowing` is true only when `isReady && tier !== "static"` and `sessionStorage[key]` is unset. `dismiss` sets `sessionStorage[key] = "1"`.
- `fibonacciSphere(count: number, radius: number): Float32Array`: `count * 3` floats, evenly spread over the sphere.

- [ ] **Step 1: Write the failing tests.**
  - `useMotionTier`: the first render returns `{tier:"static", isReady:false}` (Review Focus 2); reduced motion → `"static"`; `HTMLCanvasElement.prototype.getContext` returning null → `"static"` (Review Focus 1); max-width match → `"lite"`; otherwise `"full"`.
  - `useIntroOnce`: shows on first visit with `"full"`; does not show for `"static"`; does not show when the key is already set; after `dismiss()`, `isShowing` is false and `sessionStorage` has the key.
  - `fibonacciSphere(500, 2)`: length 1500; every point's length is 2 ± 1e-6; the mean of all points is within 0.05 of the origin.
- [ ] **Step 2: Run them.** `pnpm test src/hooks src/lib` → FAIL: modules missing.
- [ ] **Step 3: Implement** the three modules (golden-angle spiral for the sphere).
- [ ] **Step 4: Run them.** → PASS.
- [ ] **Step 5: Commit.** `git commit -m "Add motion-tier and intro-once hooks and sphere point generator"`

### Task 4: Nav and footer

**Files:**
- Create: `src/components/site/Nav.tsx`, `src/components/site/Footer.tsx`, `src/components/site/__tests__/site-chrome.test.tsx`
- Modify: `src/app/layout.tsx` (swap in `Nav` and `Footer`), `src/components/landingPage/landingPage.tsx` (drop its `<Footer />`, now in the layout); delete `src/components/Navbar.tsx` (the old `landingPage/footer/footer.tsx` goes in Task 10)

**Interfaces:**
- Consumes: `NAV_ITEMS`, `SOCIAL_LINKS`, `PROFILE` (Task 1); `GlassPanel` (Task 2).
- `Nav()`: a floating `GlassPanel as="nav" aria-label="Main"`, fixed at the top and centred. It holds the items as `next/link` links, the current route marked with `aria-current="page"`, and a pulsing `--c-signal` dot labelled "Available for work" when `PROFILE.isAvailable` is set. On < 640 px it collapses into a menu button (`aria-expanded`) that opens the same links.
- `Footer()`: `<footer>` with mono `© {current year} Sumit Singh` and `SOCIAL_LINKS` as icon links, each with an `aria-label`. External links get `rel="noopener noreferrer"`. No `/onlyf` link (spec: builder's call, pending Sumit's answer).

- [ ] **Step 1: Write the failing tests.** Nav renders a `navigation` landmark named "Main" containing 5 links with the `NAV_ITEMS` hrefs (Review Focus 3). The status text "Available for work" is present. Below 640 px (stub matchMedia), the menu button toggles `aria-expanded`. Footer shows the current year and has a link `mailto:sumitsabarwal7@gmail.com` and no link containing `onlyf` or `flowbite`.
- [ ] **Step 2: Run them.** → FAIL.
- [ ] **Step 3: Implement** and wire the nav and footer into the layout.
- [ ] **Step 4: Run them.** → PASS. Then `pnpm build` → exit 0.
- [ ] **Step 5: Commit.** `git commit -m "Rebuild nav and footer as glass site chrome"`

### Task 5: Hero with particle sphere and intro

**Files:**
- Create: `src/components/home/Hero.tsx`, `src/components/home/ParticleSphere.tsx`, `src/components/home/IntroOverlay.tsx`, `src/components/home/__tests__/hero.test.tsx`

**Interfaces:**
- Consumes: `useMotionTier`, `useIntroOnce`, `fibonacciSphere` (Task 3); `PROFILE` (Task 1); Astryx `Button`.
- `ParticleSphere({ tier }: { tier: "full" | "lite" })`: an r3f `<Canvas>` loaded with `next/dynamic(..., { ssr: false })`. Points count: 4000 (`full`) or 1200 (`lite`); `dpr` capped at 2 (full) or 1.5 (lite). The points assemble from random positions to `fibonacciSphere` over `--dur-slow`, then rotate slowly and tilt toward the pointer. Points are coloured on a cyan→violet gradient, with additive blending.
- `IntroOverlay({ name, onDone }: { name: string; onDone: () => void })`: a full-screen overlay where the name types in, and `onDone` fires after ≤ 1000 ms, on the Skip button, or on Escape. When it closes, focus goes to the hero `<h1>`.
- `Hero()`: `<section aria-labelledby="hero-title">` holding `<h1 id="hero-title">{PROFILE.name}</h1>`, the role in mono, the tagline, and two Astryx Buttons with `href`: "View projects" → `#projects` (primary) and "Hire me" → `/contact` (secondary). Behind them: `ParticleSphere` for `full`/`lite`, or a CSS radial-gradient orb (`signal`→`pulse` tokens) for `static` and before `isReady`.

- [ ] **Step 1: Write the failing tests.** With `next/dynamic` mocked to a stub: `"static"` tier renders the fallback orb (`data-testid="hero-fallback"`) and never the canvas stub (Review Focus 1). The `<h1>` holds the name. The CTA hrefs are `#projects` and `/contact`. The intro shows on first visit with `"full"`. Pressing Escape calls `onDone` and removes the overlay (Review Focus 3). The intro is absent for `"static"`.
- [ ] **Step 2: Run them.** → FAIL.
- [ ] **Step 3: Implement** the three components.
- [ ] **Step 4: Run them.** → PASS. Then `pnpm build` → exit 0.
- [ ] **Step 5: Commit.** `git commit -m "Add particle-sphere hero with skippable once-per-session intro"`

### Task 6: Projects section

**Files:**
- Create: `src/components/home/ProjectsSection.tsx`, `src/components/home/ProjectPanel.tsx`, `src/components/home/__tests__/projects.test.tsx`

**Interfaces:**
- Consumes: `PROJECTS`, `Project` (Task 1); `SectionHeading`, `GlassPanel` (Task 2); `CardContainer`/`CardBody`/`CardItem` (`@/components/ui/3d-card`); `useMotionTier` (tilt off for `"static"`).
- `ProjectsSection()`: `<section id="projects" className="section-container section-top">` with `SectionHeading eyebrow="01 / Work" title="Projects"` and a `.section-grid sm:grid-cols-2` of panels. Each panel reveals on scroll (framer-motion `whileInView`, `once: true`; no movement for `"static"`).
- `ProjectPanel({ project }: { project: Project })`: a tilt card holding an `<h3>` title, the summary, a `next/image` preview (`imageFit` → `object-cover` / `object-contain`), tags as mono chips, and links: "Live site" → `liveUrl`, plus "Code" → `repoUrl` only when it is set. Both use `target="_blank" rel="noopener noreferrer"`.

- [ ] **Step 1: Write the failing tests.** Two `<h3>`s with both titles. Each panel has a "Live site" link with the project's `liveUrl` and `rel` containing `noopener`. No "Code" link while `repoUrl` is undefined. A heading of level 2 says "Projects". The section id is `projects`.
- [ ] **Step 2: Run them.** → FAIL.
- [ ] **Step 3: Implement** the section and panels.
- [ ] **Step 4: Run them.** → PASS.
- [ ] **Step 5: Commit.** `git commit -m "Add glass project panels section"`

### Task 7: Skills orbit

**Files:**
- Create: `src/components/home/SkillsOrbit.tsx`, `src/components/home/__tests__/skills.test.tsx`

**Interfaces:**
- Consumes: `SKILL_GROUPS` (Task 1); `SectionHeading`, `GlassPanel` (Task 2); `useMotionTier`.
- `SkillsOrbit()`: `<section id="skills">` with `SectionHeading eyebrow="02 / Stack" title="Skills"`. From `md` up: three concentric rings (frontend inner, backend middle, infra outer) of skill chips around a glowing core, rotating with CSS animation; rotation stops on hover/focus and for `"static"`. Below `md`: a 3-column `GlassPanel` grid, one per group. The same `<ul>` per group is in the DOM in both layouts, so the text stays readable by assistive tech and search engines.

- [ ] **Step 1: Write the failing tests.** For each group, a list labelled with the group label contains every one of its skills. The total number of list items equals the sum of all group sizes (no skill dropped or doubled). For `"static"`, the ring element has no animation class.
- [ ] **Step 2: Run them.** → FAIL.
- [ ] **Step 3: Implement** the orbit.
- [ ] **Step 4: Run them.** → PASS.
- [ ] **Step 5: Commit.** `git commit -m "Add skills orbit grouped by frontend, backend and infra"`

### Task 8: Home page assembly and About page

**Files:**
- Modify: `src/app/page.tsx` (render `Hero`, `ProjectsSection`, `SkillsOrbit`), `src/app/about/page.tsx`
- Create: `src/components/about/Timeline.tsx`, `src/components/about/Globe.tsx` (moved from `landingPage/about/globe.tsx`, colours from tokens: base `--c-line`-ish grey, markers `--c-signal`, glow `--c-pulse`), `src/app/__tests__/pages.test.tsx`

**Interfaces:**
- Consumes: everything from Tasks 1–7.
- About page: one `<h1>About</h1>`, the profile paragraph, `Timeline({ entries }: { entries: TimelineEntry[] })` as an `<ol>` with a glowing vertical line. Entries reveal on scroll; a draft entry shows a small mono "draft" chip. The globe sits beside the timeline (stacked on phones), captioned with `PROFILE.location`. The globe is paused for `"static"`.
- Metadata per page: home `"Sumit Singh — Software Engineer"`, about `"About — Sumit Singh"`.

- [ ] **Step 1: Write the failing tests.** Home renders exactly one `<h1>` and the sections with ids `projects` and `skills`. About renders exactly one `<h1>` and an ordered list with `TIMELINE.length` items, and shows a "draft" marker on each draft entry.
- [ ] **Step 2: Run them.** → FAIL.
- [ ] **Step 3: Implement** the home assembly, the About page, the timeline and the globe move.
- [ ] **Step 4: Run them.** → PASS. Then `pnpm build` → exit 0.
- [ ] **Step 5: Commit.** `git commit -m "Assemble new home page and build real About page with timeline and globe"`

### Task 9: Contact terminal

**Files:**
- Create: `src/components/contact/ContactTerminal.tsx`, `src/components/contact/__tests__/contact.test.tsx`
- Modify: `src/app/contact/page.tsx`; delete `src/components/Form.tsx`

**Interfaces:**
- Consumes: Astryx `TextInput`, `TextArea`, `Button`, `useToast`; `GlassPanel` (Task 2); `PROFILE`.
- `ContactTerminal()`: a `GlassPanel` with a fake window bar (three dots + mono `~/contact`). It holds a `<form>` with `TextInput label="Name"`, `TextInput type="email" label="Email"` and `TextArea label="Message" rows={5}`, all `isRequired`, plus `Button type="submit" variant="primary" label="Send message" isLoading={sending}`, disabled until all three are non-empty. Submitting POSTs JSON to `/api/contactme`. On 200: info toast "Message sent — I'll reply soon.", and the fields clear. On non-200: error toast with the response's `error`, falling back to "Couldn't send your message. Try again or email me directly."; the fields are kept. On network failure: the same fallback toast, fields kept. The sending state shows a mono "transmitting…" line.
- Contact page: one `<h1>Contact</h1>`, a one-line intro, and the terminal centred over a faint grid of `--c-line`.

- [ ] **Step 1: Write the failing tests** (mock `fetch`; spy on the `useToast` show function via `vi.mock("@astryxdesign/core/Toast")`):
  - Submit is disabled with any field empty and enabled when all are filled.
  - A 200 response → fetch called once with method POST and body `{name, email, message}` → info toast → fields empty.
  - A 500 response with `{error: "SMTP down"}` → error toast with "SMTP down" → fields still hold the typed values (Review Focus 4).
  - `fetch` rejects → error toast with the fallback text → fields kept (Review Focus 4).
- [ ] **Step 2: Run them.** → FAIL.
- [ ] **Step 3: Implement** the terminal and the contact page.
- [ ] **Step 4: Run them.** → PASS.
- [ ] **Step 5: Commit.** `git commit -m "Rebuild contact form as Astryx terminal panel"`

### Task 10: Remove old effects, verify, and check the build

**Files:**
- Delete: every file no longer imported. Candidates: `components/landingPage/**` (including the old footer), `components/scroller.tsx`, `components/signup-form-demo.tsx`, and in `components/ui/`: vortex, lamp, meteors, background-boxes, background-beams, wavy-background, macbook-scroll, spotlight-new, Spotlight, bento-grid, code-block, typewriter-effect, floating-navbar, animated-tooltip, button, input, label. Also `src/utils/cn.ts`. Confirm each with a search for its import before deleting.
- Modify: `tailwind.config.ts` + `globals.css`: remove the shadcn colour block and its stone variables once nothing uses them (search `bg-background|text-foreground|border-border|-primary|-muted|-accent|-card|-popover|-destructive|ring-ring|border-input|chart-`). Also `components.json` if no shadcn component remains.
- Modify: `package.json`: remove `react-toastify`, `simplex-noise`, `react-syntax-highlighter` + its types, `mini-svg-data-uri`, `three-globe`, `@radix-ui/react-label`, but only those with no import left (`grep -r` each). Also: `next.config.mjs` adds `experimental.optimizePackageImports: ["@astryxdesign/core"]`; `remotePatterns` keeps only the image hosts still used.

- [ ] **Step 1: Delete and uninstall** the unused files and packages. Then `pnpm test && pnpm lint && pnpm build` → all exit 0.
- [ ] **Step 2: Production check.** `docker compose build` → "Image portfolio:latest Built". Then `PORTFOLIO_PORT=3001 docker compose up -d`, and `/`, `/about`, `/contact` each return 200. Leave it running for Step 3.
- [ ] **Step 3: Visual pass** (Review Focus 5). With the `run` skill / browser, load each page at 320, 768 and 1440 px wide. Check: no horizontal scroll; no clipped text in panels; the intro shows once per session and Skip/Escape work; with reduced motion emulated, there's no intro and nothing rotates; with WebGL disabled, the fallback orb shows. Screenshot each page at each width into the scratchpad.
- [ ] **Step 4: Run `ui-consistency:verifying`** against this plan's UI checklist; fix what it reports.
- [ ] **Step 5: Commit.** `git commit -m "Remove unused effect components and dependencies"`
