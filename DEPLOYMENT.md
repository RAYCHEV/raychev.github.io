# GitHub Pages Deployment

This site is static. GitHub Pages can serve the repository root directly.

1. Push your changes to the source branch (`main`).
2. In the repository **Settings → Pages**, set:
   - Source: the `main` branch
   - Folder: `/ (root)`
3. Wait a minute or two for the site to update.

Project screenshots live in `discontinued/img/`. The custom domain is set in `CNAME`.

No `npm run build` or `gh-pages` publish step is needed for the rest of the site. kafe is the exception: run `npm run build` inside `kafe/` and commit the generated `kafe/index.html`, `kafe/assets/`, `kafe/sw.js`, `kafe/manifest.webmanifest`, `kafe/favicon.svg` and `kafe/icons/` before pushing. Otherwise `/kafe/` stays the development page and only shows “Skip to content”.
