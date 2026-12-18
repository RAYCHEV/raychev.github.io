# Grinder profiles

The first version includes one grinder: **KINGrinder K6**.

Manufacturer reference: [https://www.kingrinder.com/exterior-adjustment](https://www.kingrinder.com/exterior-adjustment)

## Manufacturer figures used

- 60 clicks per complete rotation
- Nominal adjustment of 16 micrometres per click

The 16 µm figure is the manufacturer’s nominal burr movement per click. It is not a measured coffee particle diameter, and kafe does not convert clicks into particle size.

## Dial behaviour

- The grind control shows whole clicks, for example 39, 40 and 41
- One wheel detent equals one grinder click
- Lower click counts are finer than higher click counts, relative to the calibrated zero
- The implemented dial range is 0 to 90 clicks

## Zero-point calibration

Physical grinders can meet at different dial readings. The user can record the dial reading at burr touch.

Effective clicks = dial clicks − zero point

The simulator uses effective clicks. The displayed grind setting remains the dial reading. The default zero point is 0, which means the factory reference is used until the user records a different zero.

## Adding another grinder

Add a profile object and register it in `src/grinders/registry.ts`. A profile needs an id, display name, click step, dial range and the rule for which direction is finer. The simulator reads the registry, so a later grinder does not require a new wheel component.

Do not add a grinder until its click behaviour is documented.
