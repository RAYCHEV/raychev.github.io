# Recipe data schema

Schema version: `1`  
Backup format: `kafe-backup`, version `1`  
Share payload version: `1`

## Recipe

| Field | Meaning |
| --- | --- |
| `id` | Unique id |
| `schemaVersion` | `1` |
| `method` | `espresso` |
| `name` | User recipe name. Not translated |
| `coffeeName` | Coffee name or brand. Not translated |
| `roast` | Roast level |
| `grinderId` | `kingrinder-k6` |
| `grindClicks` | Dial clicks |
| `grinderZeroClicks` | Recorded zero point |
| `dose` | Coffee dose in grams |
| `yield` | Beverage yield in grams |
| `temperature` | Water temperature in °C |
| `time` | Extraction time in seconds |
| `pressure` | Pressure in bar |
| `preinfusion` | Pre-infusion in seconds |
| `basketCapacity` | Basket capacity in grams |
| `basketType` | Basket type |
| `puckPrep` | Puck preparation |
| `coffeeAgeDays` | Days after roasting |
| `variety` | Coffee variety |
| `water` | Water character |
| `machineName` | Optional machine name copied from equipment |
| `brewRatio` | Calculated yield ÷ dose |
| `notes` | Private user notes. Not translated |
| `rating` | 0 to 5. 0 means unrated |
| `favourite` | Favourite flag |
| `tasting` | Optional personal tasting record, separate from the simulation |
| `createdAt` | ISO date |
| `updatedAt` | ISO date |
| `engineVersion` | Engine version used when the recipe was saved |

## Tasting record

A tasting record stores the user’s own 1 to 5 scores for sourness, acidity, sweetness, bitterness, saltiness, astringency, body and balance, plus optional notes. Saving a simulation does not overwrite an existing tasting record.

## Equipment profile

| Field | Meaning |
| --- | --- |
| `id` | Unique id |
| `machineName` | Manually entered machine name |
| `grinderId` | `kingrinder-k6` |
| `zeroClicks` | Grinder calibration |
| `basketType` | Basket type |
| `basketCapacity` | Basket capacity |
| `pressure` | Supported pressure |
| `temperature` | Temperature preference |

## Backup

A backup contains recipes, equipment profiles and relevant settings. Import shows a preview first. Conflicting ids are kept as copies unless the user explicitly chooses to replace marked conflicts.

## Share link

A share link is `https://thexcoder.com/kafe/?r=…` and contains a versioned, validated payload. Private notes are omitted unless the user chooses to include them. Opening the link previews the recipe. Loading or saving requires an explicit action and does not overwrite saved recipes.
