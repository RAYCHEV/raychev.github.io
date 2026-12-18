# Deployment to theXcoder.com/kafe

Do not publish kafe until deployment has been explicitly approved.

## Build

```bash
cd kafe
npm install
npm test
npm run build
```

The production files are in `kafe/dist/`. The same build also copies the pages GitHub Pages serves into `kafe/` itself: `index.html`, `assets/`, `sw.js`, `manifest.webmanifest`, `favicon.svg` and `icons/`.

`kafe/index.html` in the repository is that generated page. The development entry is `kafe/index.template.html`. Do not edit the generated `index.html` by hand.

## What to upload

Commit the generated files under `kafe/` and push `main`. GitHub Pages serves the repository root, so `https://thexcoder.com/kafe/` must be the built `kafe/index.html`, not the Vite source page. A push of only the TypeScript source leaves the browser with an unstyled “Skip to content” link and an empty app.

Required paths include:

- `/kafe/` and `/kafe/index.html`
- `/kafe/manifest.webmanifest`
- `/kafe/sw.js`
- `/kafe/assets/…`
- `/kafe/icons/…`
- `/kafe/favicon.svg`

The service worker is registered with scope `/kafe/`. It must be served from `/kafe/sw.js`.

## Hosting notes

- Static hosting is sufficient
- The app uses absolute asset paths under `/kafe/`
- Shared recipe links use `https://thexcoder.com/kafe/?r=…`
- No server rewrite is required for recipe links, because the payload is a query parameter
- Do not place the service worker at the domain root
- Do not reuse another app’s cache name, storage key or database name

## This repository

The surrounding site is published as static files from the repository root. `npm run build` writes the live `/kafe/` files into the `kafe/` directory so a push of `main` publishes them. `kafe/dist/` remains a local build folder and is ignored by git.

## Checks after an approved deploy

1. Open `https://thexcoder.com/kafe/`
2. Confirm the manifest scope and start URL are `/kafe/`
3. Confirm the service worker scope is `/kafe/` and does not control `/`
4. Save a recipe, reload, and confirm it remains
5. Open a shared recipe link and confirm the preview appears
6. Load the app once online, then reload offline
7. Confirm other paths on the domain still load normally
