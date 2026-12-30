# Architecture

kafe is a static client application. The production files are served from `/kafe/` and do not require a backend.

## Modules

| Area | Location | Responsibility |
| --- | --- | --- |
| Simulation engine | `src/engine/` | Validation, relative extraction index, flavour estimates, explanations and suggestions |
| Grinder profiles | `src/grinders/` | Grinder registry, calibration and relative fineness |
| Brewing methods | `src/methods/` | Method registry. Only espresso is implemented |
| Recipes | `src/recipes/` | Schema, backup, share links and recipe-card drawing |
| Localisation | `src/i18n/` | `bg-BG` and `en-GB` dictionaries |
| Storage | `src/storage/` | Namespaced `localStorage` and IndexedDB |
| Interface | `src/ui/` | Wheels, simulator, recipes, equipment, settings and sharing |
| PWA | `src/pwa/` | Service worker template and update registration |

The interface calls the engine. The engine does not import UI code.

## Storage namespace

- `localStorage` keys start with `kafe:`
- IndexedDB database name is `kafe-db`
- The service worker cache names start with `kafe-`
- The service worker ignores requests outside `/kafe/`

These names keep kafe separate from other applications on the same domain.

## Brewing methods

`src/methods/registry.ts` lists available methods. The first version registers espresso only. A future method needs its own parameter definitions, defaults and simulation rules. Unfinished method tabs are not shown.

## State

- Settings and the current unsaved simulation are stored in `localStorage`
- Saved recipes and equipment profiles are stored in IndexedDB
- A shared recipe arrives as a query parameter and is previewed before it can replace the current simulation

## Build

Vite builds the TypeScript sources with base path `/kafe/`. After the build, a small plugin writes `dist/sw.js` with the hashed asset list. The output in `dist/` is plain static files.
