# Education — "Understanding Zonify" content

In the app: Settings → **Understanding Zonify** (BG: **За храненето със Zonify**). This folder contains only content that is **approved for publication**, plus the specification.

## Files
| File | Status |
| --- | --- |
| `EDUCATIONAL_CONTENT_SPEC.md` | Verbatim copy of the project specification (format, workflow, safeguards). It mentions repository paths (`Zonify/Resources/Education/…`); for the website only the content model matters. |
| `education.json` | The app's **approved** manifest: `contentRevision` 1, one article (`important-information`, status `approved`, reviewed 2026-12-03), no disclaimer field. |
| `articles/education-important-information.en.md` | **Approved** English text (identical to the complete English text in `../INDEPENDENCE_AND_DISCLAIMER.md`). |
| `articles/education-important-information.bg.md` | **Approved** Bulgarian text (identical to the complete Bulgarian text there). |

Markdown subset: first line `# Title`, `## Heading`, paragraphs, `- ` bullets, inline emphasis and links. A project test checks that the two article files match `INDEPENDENCE_AND_DISCLAIMER.md`; if the disclaimer ever changes, change that document first and then these files.

## The eight planned articles (stable IDs)
| # | ID | English title | Status |
| --- | --- | --- | --- |
| 1 | `our-philosophy` | Our Philosophy | ⏳ **unfinished** — text to be authored/approved externally |
| 2 | `understanding-blocks` | Understanding Blocks | ⏳ **unfinished** |
| 3 | `daily-portions` | Daily Portions | ⏳ **unfinished** |
| 4 | `add-some-greens` | Add Some Greens | ⏳ **unfinished** |
| 5 | `everyday-food-ideas` | Everyday Food Ideas | ⏳ **unfinished** |
| 6 | `food-without-pressure` | Food Without Pressure | ⏳ **unfinished** |
| 7 | `important-information` | Important Information | ✅ approved (EN + BG) |
| 8 | `sources-and-further-reading` | Sources and Further Reading | ⏳ **unfinished** |

Bulgarian titles for the seven unfinished articles are **not approved** (the project only holds development placeholder titles, which are deliberately not included here). Do not create pages, titles or teasers for them on the website yet, and do not paraphrase or generate nutrition content. Owner-supplied initial reference sources for article 8 (to be cited only once the approved article exists): zoneliving.com/pages/food-blocks, zoneliving.com/pages/resources, blog.zoneliving.com/drsears/blog/ways-to-prevent-vegetable-overload, nhs.uk … /the-eatwell-guide/ — links only, no copied third-party text.

## Excluded on purpose
The DEBUG placeholder articles (in the app's source, compiled out of Release) are not part of this package. No new nutrition text was written for the handover.
