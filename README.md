# Sarvesh Dabke Portfolio

Personal portfolio for Sarvesh Dabke featuring a graphic design side (brand identity, packaging, posters, logomarks, and one web UI concept documented across six design stages) and an isolated developer workspace side (six software projects explained in six engineering parts).

## Screenshots

| Home Hero Desk | Work Index |
|---|---|
| ![Home hero desk showing display title and draggable poster cards](readme-assets/home-hero.webp) | ![Work archive listing all six design projects on a dark paper ink palette](readme-assets/work-index.webp) |

| Design Case Study (Slice Society) | About Page & Binary Portrait |
|---|---|
| ![Slice Society six-stage design case study with sticky stage navigation](readme-assets/slice-society-case-study.webp) | ![About page displaying interactive binary portrait loupe and verified education facts](readme-assets/about-portrait.webp) |

| Developer Workspace (`README.md`) | Developer Project (`PhishGuard AI`) |
|---|---|
| ![Developer workspace dark editor layout listing six synced GitHub projects](readme-assets/dev-workspace.webp) | ![PhishGuard AI engineering breakdown with uncropped interface screenshots](readme-assets/dev-project.webp) |

| Site Map & Navigation Flow |
|---|
| ![Interactive site map connecting design and developer routes across the portal edge](readme-assets/site-map.webp) |

## What Is In It

- **Design side (`/`):** Full-bleed colour shifts across home paper (`#EEE7D7`), citrus orange, forest green, crimson, dark streetwear, and signal orange (`#FF4F12`). Every artwork asset displays with `object-fit: contain` at native proportions.
- **Six-stage design articles & 28 item notes:** Each design case study in [`content/process/`](content/process) documents six stages alongside derived visual analysis grids and individual artwork note panels (`ItemNotesPanel`).
- **First-load signature splash (`Splash.jsx`):** Plays for ~5.0 s on a cold browser session using pre-generated vector signature paths ([`app/src/assets/signature.js`](app/src/assets/signature.js)), rounded-square tool tiles (`Photoshop`, `Figma`, `React`, `HTML`), and static WebP portrait crossfades. Returning visits within 7 days replay in ~1.6 s, `prefers-reduced-motion` shows ~0.8 s, `Skip · Esc` exits immediately, and `?splash=off` disables it for automated checks.
- **Developer workspace (`/dev/*`):** Lazy-loaded code-editor UI isolated from design pages so zero dev CSS, fonts, or chunks download until requested. Includes explorer tree, open tabs, `Ctrl+K` command palette, command terminal, `about.md`, `contact.md`, and six project pages from [`app/src/data/devProjects.json`](app/src/data/devProjects.json).
- **Portal transition (`PortalOverlay.jsx`):** A 2.4 s warm spiral-galaxy warp with counter-rotating rims connects the design and developer sides, supports `Esc` skip and browser history restoration, and reduces to a 200 ms fade under reduced motion.
- **Interactive binary portrait (`BinaryPortrait.jsx`):** Draws Sarvesh Dabke in ASCII `0` and `1` characters with a circular reveal loupe on hover or touch, hold-to-develop, and an accessible photo toggle.
- **Site map & tools dock:** Visual journey map at `/site-map`, keyboard-accessible diagnostic grid overlay (`G`), print contrast mode (`P`), and hover preview stack across project rows.

## Tech Stack

| Layer | Package / Tool | Purpose |
|---|---|---|
| UI Framework | `react` (`19.3.1`), `react-dom` | Component rendering |
| Routing | `react-router-dom` (`7.18.7`) | Client navigation and lazy `/dev/*` isolation |
| Styling | `tailwindcss` (`4.3.5`), `@tailwindcss/vite` | Utility classes and CSS theme tokens |
| Animation & Scroll | `gsap` (`3.15.1`), `motion` (`14.14.0`), `lenis` (`1.3.29`) | Splash sequence, drag cards, smooth scroll |
| Bundled Typography | `@fontsource-variable/*`, `@fontsource/*` (OFL-1.1) | Self-hosted Anybody, Hanken Grotesk, JetBrains Mono, IBM Plex Mono, Poppins |
| Build Tooling | `vite` (`8.4.0`), `sharp`, `opentype.js`, `oxlint` | Production builds, asset preparation, linting |

