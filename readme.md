# Sourabh Shintre — Immersive 3D Portfolio

An interactive developer portfolio built with **Angular 22** and **Three.js**, pre-rendered to static HTML for SEO, and deployed to GitHub Pages. A 3D developer workstation is the centrepiece and doubles as navigation: click an object to open a section. Everything stays readable as a normal scrolling page, on phones, and without WebGL.

**Live site:** https://sourabhshintre.github.io/Sourabh-Portfolio/

- Design docs: [Phase 1 · creative direction & architecture](docs/phase-1-creative-direction.md) · [Phase 2 · UI/UX spec](docs/phase-2-ui-ux.md)
- App source: [portfolio/](portfolio/)
- Deployment workflow: [.github/workflows/deploy.yml](.github/workflows/deploy.yml)

> **Status:** Phase 5 of 7 complete (all sections built). Phase 6, polish & optimisation, is next.

## Local development

Requires **Node.js 24.15+** (pinned in `portfolio/.nvmrc`).

```powershell
nvm use 24.16.0
cd portfolio
npm install
npm start          # http://localhost:4200
npm run lint
npm test           # unit tests (Vitest)
npm run build      # static site → portfolio/dist/sourabh-portfolio/browser
```

If the dev server stalls at "bundling dependencies", run `npx ng serve --prebundle=false`.

To build exactly as it will be served from GitHub Pages:

```powershell
$env:BASE_PATH = "/Sourabh-Portfolio"; npm run build
```

## Editing content

All copy lives in data and config files. Components contain no hard-coded résumé text.

| File (under `portfolio/src/app/core/`) | Controls |
| --- | --- |
| `data/portfolio.data.ts` | Profile, summary, experience, projects, skills, achievements, certifications, education |
| `config/site.config.ts` | Title, SEO description, social links, email, résumé path, portrait, contact-form delivery |
| `config/sections.config.ts` | Section order, eyebrows, titles, nav labels |
| `config/interactive-objects.config.ts` | Which 3D object opens which section, tooltips, hero camera |
| `config/avatar.config.ts` | The 3D avatar model and its animation/bone names |

Anything the résumé doesn't provide is written as `placeholder('…')`; the site hides those gracefully. Still to fill in:

- IEEE paper: title, venue, year, DOI link
- GitHub / demo links for Smart Notes and the Collaborative Code Editor
- Hackathon project link
- Verification links for the AWS, Oracle and Coursera credentials

### Updating the photo or résumé

Replace `portfolio/public/assets/images/portrait.jpg` or `portfolio/public/resume/Sourabh-Shintre-Resume.pdf` (keep the file names, or update `site.config.ts`).

### Adding the 3D avatar

Generate a rigged GLB from your photos (workflow in [Phase 1 §6](docs/phase-1-creative-direction.md#6-avatar-whats-real-and-whats-needed)), put it at `portfolio/public/assets/models/avatar.glb`, then set `modelUrl` and the clip/bone names in `avatar.config.ts`. No code changes needed.

## Where things live

```
portfolio/
  scripts/build.mjs               ← production build: ng build + 404.html, sitemap.xml, robots.txt, absolute URLs
  src/app/
    core/                         ← data, config, models, services (Signals), utils
    three-d/                      ← the 3D workstation (framework-free engine; Angular host in developer-scene/)
    features/                     ← hero + one component per portfolio section
    shared/                       ← navbar, info panel, cursor, load bar, section frame/heading, footer, directives
    pages/home/                   ← composes the one-page experience
    app.routes.server.ts          ← which routes are pre-rendered
  src/styles/                     ← design tokens, base, typography, shared building blocks
  public/                         ← portrait, résumé PDF, favicon, (later) 3D models
```

## How it works

- `npm run build` runs `scripts/build.mjs`: `ng build` with the right base path builds the client bundles and **pre-renders the home page to real HTML** (Angular static output, hydrated in the browser). The script then rewrites canonical, Open Graph and JSON-LD URLs to the live address and writes `404.html`, `sitemap.xml` and `robots.txt`.
- The pre-rendered HTML carries all the portfolio text, so search engines and link previews see real content. The 3D scene (three.js + GSAP) is a separate chunk loaded only after the page is idle.
- Unknown URLs get `404.html`, which boots the app; the router sends visitors home.
- Fonts (Geist, Geist Mono) are self-hosted, with no third-party requests.
- Accessibility: native `<dialog>` panel, keyboard-reachable 3D hotspots, `prefers-reduced-motion` support, and a **Lite mode** toggle in the footer that turns off 3D, the custom cursor and parallax.

## Deployment (GitHub Pages)

The workflow lints, tests, builds and deploys on every push to `main`. Pull requests are linted, tested and built but not deployed.

One-time setup: in the repository, go to **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.

The base path and site URL come from GitHub Pages automatically. The site is served at `https://sourabhshintre.github.io/Sourabh-Portfolio/`. If a custom domain is added later in **Settings → Pages**, re-run the workflow so links, canonical URLs and the sitemap pick it up.
