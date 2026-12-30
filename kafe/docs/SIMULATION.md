# Simulation model

Model version: `espresso-heuristic-1.0.0`  
Engine version: `1.0.0`

kafe is an educational prediction tool. The relative index is not a measured extraction yield, TDS value or flavour score.

## What the engine returns

For a valid espresso recipe the engine returns:

- relative extraction index from 0 to 100
- extraction zone
- estimated flavour profile
- estimated beverage strength
- relative channelling risk
- message identifiers
- calculated brew ratio and average flow rate

Coefficients live in `src/engine/coefficients.ts`, separate from the interface.

## Calculated values

- Brew ratio = beverage yield ÷ coffee dose
- Average flow rate = beverage yield ÷ extraction time, in g/s

The extraction time is the value entered by the user. Pre-infusion is stored separately and is not added to the flow-rate denominator. If a machine clock already includes pre-infusion, enter the time shown on that clock.

Strength is a relative concentration estimate. A classic 18 g to 36 g recipe sits near the “strong” label. This is not a TDS measurement.

## Heuristic

The index starts at 50 and then moves with:

- brew ratio, compared with a roast-specific target ratio
- grind fineness, using a relative fineness value after zero-point calibration
- a resistance penalty when the grind is much finer than the roast target
- extraction time, relative to a 28 second reference
- a discount when grind and time move in the same direction, so those correlated effects are not counted twice
- temperature, compared with a roast-specific target
- pressure, with little extraction gain above 9 bar and a higher channelling risk
- pre-infusion, mainly as an evenness aid
- puck preparation, basket fill, basket type, coffee age, water character and variety

Extremely fine grinding can raise resistance and channelling. In that region the model can lower the even-extraction index instead of increasing it.

Higher pressure is not treated as automatically better.

## Golden Spot

The Golden Spot is a band around a roast-specific centre:

| Roast | Centre of the relative index |
| --- | ---: |
| Light | 58 |
| Medium-light | 54 |
| Medium | 50 |
| Medium-dark | 46 |
| Dark | 42 |

The band is 10 points either side of that centre. Under and over bands extend 14 points beyond the Golden Spot. The same dial settings are not treated as ideal for every roast.

The visual scale always draws five equal regions. The needle is mapped so that the Golden Spot stays in the centre band even when the numeric centre moves.

## Flavour profile

Sourness, acidity, sweetness, bitterness, saltiness, astringency, body and balance are qualitative estimates from the zone, roast, channelling and a few recipe traits. They are not sensory measurements.

## Parameter limits

These limits keep the controls usable and keep the heuristic inside the range it was written for. They are not universal brewing rules.

| Parameter | Minimum | Maximum | Step | Starting value |
| --- | ---: | ---: | ---: | ---: |
| Coffee dose | 12 g | 25 g | 0.5 g | 18 g |
| Beverage yield | 15 g | 70 g | 1 g | 36 g |
| K6 grind setting | 0 clicks | 90 clicks | 1 click | 40 clicks |
| K6 zero point | -30 clicks | 30 clicks | 1 click | 0 clicks |
| DF64 Gen 2 and DF64V Gen 3 dial | 0 | 90 | 0.1 | 15.0 or 20.0 |
| DF64V Gen 3 speed | 800 RPM | 1800 RPM | 100 RPM | 1400 RPM |
| Water temperature | 85 °C | 98 °C | 1 °C | 93 °C |
| Extraction time | 15 s | 50 s | 1 s | 28 s |
| Pressure | 6 bar | 12 bar | 0.5 bar | 9 bar |
| Pre-infusion | 0 s | 15 s | 1 s | 0 s |
| Basket capacity | 7 g | 25 g | 1 g | 18 g |
| Coffee age | 0 days | 90 days | 1 day | 14 days |

Categorical parameters:

- Roast: light, medium-light, medium, medium-dark, dark
- Basket type: single, double, triple, precision
- Puck preparation: poor, average, good, excellent
- Variety: arabica, blend, robusta
- Water: soft, balanced, hard

Starting values are simulation defaults, not recommendations for every coffee.

## Suggestions

When a recipe is outside the Golden Spot, or channelling risk is high, the engine may suggest one change. The suggestion is the first small step that moves the recipe closer to the Golden Spot for the selected roast, or that lowers a high channelling risk.

## Limitations

- No puck resistance, flow profile or particle distribution is measured
- Grind clicks describe the KINGrinder K6 dial, not particle diameter
- DF64 dial readings are not converted into K6 clicks
- For a stepless grinder, the user’s reference espresso dial is placed on the existing medium-roast grind target. Each 1.0 dial unit away from that reference moves the heuristic by one unit. This is an interface assumption, not a measured conversion
- RPM and burr selection are stored with the recipe and do not change the extraction estimate
- Water, variety and basket type are qualitative influences
- Channeling is a relative risk, not a detected fault
- The model does not reproduce the equations of any published paper

## Research reference

Cameron, M. and others. Systematically Improving Espresso: Insights from Mathematical Modeling and Experiment. *Matter*, 2020. [https://doi.org/10.1016/j.matt.2019.12.019](https://doi.org/10.1016/j.matt.2019.12.019)

That paper is a starting reference for thinking about espresso variables. kafe does not claim to implement its model or to predict its experimental results.
