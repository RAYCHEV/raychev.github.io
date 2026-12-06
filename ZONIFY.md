# Zonify on theXcoder.com

Local product pages for Zonify. Nothing here has been deployed, and the catalog API is not switched on.

## Source

The facts and approved text come from the Zonify app repository, which was treated as read-only:

`/Users/gru/Documents/Projects/Zonify/Zonify/Documentation/WebsiteHandover/`

Imported on 4 December 2026. The website does not read that path at runtime.

## What was imported

Public branding, in `zonify/img/`:

- Light, dark and tinted 1024 px icons, plus the macOS rounded icon.
- Light and dark 256 px display sizes, made from those icons without redrawing them.
- Apple touch icon, 180 px, from the light icon.
- Social image `og-zonify.png`, the light icon on cream `#FFF8EC`.
- SVG sources in `zonify/img/vector/` and the plate symbol in `zonify/img/symbol/`.
- Dark-mode favicon uses `zonify/img/vector/zonify-icon-dark.svg`. The site-wide `favicon.svg` is unchanged.

Internal copies, in `docs/zonify/` (not linked, and excluded in `robots.txt`):

- Approved disclaimer, branding guide, privacy draft, terms draft and support draft.
- Approved education article (English and Bulgarian), `education.json` and the education spec.
- Catalog schemas, `categories.json`, the API specification and the catalog handover note.

Not imported:

- Debug screenshots in `Branding/screenshots-debug-review-required/`.
- `CatalogAPI/non-production-examples/manifest.example.json` (zero checksums, not a catalog).
- Any recipe files. The reference file that contains the Apple team id was not copied.

## Routes

English is the default. Bulgarian is under `/zonify/bg/`.

| Page | English | Bulgarian | Search |
| --- | --- | --- | --- |
| Product | `/zonify/` | `/zonify/bg/` | index |
| Guide | `/zonify/guide/` | `/zonify/bg/guide/` | index |
| Support | `/zonify/support/` | `/zonify/bg/support/` | index |
| Disclaimer | `/zonify/disclaimer/` | `/zonify/bg/disclaimer/` | index |
| Privacy | `/zonify/privacy/` | `/zonify/bg/privacy/` | noindex, draft |
| Terms | `/zonify/terms/` | `/zonify/bg/terms/` | noindex, draft |

The catalog address `https://thexcoder.com/zonify/api/v1/` has no files. A missing file returns the site 404.

The iOS card on the home page uses the same two-line description and App Store button as the other apps. The button has no store link. A click shows “Pending approval”, then returns to “App Store”. The card links to the product page. Zonify is not listed under Android. The short disclaimer stays on the Zonify pages.

## Localization

The rest of the site stays English. Zonify pages carry both languages as separate HTML files, with a language switch, `hreflang` and localized titles and descriptions. Bulgarian pages also translate the three site-nav labels. The name Zonify and both slogans are unchanged.

The home page card does not offer a language link. Inside a Zonify page, English and Български save the choice in `localStorage` as `zonify-lang`. A later visit to any Zonify address opens the saved language. The value stays in that browser and is not sent to the server. Until the visitor chooses, the address they open is used as it is.

Page copy can be rebuilt with:

```bash
python3 docs/zonify/_generate_pages.py
```

The script copies the disclaimer paragraphs from `docs/zonify/INDEPENDENCE_AND_DISCLAIMER.md`. If that statement changes, replace that file from the app project first, then run the script. Do not reword the statement in the script.

## Branding

Colors, type and terracotta limits are in `docs/zonify/BRANDING_GUIDE.md`. Page styles are only in `zonify/zonify.css`, on `body.zonify`. Terracotta is the footer rule and the short rule on the product page, not text or buttons. Light and dark follow the system appearance.

The in-page icon is the light icon. It sits on the forest hero, where the dark icon would blend in. The dark icon is still the dark favicon.

## Unpublished on purpose

- Privacy and terms are drafts. They say so on the page and use `noindex`.
- The guide shows only Important Information, reviewed 2026-12-03. The other seven article ids exist in the education spec and are not given titles or pages here.
- The screenshot block is empty. Approved Release or TestFlight images can be added under `zonify/img/screenshots/` and then referenced from the product page. Do not publish the debug screenshots.
- No App Store link, price, date, download count or subscription.

## Catalog, when the owner allows it

Do not create `zonify/api/v1/` until both of these are true: an approved catalog with `contentKind: ownerApproved` has been handed over, and the owner has explicitly said to publish it.

The contract is the schemas in `docs/zonify/catalog/schemas/`. Do not edit them. Future files, flat, HTTPS, `Content-Type: application/json`:

- `manifest.json`
- `categories.json`
- one `<recipe-id>.json` per recipe

Rules that already apply, from the handover:

- `schemaVersion` is 1. `sequence` is an integer of at least 1 and must increase on every catalog. Apps do not go backwards.
- Each recipe has `id`, `revision`, `resource` and a lowercase SHA-256 `checksum` of the exact file bytes. `revision` increases when that file changes and is never reused or lowered.
- `categoriesChecksum` is the SHA-256 of `categories.json`.
- Generate the folder with the app project's `Tools/make_catalog.py`, validate it there, and copy it here unchanged. Upload recipe files and `categories.json` first and `manifest.json` last.
- A rollback that people have already installed is a new catalog with a higher `sequence`, not the old manifest uploaded again.
- Do not place a development fixture, a zero checksum, or the example manifest on the site.

Switching the app on is a change in the app project, not on this website.

## Later content edits

- New approved article: add the markdown under `docs/zonify/education/articles/`, mark it approved in `education.json`, and add one section with the same id on both guide pages. Do not draft the nutrition text here.
- New screenshot: only after review, into `zonify/img/screenshots/`, then into the empty block on both product pages.
- Support email, legal name, address and dates: fill the draft pages only after the owner supplies them. Remove `noindex` only when the text is approved.

## Owner decisions

Confirmed from this website project:

- Public developer name: theXcoder.
- Contact path: the form on `/contact.html`, which posts to Formspree. There is no support or privacy email in the repository.
- Host: GitHub Pages. The `CNAME` file is `thexcoder.com`.
- No analytics or advertising script was found in the site, and none was added for Zonify.
- Layout CSS is loaded from `stackpath.bootstrapcdn.com`, as on the other pages.
- There was no site-wide privacy policy or terms page before these drafts.

Not in the project, so not invented:

- Legal entity or controller, and postal address.
- Privacy email and support email.
- Effective dates.
- How long GitHub Pages keeps access logs.
- How long contact-form messages are kept.
- Data-retention periods, including iCloud deletion markers.
- Children's privacy wording.
- Whether Apple diagnostics are sent to the developer.
- A checked way to delete Zonify data from iCloud.
- App Store URL. The app is not released.
- Public screenshots.
- An official recipe catalog.
- The remaining seven educational articles.
- Which EULA Zonify will use. Apple's standard EULA is linked as an open question because other apps on this site use it. That is not a choice for Zonify.
- The app privacy manifest. The handover says `PrivacyInfo.xcprivacy` does not exist yet. That is app work.

No change is proposed to the approved slogans or to the independence statement.
