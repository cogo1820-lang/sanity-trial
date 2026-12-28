# Desktop Zombie — The Anomaly Archive
Frontend source snapshot • December 28, 2026 • Version 2

Private live preview: https://dtz-anomaly-archive.micro1-sandb-6585.chatgpt.site
Sanity Studio: https://dtz.sanity.studio/
Studio source: https://github.com/cogo1820-lang/sanity-trial/tree/main/studio

This is the separate React/Vite frontend, not the Sanity Studio. It contains the revised detail viewer with thumbnails for each artwork's optional `additionalImages`, and the two custom status labels. This portable copy is not connected to the deployed Site's source repository; edits to it won't automatically update the private URL. No credentials are included.

## Run from VS Code / Codespaces
Extract into a separate directory (e.g. `frontend/` beside `studio/`).
Use Node.js 22 LTS and run from the directory containing this package.json:
```bash
npm ci
npm run dev -- --host 0.0.0.0 --port 4173
```
Open http://localhost:4173 on a local machine, or forward port 4173 in Codespaces.
The local dev proxy reads the public DTZ Sanity dataset; no API token is required.

## What to edit
- `src/App.jsx`: page structure, gallery cards, thumbnail viewer, React state.
- `src/styles.css`: visual style, layout, mobile rules.
- `src/data.js`: GROQ query, Sanity project settings, image URLs, status labels.
- `src/artwork-views.js`: combines the main image with the ordered additional images.
- `public/assets/`: local concept hero, background and sample artwork imagery.
- `index.html`: document shell. It loads React, not a complete standalone HTML page.

## Content and deployment
Select Published Sanity below the sample gallery. Click Walnut Bowl 122026 to view the published main image and four additional angles. Cocobolo has no secondary views at the time of this snapshot. Published records can change without redeploying; schema changes that affect display need corresponding query and React updates. The statuses Sculpted Original and Woodwork Original are displayed without implying availability for sale.

`npm run build` outputs `dist/client/`, which can be hosted as a static site. A normal browser-hosted frontend also requires adding the exact origin to the Sanity project's CORS allowlist, with credentials disabled. The app only requests published records; never put tokens in browser code, VITE_ variables, or a public repository. Public dataset contents are readable independently of a private frontend, and asset URLs are public. Do not upload confidential originals.

The preview sample imagery is AI-generated illustration, not Cory's artwork or real inventory. It is labeled in the UI. The live site is an owner-only prototype. No edits to desktopzombie.com or Cory's GitHub Studio repo were made by this export. Do not accidentally publish the sample images as actual artwork.

The `.openai/hosting.json` template has intentionally been detached from the private Site ID. For the existing private preview, ask Rivet to deploy its current source rather than creating a separate Site. The source ZIP contains no node_modules, build output or Git metadata.

## Tests
```bash
node --test tests/artwork-views.test.mjs
npm run build
npm run test:sites
```
Three gallery logic tests and four hosting tests passed before deployment; the live query returned two artwork records and four secondary image URLs. Independent browser verification was blocked by owner-only authentication.

## Assets
Concept hero and sample art were generated for this prototype. Fonts: Anton and IBM Plex Mono (Fontsource). UI icons: Phosphor.
