# Educational content ("Understanding Zonify") — authoring and integration spec

Settings → **Understanding Zonify** (Bulgarian: **За храненето със Zonify**). Offline, bilingual, independent of the recipe catalog, CloudKit, persistence and nutrition/scaling code. Text is authored and reviewed outside the app (ChatGPT + owner); the app only displays approved files. No part of this content feeds recipe validation or calculations.

## Where things live
| What | Location |
| --- | --- |
| Manifest (revision, disclaimer, article list, review dates, sources) | `Zonify/Resources/Education/education.json` |
| Article text | `Zonify/Resources/Education/education-<id>.en.md` and `education-<id>.bg.md` |
| Loader/model | `Zonify/Core/Education/EducationContent.swift` |
| UI | `Zonify/Features/Education/EducationViews.swift` (entry row added in `SettingsView`) |
| DEBUG-only placeholders | `Zonify/Core/Education/PlaceholderEducationSource.swift` (inside `#if DEBUG`) |
| Tests | `ZonifyTests/EducationContentTests.swift` |

Files are bundled flat (synchronized folder), so every file name must be unique. New files in `Zonify/Resources/Education/` are picked up automatically.

## Article IDs (stable — never rename after release)
1 `our-philosophy` · 2 `understanding-blocks` · 3 `daily-portions` · 4 `add-some-greens` · 5 `everyday-food-ideas` · 6 `food-without-pressure` · 7 `important-information` · 8 `sources-and-further-reading`. The order of `articles` in the manifest is the display order. New articles get a new lowercase-hyphenated ID.

## Manifest
```json
{
  "contentRevision": 1,
  "disclaimer": { "en": "…", "bg": "…" },
  "articles": [
    { "id": "our-philosophy", "status": "approved", "reviewed": "2027-01-15",
      "sources": [ { "title": { "en": "NHS – The Eatwell Guide", "bg": "NHS – The Eatwell Guide" },
                     "url": "https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/the-eatwell-guide/" } ] }
  ]
}
```
- `contentRevision`: integer, increase on every content change (informational; shown nowhere yet).
- `disclaimer`: optional extra note appended to the list and every article; currently unused because the approved disclaimer lives in the Important Information article and About (`INDEPENDENCE_AND_DISCLAIMER.md`). Originally the visible educational disclaimer (shown under the article list and at the end of every article). Optional; final EN/BG wording comes from the owner. It should cover: not a diet or medical app; recipes are inspiration; nutritional balance is not guaranteed; individual needs vary; seek personalised advice from a registered dietitian or qualified healthcare professional; Zonify is independent and not an official Zone Diet product.
- `status`: `approved` (shown in all builds) or `placeholder` (DEBUG only, never shown in Release).
- `reviewed`: ISO date `yyyy-MM-dd` of the last content review (optional; shown as "Last reviewed").
- `sources`: optional list of external links (`http`/`https` only; others are ignored). Titles per language; English is the fallback.

## Article Markdown
First line `# Title` (required — it is the article title). Supported: `## Heading`, paragraphs (blank-line separated), `- ` bullets, inline `*emphasis*`, `**bold**`, `[text](https://…)`. No images, tables or HTML. Both `.en.md` and `.bg.md` are required for an approved article; at runtime a missing Bulgarian file falls back to English, and an article without English text is skipped. A unit test fails if a bundled manifest lists a placeholder or an approved article lacks either language.

## Adding or updating an article
1. Receive approved EN and BG text (and the review date and sources).
2. Save `education-<id>.en.md` and `education-<id>.bg.md` in `Zonify/Resources/Education/`.
3. Add/update the entry in `education.json` with `"status": "approved"`, `reviewed`, `sources`; raise `contentRevision`; set `disclaimer` when supplied.
4. Run `EducationContentTests` and build iOS and macOS. The Settings row appears automatically once at least one approved article exists (it is hidden while there is none).

## Placeholders and Release
Placeholder articles exist only as DEBUG code; in DEBUG, an approved article replaces its placeholder and the remaining planned articles still appear as placeholders. Release compiles placeholders out and shows approved articles only (currently `important-information`, whose text must match `INDEPENDENCE_AND_DISCLAIMER.md`). The Settings entry is hidden if there is no approved article.

## Safeguards (apply to all authored text)
No personalised diet prescriptions; no daily block target derived from body weight; no claim that recipes are nutritionally verified; no weight-loss or health-outcome promises; no claim that all green vegetables contain no carbohydrates; no implication of an official Zone Diet affiliation; recipe scaling is never presented as nutritional assessment. No daily block calculator exists or is planned in this feature. Do not copy third-party articles, branded illustrations or proprietary food tables.

## Initial reference sources (owner-supplied; to be cited in article 8 and elsewhere as approved)
- https://zoneliving.com/pages/food-blocks
- https://zoneliving.com/pages/resources
- https://blog.zoneliving.com/drsears/blog/ways-to-prevent-vegetable-overload
- https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/the-eatwell-guide/
