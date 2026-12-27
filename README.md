# Sumit Singh — portfolio

My portfolio site: projects with case studies, skills, and a contact form.
Live at https://my-porfolio-website-lilac-five.vercel.app

Built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS and the Astryx component library.

## What's in it

- **Case studies** at `/projects/<slug>`, generated from one content file.
- **3D hero ring and projects folder** in CSS transforms and hand-written spring maths, with no 3D library behind them.
- **Contact page** with liquid-chrome blobs drawn on a canvas, and a form that sends email through an API route.
- **Motion that adapts**: animations are reduced or turned off for people who ask for less motion, and pause off screen.
- **Light and dark modes** from one set of design tokens.

## Run it

Needs Node 20+ and pnpm.

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm test       # Vitest
pnpm lint
```

The contact form needs a `.env` file with `GMAIL_USER` and `GMAIL_PASS` (a Gmail app password).

With Docker:

```bash
docker compose up -d --build                      # http://localhost:3000
PORTFOLIO_PORT=3001 docker compose up -d --build  # or another port
```

## Where things live

| Path | What it holds |
| --- | --- |
| `src/content/site.ts` | All the words, links, projects and skills. Start here to change content. |
| `src/app/globals.css` | Colour tokens and the chrome finishes |
| `src/themes/portfolio` | The Astryx theme. Rebuild with `pnpm exec astryx theme build src/themes/portfolio/portfolioTheme.ts` |
| `src/components` | Page sections and shared parts |
