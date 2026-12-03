# Third-Party Notices

This project uses open-source libraries and bundled fonts whose licences remain the property of their respective authors.

## Runtime Libraries (`app/package.json` `dependencies`)

| Package | Version | Licence | Notes |
|---|---|---|---|
| `react` / `react-dom` | `19.3.1` | `MIT` | UI rendering |
| `react-router-dom` | `7.18.7` | `MIT` | Client routing |
| `tailwindcss` / `@tailwindcss/vite` | `4.3.5` | `MIT` | Utility CSS |
| `gsap` | `3.15.1` | GSAP Standard "No Charge" License | Animation timelines (`https://gsap.com/standard-license`) |
| `motion` | `14.14.0` | `MIT` | Hero poster drag and transitions |
| `lenis` | `1.3.29` | `MIT` | Smooth scroll controller |

## Self-Hosted Fonts (`SIL Open Font License 1.1`)

| Font Package | Version | Licence | Role |
|---|---|---|---|
| `@fontsource-variable/anybody` | `5.3.0` | `OFL-1.1` | Display headlines |
| `@fontsource-variable/hanken-grotesk` | `5.3.0` | `OFL-1.1` | Body & article copy |
| `@fontsource-variable/jetbrains-mono` | `5.3.0` | `OFL-1.1` | Design metadata |
| `@fontsource/ibm-plex-mono` | `5.3.0` | `OFL-1.1` | Developer workspace code views |
| `@fontsource/poppins` | `5.3.0` | `OFL-1.1` | Brand specimen display |
| `@fontsource/mrs-saint-delafield` | `5.3.0` | `OFL-1.1` | Build-time script signature vector paths (`app/scripts/make-signature.mjs` -> `app/src/assets/signature.js`) |

## Build & Verification DevDependencies

| Package | Version | Licence |
|---|---|---|
| `vite` / `@vitejs/plugin-react` | `8.4.0` / `6.3.0` | `MIT` |
| `opentype.js` | `2.0.0` | `MIT` |
| `sharp` | `0.35.5` | `Apache-2.0` |
| `oxlint` | `1.94.0` | `MIT` |
| `playwright` | `1.65.1` | `Apache-2.0` |
| `axe-core` | `4.14.1` | `MPL-2.0` |
| `lighthouse` | `13.6.0` | `Apache-2.0` |
| `pixelmatch` / `pngjs` | `8.0.0` / `7.0.0` | `ISC` / `MIT` |
