# Catalog API plan — Phase 007

> Status: implemented in Phase 007 (see "Phase 007 implemented contract" below). The production endpoint is **disabled**. The text in this paragraph is the original plan.

No endpoint approved, no requests or provider implemented. Core app must work offline. First implementation uses mock fixtures.

Manifest proposal: schemaVersion, catalogVersion, publishedAt, minimumAppVersion and recipe entries with stable id, revision, HTTPS URL and checksum. Validate schema, duplicate IDs, compatibility and checksums before atomic activation. Timeout, bounded retry and last-success metadata; preserve previous valid data on every failure. Manual checking and optional opportunistic weekly scheduling, never guaranteed execution.

Track newly introduced IDs separately from changed revisions. Opening marks read. Merge never overwrites personal recipes, overrides or hidden state. Approve endpoint/trust/integrity details before production networking.

## Phase 001 implemented local contract

The current RecipeCatalogManifest v1 contains schemaVersion, catalogVersion, contentKind, categoriesResource, ordered recipes entries (id, revision, resource) and optional publishedAt. Local resources are safe filenames, not URLs. recipe-v1.schema.json, manifest-v1.schema.json and categories-v1.schema.json are bundled and used at runtime. Unknown schema versions fail explicitly; invalid catalogs never activate.

This bundled manifest is the baseline for a future downloaded catalog, not a production HTTP manifest implementation. Remote transport URLs, checksum/signature fields, minimum app version and retry/activation policy will be specified with the approved endpoint in Phase 007. Transport metadata must not change recipe IDs or overwrite personal customizations. No HTTP provider, API call, timer, background scheduler or remote schema fetch exists in Phase 001.


---

## Phase 007 implemented contract

### Layout and layers
Static, read-only JSON over HTTPS under `https://theXcode.com/zonify/api/v1/` (`AppConfiguration.catalogBaseURL`; `catalogEndpointEnabled = false`). Files are flat: `manifest.json`, `categories.json` and one `<recipe-id>.json` per recipe, no sub-folders. A ready-to-host example is in `Documentation/CatalogSample/zonify/api/v1/`.

Three layers: (1) the bundled catalog (fallback, sequence 0); (2) the downloaded catalog in `Application Support/Zonify/Catalog/active/` — always a complete, validated catalog that replaces the bundled one while it is valid, matches the build's content kind and has `sequence >=` the bundled one; (3) personal data (`personal-recipes.json`, `recipe-interactions.json`, photos) which updates never touch.

### Manifest extensions (all optional for the bundled catalog, required for a remote one except `minimumAppVersion`)
- `sequence` (integer ≥ 1): monotonic publication number. An update is applied only if it is higher than the active catalog's; equal means up to date; lower is rejected.
- `categoriesChecksum` and per-recipe `checksum`: lowercase SHA-256 hex of the exact file bytes.
- `minimumAppVersion` ("1.0", "1.2.3"): the update is refused by older apps.
- `catalogVersion` stays a free label shown to users; only `sequence` is compared.

### Update algorithm
1. GET `manifest.json` (≤ 1 MiB), validate against `manifest-v1.schema.json`, `schemaVersion` 1, content kind, app compatibility, sequence, safe flat resource names, checksums present.
2. Reject regressions: a recipe whose revision is lower than the installed one, or whose bytes changed without a higher revision.
3. Build a staging folder: categories and recipes are downloaded only when no local file has the same SHA-256 (unchanged recipes are copied from the current catalog). Every download is checked against its checksum; limits: 1 MiB per file, 32 MiB and 5000 recipes per catalog, 20 s request timeout, HTTPS only, same host.
4. Validate the complete staged catalog with the same `CatalogLoader` as the bundled one (schemas, duplicate IDs, categories, scaling, nutrition/fixture rules).
5. Swap `active/` atomically (`replaceItemAt`). On any failure the staging folder is deleted and the previous catalog stays active; nothing is partially activated.

Requests carry no personal data, identifiers, cookies or custom headers.

### Personal data and indicators
Official IDs are stable. Modified official recipes keep their ID and `baseRevision`; the user's version always wins and is never merged. Hidden state, ratings, pins, history, order and photos are keyed by recipe ID and untouched. An official recipe removed from the catalog disappears from the official list; a personal modification of it is kept (shown as a personal recipe) with all its data.

Indicators persist in `recipe-interactions.json` (`catalogBadges`), separate from opening history: **New** (ID new in the update), **Updated** (revision increased), **Original updated** (revision increased while the user has a modification). New/Updated clear when the official content is viewed or marked read; Original updated clears only with "Mark as read" or Restore Original (which restores the latest official recipe). Bundled recipes are never marked on first launch; the baseline is the installed catalog.

### Checks
Manual (Settings > Recipe Updates > Check for Updates) and automatic: when the app becomes active, automatic updates are on and the last successful check is older than 7 days; a failed or empty attempt is not repeated for 6 hours. No background scheduler; Apple controls background execution.

### Development provider
Debug builds: launch argument `-useMockCatalog` serves `DevelopmentCatalogMock` (catalog `development-002`, sequence 1): 2 new recipes, 2 revised recipes (`greek-style-salad`, `tomato-soup`, revision 2), 18 unchanged. Without the flag and with the endpoint disabled, Settings says online updates are not enabled.

### Publishing guide
Revision rules: a recipe's `revision` must increase whenever its file changes; never reuse or lower it. `sequence` must increase on every published catalog. `catalogVersion` is only a label. Development content stays `developmentFixture`; production uses `ownerApproved`.

*New recipe:* add `<id>.json` (id = file name, revision 1, schemaVersion 1, existing category) to your working recipes folder. *Update:* edit the file and increase `revision`. *Remove:* delete the file.

*Build the folder:* `python3 -I Tools/make_catalog.py --recipes <recipes dir> --categories <categories.json> --out <site>/zonify/api/v1 --catalog-version 2027-01-a --sequence 2 --content-kind ownerApproved` (computes the SHA-256 checksums and writes `manifest.json` last). Manual checksum: `shasum -a 256 file.json`. Do not edit files after this step.

*Validate:* `python3 -I Tools/validate_catalog.py <folder>` before upload and `python3 -I Tools/validate_catalog.py https://theXcode.com/zonify/api/v1/` after.

*Safe upload order:* upload all recipe files and `categories.json` first, `manifest.json` last (it makes the catalog visible); to roll back, upload the previous `manifest.json` only if its files still exist — but note apps never go backwards, so a rollback needs a new, higher `sequence`.

### Enabling production (owner approval required)
1. Host the folder over HTTPS with correct `application/json` responses and no redirects to HTTP.
2. Set `AppConfiguration.catalogEndpointEnabled = true` (and check `catalogBaseURL`).
3. Make sure the hosted manifest uses `contentKind: ownerApproved` and owner-approved recipes only; release builds refuse development fixtures.
4. Verify against the hosted URL with a real device (the HTTP provider has only been unit-tested for its guards, never against a live server).

### Authoring and approval (Phase 009.2.1)
Recipes are authored externally as drafts (see `RECIPE_AUTHORING_SPEC.md`, `RecipeAuthoringKit/`), imported with `Tools/import_recipes.py`, approved by the owner with `Tools/approve_recipes.py` and built with `Tools/make_catalog.py --content-kind ownerApproved --approval-log <workspace>/approval-log.json`, which now validates every recipe first and refuses unapproved or modified files. `Tools/validate_catalog.py` also applies the recipe rules.