## Getting Started

Check the required Node runtime in [`.nvmrc`](.nvmrc) (`v22.23.2`, minimum `>= 20.0.0`):

```bash
npm --prefix app ci
npm --prefix app run dev
```

Build and preview the production bundle locally:

```bash
npm --prefix app run build
npm --prefix app run preview
```

## Project Structure

```text
.
├── .github/workflows/ci.yml   # CI check running npm ci, validate, build, and secret scan
├── content/process/           # Six-stage design case studies and 28 item notes JSON
├── readme-assets/             # Optimized WebP screenshots embedded in this README
├── scripts/
│   ├── make-readme-assets.mjs # Captures and compresses README screenshots via Vite preview
│   └── secret-scan.mjs        # Checks tracked files and history for excluded paths or patterns
├── app/
│   ├── public/                # Committed WebP & SVG media (work/, dev/, about/, splash/)
│   ├── scripts/               # Validation, copy lint, accessibility, and build helpers
│   ├── src/
│   │   ├── assets/            # Pre-extracted signature vector paths (signature.js)
│   │   ├── components/        # Layout, splash, portal, article, portrait, and UI blocks
│   │   ├── data/              # content.js, devProjects.json, manifest.json, routeMeta.js
│   │   ├── dev/               # Lazy-loaded developer workspace (/dev/*)
│   │   ├── pages/             # Design pages and individual case studies
│   │   └── styles/            # Design tokens (tokens.css) and typography configuration
│   ├── index.html
│   ├── package.json
│   ├── vercel.json            # SPA catch-all rewrite rules
│   └── vite.config.js
├── LICENSE                    # MIT Licence for source code
├── NOTICE                     # All-rights-reserved content notice and trademark disclaimers
└── THIRD_PARTY_NOTICES.md     # Dependency and font licence summary
```

## Editing Content

- **Global settings, design projects & bio:** Edit [`app/src/data/content.js`](app/src/data/content.js).
- **Developer workspace projects:** Edit [`app/src/data/devProjects.json`](app/src/data/devProjects.json).
- **Six-stage case studies & item notes:** Edit JSON files inside [`content/process/`](content/process) (`items.json` for individual artwork notes).
- **Adding a design or dev project:** Add media under `app/public/work/<slug>/` or `app/public/dev/<slug>/`, register keys in `manifest.json` or `dev-manifest.json`, add the entry in `content.js` or `devProjects.json`, and run `npm --prefix app run validate`.
- **Owner notes override:** Fill any empty `ownerNotes.<stage>` string in `content/process/<slug>.json` or `devProjects.json`; non-empty notes display automatically with the owner provenance label.
- **Drop-cap mode:** Change `siteConfig.dropCapMode` in `app/src/data/content.js` between `"all"`, `"first"`, or `"off"`.
- **Feature toggles:** Set `features.toolsDock`, `features.gridOverlay`, `features.parallax`, `features.pageTransitions`, `features.splash.enabled`, or `features.devSide` to `false` inside `app/src/data/content.js`.

## Scripts

Run scripts inside `app/` (`cd app && npm run <script>` or `npm --prefix app run <script>`). Scripts marked *private-only* require local raw asset folders excluded from the public repository and exit gracefully when absent.

