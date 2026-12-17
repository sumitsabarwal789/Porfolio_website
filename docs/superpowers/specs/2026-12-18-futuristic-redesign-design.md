# Futuristic portfolio redesign — design

Status: approved 2026-12-18 (short design; approved as proposed in conversation)

## Intent

Redesign the whole portfolio (home, About, Contact, nav, footer) with the most
futuristic look possible, using motion graphics, 3D, Aceternity-style effects and
Astryx. The site exists to get Sumit hired by recruiters and clients (it already
says "Why hire me", "Want to hire me"), so the futuristic look must still read fast.

## Goals

- One coherent visual language across every page instead of a stack of unrelated
  effects.
- A memorable 3D/motion first impression.
- Projects, skills and the way to get in touch are findable in seconds.
- Smooth on phones and respectful of reduced-motion settings.

## Non-goals

- New backend features. The contact API (`/api/contactme`) keeps its behaviour.
- A CMS or content model; content stays in code.

## Anti-goals (a failure even if it technically works)

- A demo reel: effects that do not serve the one visual language.
- Text that is hard to read over effects, or content hidden behind animation.
- Stutter on mid-range phones; an intro that blocks people who came for content.

## Approaches considered

1. **Sci-fi interface (HUD)** — black, cyan grid lines, monospace labels, panels
   that boot up with scan lines. Distinctive; can feel cold.
2. **Deep space / spatial** — real 3D scene (particle sphere), frosted-glass
   panels over it, violet–cyan light. Most impressive; heaviest to build and run.
3. **Cyberpunk neon** — magenta/cyan, glitch text, code rain. Loud; tires the eye
   and reads gimmicky to recruiters.

**Picked: 2 with HUD details from 1.** Spatial 3D for the first impression,
interface labels and monospace for the engineer feel. 3 was dropped as working
against the hiring purpose.

## The design as the visitor meets it

- **Arrival (home hero):** a short intro, under ~1 s, shown once per session and
  skippable: the name types in while a 3D particle sphere assembles from scattered
  points and leans toward the cursor. Over it: name, role, one line, and two
  calls to action — "View projects" and "Hire me".
- **Nav:** floating glass bar with an "available for work" status dot.
- **Projects:** a large glass panel per project that tilts in 3D, with preview
  image, tech used as small tags, and links to the live site (and code where
  there is a public repo). Panels reveal on scroll.
- **Skills:** technologies as labelled points orbiting a core, grouped as
  frontend / backend / infrastructure. On phones: a plain grid.
- **About (real page, replacing the placeholder):** timeline of what Sumit has
  built and learned, plus the globe marking where he is based (India, open to
  remote).
- **Contact:** the form as a terminal-style panel, with a sending animation and a
  success message.
- **Everywhere:** one palette (near-black, cyan, violet), one display font plus a
  monospace for labels, one glow and motion timing.
- **Reduced motion and phones:** heavy 3D swaps to a still render or a light
  version; the intro is skipped for reduced motion.
- **Removed:** effects that do not fit — vortex hero, lamp heading, meteors,
  background boxes, wavy background. The joke `/onlyf` page and its footer link
  stay only if Sumit wants them (builder's call: keep the route, drop the footer
  link, pending his answer).

## Constraints (from the project)

- Next.js 14.1 App Router, React 19, Tailwind 3, framer-motion 11,
  three + @react-three/fiber 9 alpha + drei 10, cobe globe already in use.
- Astryx (`@astryxdesign/core`) needs React 19 (met) and its precompiled
  `astryx.css`; no StyleX compiler is needed to use its components, only for
  authoring StyleX source. Astryx's own rules (no raw layout boxes, no custom
  colours outside the theme) conflict with custom effects, so Astryx is used as
  the solid layer — form inputs, buttons, notifications — recoloured through a
  dark theme; effects and 3D stay in Tailwind/framer-motion/r3f.
- Astryx `reset.css` follows the OS colour scheme; the site is dark-only, so
  pin `color-scheme: dark`.
- Production is a Docker image (`Dockerfile.portfolio`, standalone output); the
  build must keep passing there.

## Left to the builder

- Exact fonts, colour values, glow and motion timings, within the stated palette.
- Particle-sphere implementation details (count, shader vs points material),
  within a phone performance budget.
- About-page copy: draft from the existing About text and tech lists, marked for
  Sumit to replace with his real timeline.
- Fixing obviously broken content met on the way (the Gmail `mailto:` link, the
  Google icon pointing at GitHub, the footer link to flowbite.com, © year).
