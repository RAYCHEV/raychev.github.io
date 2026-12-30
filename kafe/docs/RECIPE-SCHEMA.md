# Recipe data schema

Schema version: `1`  
Backup format: `kafe-backup`, version `1`  
Share payload version: `1`

Older K6 recipes remain schema version 1. Missing grinder fields are filled when the recipe is read. Existing stored rows are not rewritten until the user saves again.

## Recipe

| Field | Meaning |
| --- | --- |
| `id` | Unique id |
| `schemaVersion` | `1` |
| `method` | `espresso` |
| `name` | User recipe name. Not translated |
| `coffeeName` | Coffee name or brand. Not translated |
| `roast` | Roast level |
| `grinderId` | `kingrinder-k6`, `df64-gen-2` or `df64v-gen-3` |
| `grinderModel` | Display name stored with the recipe |
| `hardwareRevision` | Optional revision text |
| `adjustment` | `stepped` or `stepless` |
| `grindClicks` | Dial reading. Whole clicks for K6, decimal dial units for DF64 grinders |
| `grinderZeroClicks` | Recorded zero point |
| `burrId` | Selected burr, or `null` for K6 |
| `customBurr` | User-entered burr name when `burrId` is `custom` |
| `rpm` | Grinder speed for DF64V Gen 3, otherwise `null` |
| `referenceDial` | Personal espresso reference for a stepless grinder |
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

A recipe whose grinder id is unknown is kept and shown. It is not loaded into the simulator and is not deleted.

## Tasting record

A tasting record stores the user’s own 1 to 5 scores for sourness, acidity, sweetness, bitterness, saltiness, astringency, body and balance, plus optional notes. Saving a simulation does not overwrite an existing tasting record.

## Equipment profile

| Field | Meaning |
| --- | --- |
| `id` | Unique id |
| `machineName` | Manually entered machine name |
| `grinderId` | Grinder profile id |
| `hardwareRevision` | Optional revision |
| `burrId` | Installed burr set |
| `customBurr` | Custom burr name |
| `zeroClicks` | Personal zero point |
| `referenceDial` | Reference espresso dial, where applicable |
| `rpm` | Reference RPM, where applicable |
| `notes` | Optional notes |
| `basketType` | Basket type |
| `basketCapacity` | Basket capacity |
| `pressure` | Supported pressure |
| `temperature` | Temperature preference |

Several profiles may use the same grinder model.

## Backup

A backup contains recipes, equipment profiles and relevant settings. Import shows a preview first. Conflicting ids are kept as copies unless the user explicitly chooses to replace marked conflicts.

## Share link

A share link is `https://thexcoder.com/kafe/?r=…` and contains a versioned, validated payload. Private notes are omitted unless the user chooses to include them. Opening the link previews the recipe. Loading or saving requires an explicit action and does not overwrite saved recipes.

Older share links without RPM or burr fields still open. New links include those fields when the grinder uses them.
