# Catalog API handover

Static, read-only JSON catalog that the Zonify app can download over HTTPS. **Disabled in the app** (`catalogEndpointEnabled = false`), **not live**, never tested against a real server. Do not publish anything under `/zonify/api/v1/` until the owner delivers an approved catalog and approves go-live. This folder is the technical contract; it does not contain recipes.

## Contents
| Path | What | Authority |
| --- | --- | --- |
| `API_SPECIFICATION.md` | Verbatim copy of the project's API document: layers, manifest extensions, update algorithm, indicators, publishing guide, enabling production. References repository paths (`Tools/…`, `AppConfiguration`) that are not in this package. | **authoritative** (contract unchanged) |
| `schemas/manifest-v1.schema.json` | JSON Schema for `manifest.json` | **authoritative** (the files bundled in the app) |
| `schemas/recipe-v1.schema.json` | JSON Schema for each recipe file | **authoritative** |
| `schemas/categories-v1.schema.json` | JSON Schema for `categories.json` | **authoritative** |
| `categories.json` | The 13 category definitions currently in the app (ids `quick-meals`, `breakfast`, `toasts`, `salads`, `soups`, `meat`, `fish`, `vegetarian`, `desserts`, `baking`, `snacks`, `drinks`, `other`, EN/BG titles). Published catalogs ship their own copy; every recipe's `category` must be one of its ids. | current app baseline |
| `non-production-examples/manifest.example.json` | **NOT FOR PRODUCTION.** Shape example only: placeholder checksums (all zeros), a fake recipe id. No recipe files are provided: the development recipes in the project are unapproved fixtures and are deliberately excluded. | example |

## Expected URL structure (flat, no sub-folders)
```
https://theXcode.com/zonify/api/v1/manifest.json
https://theXcode.com/zonify/api/v1/categories.json
https://theXcode.com/zonify/api/v1/<recipe-id>.json      (one per recipe)
```
File names: lowercase letters, digits and hyphens, ending `.json` (`^[a-z0-9][a-z0-9-]*\.json$`); a recipe's file name equals its `id` (`^[a-z0-9][a-z0-9-]{0,99}$`). The app accepts only HTTPS and only files on the same host as the base URL.

## Manifest, version and sequence rules
- `schemaVersion`: 1 (unknown versions are rejected). `catalogVersion`: free text label shown to users (e.g. `2027-01-a`). `contentKind`: `ownerApproved` for production (`developmentFixture` is refused by Release builds). `categoriesResource`: `categories.json`. Optional `publishedAt` (ISO 8601) and `minimumAppVersion` (`"1.0"`, `"1.2.3"`; older apps refuse the update).
- **`sequence` (integer ≥ 1) must increase on every published catalog**; the app only applies a catalog with a higher sequence than its current one (equal = up to date, lower = rejected). Apps never go backwards.
- Each recipe entry: `id`, `revision` (integer ≥ 1; must increase whenever that recipe's file changes, never reused or lowered), `resource`, `checksum`.
- `recipes` is the ordered list; ids are unique; a recipe missing from the manifest disappears from the official list (personal modifications are kept in the app).

## Checksums
Lowercase hexadecimal **SHA-256 of the exact bytes** of each file (`categoriesChecksum` for categories, `checksum` per recipe), e.g. `shasum -a 256 file.json`. Files must not be re-saved, reformatted, minified, recompressed or line-ending converted after the manifest was generated. The web server/CDN must not transform the files (no HTML injection, no automatic minification).

## Limits enforced by the app
Manifest ≤ 1 MiB; each file ≤ 1 MiB; ≤ 32 MiB and ≤ 5000 recipes per catalog; 20 s request timeout; HTTPS only; same host; no cookies, no authentication, no custom headers are sent.

## HTTP hosting requirements
- HTTPS with a valid certificate; no redirect to HTTP; avoid redirects altogether. Plain static files; HTTP 200 for existing files, 404 for others.
- `Content-Type: application/json` (UTF-8). (The app does not check the header, but it is required by the specification.)
- Caching: the app requests with its local cache ignored. Recommended (not enforced): `Cache-Control: no-cache` (or a very short `max-age`) for `manifest.json` so that updates are visible immediately; recipe and category files may be cached longer because every download is verified by checksum — but must be invalidated when replaced. CDNs must serve the manifest and its files consistently.
- CORS is not required (the app is not a browser).
- No directory listing; nothing else under `/zonify/api/v1/`.

## Publishing procedure (owner-driven; the website project only hosts the result)
1. The owner approves recipes in the project workflow (authoring kit → import → approve) and builds the folder with the project tool `Tools/make_catalog.py --content-kind ownerApproved --sequence <n> --catalog-version <label> --approval-log …`, which validates every recipe, computes checksums and writes `manifest.json` last. Check with `Tools/validate_catalog.py <folder>`.
2. The owner hands over the generated folder **unchanged** (zip or git commit) to the website project; the website developer must not edit, format or rename any file.
3. Upload all recipe files and `categories.json` first and `manifest.json` **last** (it makes the catalog visible).
4. Verify: `python3 -I Tools/validate_catalog.py https://theXcode.com/zonify/api/v1/` (owner side) and compare SHA-256 values of the hosted files with the manifest.
5. Only after that may the owner switch the app's endpoint on in a new app build (code change in the app project — **not** part of the website work).

## Update procedure
Add/edit/remove recipes in the owner's working folder, increase `revision` for every changed recipe and `sequence` for the catalog, rebuild the folder with the tool, upload changed recipe files first, `manifest.json` last. Unchanged recipes are not downloaded again by the app (checksum comparison).

## Rollback procedure and limitations
Rolling back by re-uploading an older `manifest.json` only works if its files still exist, **and apps that already installed the newer catalog will not go back** (they only accept a higher `sequence`). A real rollback therefore means publishing the previous content again as a **new catalog with a higher `sequence`** (and higher recipe revisions for any recipe whose bytes differ from what was published — the app rejects changed bytes with an unchanged revision). Keep every published file version in the website project's history.

## Not allowed / not in this package
No development recipes, no mock recipes (`mock-*`), no unapproved content on the public server; no change to the contract; no enabling of the production endpoint by the website team.
