# Grinder profiles

kafe supports three grinder profiles:

- KINGrinder K6
- DF64 Gen 2
- DF64V Gen 3

The simulator reads `src/grinders/registry.ts`. A later grinder needs a profile object and a registry entry. The wheel component stays the same.

## KINGrinder K6

Manufacturer reference: [https://www.kingrinder.com/exterior-adjustment](https://www.kingrinder.com/exterior-adjustment)

- 60 clicks per complete rotation
- Nominal adjustment of 16 micrometres per click
- Stepped adjustment, whole clicks from 0 to 90
- One wheel step equals one click
- Lower click counts are finer after the recorded zero point

The 16 µm figure is burr travel, not coffee particle diameter.

Effective clicks = dial clicks − zero point

The default zero point is 0. Existing K6 recipes keep this behaviour.

## DF64 Gen 2

Sources:

- [DF64 product page](https://dfgrinders.com/products/df64-coffee-grinder)
- [DF64 Gen 2 user manual, October 2025](https://cdn.shopify.com/s/files/1/0774/3632/2009/files/DF64_manualusa_oct2025.pdf)
- [DF64 Grind Size Guide, October 2025](https://cdn.shopify.com/s/files/1/0774/3632/2009/files/1_DF64_Grind_Size_US.pdf)

Documented points used by the profile:

- 64 mm flat burrs
- Stepless micrometric adjustment
- Fixed AC motor, 1400 RPM
- Numbered grind scale from 0 to 90
- Zero is burr contact
- Factory burr choices include stainless steel and Red Titanium
- The product FAQ describes SSP and other aftermarket 64 mm options

The interface uses a virtual step of 0.1 dial units. That step is not a physical detent. Dial units are not micrometres and not particle size.

Hardware revisions such as v2.4, v2.5 and v2.7 can be stored as equipment notes. They do not change the simulation.

The starting dial of 15.0 follows the medium espresso mark on the October 2025 grind chart. It is a simulation starting point, not a universal recipe.

## DF64V Gen 3

Sources:

- [DF64V product page](https://df64coffee.com/products/df64v-coffee-grinder)
- [DF64V Gen 3 manual](https://cdn.shopify.com/s/files/1/0591/0954/0025/files/DF64VGen3manual.pdf)
- [Turin DF64V listing](https://www.turingrinders.com/products/turin-df64v-gen-2-grinder-with-ion-generator-variable-speed-single-dose-grinder)

The Turin URL still says gen-2. The current listing is Gen 3.

The Gen 3 manual documents:

- 64 mm flat burrs
- Stepless grind adjustment
- Grind scale from 0 to 90
- Speed range from 800 to 1800 RPM
- 100 RPM per grid on the speed control
- Espresso scale 10 to 30 as a starting range in that manual

The speed wheel uses 100 RPM steps because the Gen 3 manual describes that grid. The grind wheel still uses a virtual 0.1 dial step.

The DF Grinders product page also lists 600–1800 RPM. kafe uses 800–1800 RPM from the Gen 3 manual.

Factory burrs on the current Gen 3 listings are Red Titanium. SSP options are listed as upgrades. DLC is not treated as a current Gen 3 factory burr.

The starting dial of 20.0 is the middle of the manual’s espresso scale. The starting speed of 1400 RPM sits inside the manual’s espresso speed range. Neither value is a universal recipe.

## Calibration

Each equipment profile can store:

- grinder model
- optional hardware revision
- installed burrs
- personal zero point
- reference espresso dial, for stepless grinders
- reference RPM, for DF64V Gen 3
- notes

The user enters readings from the physical grinder. kafe does not instruct the user to move the burrs.

## Burrs

Burr lists are per grinder. A 64 mm burr is not assumed to fit every 64 mm grinder. Custom burrs are stored as text. Burr choice is recipe metadata and does not change the extraction estimate.

## Switching grinders

The grinder and its zero point are chosen in Equipment. Use a saved profile in the simulator, or set it as the default equipment. Changing grinder loads that grinder’s last grind setting. kafe does not convert a K6 click count into a DF64 dial reading, or the reverse. Dose, yield, temperature and time stay as they are.
