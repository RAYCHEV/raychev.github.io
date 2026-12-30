# kafe

kafe is an educational espresso brewing simulator and installable Progressive Web App. It shows how dose, yield, grind, temperature, time and related choices may move a recipe along a relative extraction scale.

The production address is [https://thexcoder.com/kafe/](https://thexcoder.com/kafe/).

kafe does not measure extraction yield, TDS or real flavour. Those need physical measurements and tasting.

## What it does

- Espresso simulator with a five-zone extraction scale and a Golden Spot that depends on roast
- Vertical mechanical wheel controls with click feedback
- KINGrinder K6 grind settings in clicks, plus DF64 Gen 2 and DF64V Gen 3 dial settings and personal calibration
- Basic and advanced brewing parameters
- Local recipes in IndexedDB, including search, favourites, ratings and tasting notes
- Recipe cards as PNG images and backend-free share links
- Bulgarian (`bg-BG`) and British English (`en-GB`)
- Offline use after the first successful load
- Equipment notes that do not control a physical machine

## Local development

```bash
cd kafe
npm install
npm test
npm run dev
```

The development server serves the app at `http://localhost:5173/kafe/`.

## Production build

```bash
cd kafe
npm run build
npm run preview
```

The static build is written to `kafe/dist/`. Preview serves it at `http://localhost:4173/kafe/`.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Simulation model](docs/SIMULATION.md)
- [Grinder profiles](docs/GRINDERS.md)
- [Recipe schema](docs/RECIPE-SCHEMA.md)
- [Deployment to theXcoder.com/kafe](docs/DEPLOYMENT.md)
- [PWA installation](docs/PWA.md)

## Privacy

Recipes, equipment, settings and generated images stay on the device. There is no account, backend or cloud storage.

## Fonts

Interface and recipe-card text use Noto Sans and Noto Serif, licensed under the SIL Open Font License.
