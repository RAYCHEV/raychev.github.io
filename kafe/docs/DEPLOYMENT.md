# Deployment to theXcoder.com/kafe

Do not publish kafe until deployment has been explicitly approved.

## Build

```bash
cd kafe
npm install
npm test
npm run build
```

The production files are in `kafe/dist/`.

## What to upload

Upload the **contents** of `kafe/dist/` so they are served at:

`https://thexcoder.com/kafe/`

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

The surrounding site is published as static files. The Vite source entry in `kafe/index.html` is for development. The files that belong on the live `/kafe/` path are the contents of `kafe/dist/`.

`kafe/dist/` is ignored by the repository `dist` rule, so a normal push of the source tree does not publish the production build by itself. After approval, copy the build output to the live `/kafe/` location.

## Checks after an approved deploy

1. Open `https://thexcoder.com/kafe/`
2. Confirm the manifest scope and start URL are `/kafe/`
3. Confirm the service worker scope is `/kafe/` and does not control `/`
4. Save a recipe, reload, and confirm it remains
5. Open a shared recipe link and confirm the preview appears
6. Load the app once online, then reload offline
7. Confirm other paths on the domain still load normally