| Script | Command | Notes |
|---|---|---|
| `dev` | `vite` | Starts local development server (`http://localhost:5173`) |
| `validate` | `validate-assets && validate-content && lint-copy` | Verifies asset paths, links, content rules, and prose health |
| `build` | `vite build` | Runs `prebuild` (`validate`) then outputs static files to `app/dist/` |
| `preview` | `vite preview` | Serves the production bundle locally (`http://localhost:4173`) |
| `lint` | `oxlint` | Lints JavaScript and JSX files |
| `check:contrast` | `node scripts/check-contrast.mjs` | Checks WCAG AA colour pairs in theme tokens |
| `check:states` | `node scripts/check-states.mjs` | Audits loaded images, titles, lightboxes, and console health |
| `check:hover` | `node scripts/check-hover.mjs` | Verifies hover previews across desktop list views |
| `check:hero` | `node scripts/check-hero.mjs` | Checks hero print-desk separation across 7 viewports |
| `check:dev-isolation` | `node scripts/check-dev-isolation.mjs` | Verifies `/dev/*` JS/CSS stays unrequested on design routes |
| `check:secret` | `node ../scripts/secret-scan.mjs` | Scans tracked files for excluded paths or sensitive strings |
| `signature` | `node scripts/make-signature.mjs` | Regenerates `app/src/assets/signature.js` from `@fontsource/mrs-saint-delafield` |
| `images` | `node scripts/optimize-images.mjs` | *Private-only:* converts raw `source-assets/UIUXdesigns` to WebP (skips if absent) |
| `images:dev` | `node scripts/optimize-dev-images.mjs` | *Private-only:* converts `source-assets/github-images` to WebP (skips if absent) |
| `splash:assets` | `node scripts/make-splash-assets.mjs` | Regenerates `app/public/splash/*.webp` against a running server |

## Quality Checks & Measured Lighthouse Results

All automated checks (`validate`, `lint`, `r8-full-scan` across 22 routes and 7 viewports = 154 states with `axe-core` WCAG 2.1 AA verification, `check-states` 628 assertions, `check-hover` 18/18, and `check-hero` 7/7) passed with zero serious or critical accessibility findings.

Measured with Lighthouse against `vite preview --port 4173` on Windows (**2026-12-03**; numbers reflect local hardware runs on the owner's machine):

| Route | Desktop Perf / A11y / BP / SEO | Mobile Perf / A11y / BP / SEO |
|---|---|---|
| Home (`/?splash=off`) | `61 / 100 / 100 / 100` | `91 / 100 / 100 / 100` |
| Home (`/`, cold 5 s splash) | `51 / 100 / 100 / 100` | `65 / 100 / 100 / 100` |
| Work Index (`/work`) | `78 / 100 / 100 / 100` | `88 / 100 / 100 / 100` |
| Slice Society (`/work/slice-society`) | `66 / 100 / 100 / 100` | `84 / 100 / 100 / 100` |
| About (`/about`) | `46 / 100 / 100 / 100` | `77 / 100 / 100 / 100` |
| Contact (`/contact`) | `53 / 100 / 100 / 100` | `87 / 100 / 100 / 100` |
| Dev Home (`/dev`) | `60 / 100 / 100 / 100` | `93 / 100 / 100 / 100` |
| Dev PhishGuard (`/dev/phishguard-ai`) | `66 / 100 / 100 / 100` | `94 / 100 / 100 / 100` |

Cold loads on `/` intentionally hold the 5.0 s entrance splash before revealing the main hero, which raises cold LCP to ~5.4–5.5 s even while FCP stays ~2.4–2.6 s (`CLS 0–0.002`). Within the same browser session, internal navigation and repeat visits skip the splash (`?splash=off` scores apply).

## Deployment (Vercel)

Configure Vercel with:
- **Root Directory:** `app`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Routing:** Single-page fallback rewrites are defined in [`app/vercel.json`](app/vercel.json).

Once deployed, the owner can add the live deployment URL here and update metadata if desired.

## Credits & Licences

- **Source code licence:** MIT License — see [`LICENSE`](LICENSE).
- **Content & visual artwork:** All original case studies, posters, photography, portraits, and written prose remain All Rights Reserved by Sarvesh Dabke — see [`NOTICE`](NOTICE).
- **Concept studies:** Unofficial concept redesigns (Dabur, Colgate, Britannia) are independent exercises not affiliated with the respective trademark holders.
- **Product names and logos:** Product names and logos are trademarks of their respective owners and are shown only to indicate tools used.
- **Open-source libraries and fonts:** Listed in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

## Contact

- **Email:** `dabkesarvesh@gmail.com`
- **GitHub:** [github.com/sarveshdabke](https://github.com/sarveshdabke)
- **LinkedIn:** [linkedin.com/in/sarvesh-dabke](https://www.linkedin.com/in/sarvesh-dabke)
- **Instagram:** [@pixellworld.studio](https://www.instagram.com/pixellworld.studio)
