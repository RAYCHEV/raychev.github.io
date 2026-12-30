import type { GrinderProfile } from './types';

/**
 * DF64V Gen 3, also called DF64V V3.
 * Gen 3 manual: speed 800 to 1800 RPM, 100 RPM per grid on the speed control.
 * The 100 RPM wheel step follows that manual. It is not a grind-dial click.
 * Grind range in the same manual runs from 0 to 90. Adjustment is stepless.
 * https://df64coffee.com/products/df64v-coffee-grinder
 * https://www.turingrinders.com/products/turin-df64v-gen-2-grinder-with-ion-generator-variable-speed-single-dose-grinder
 * The Turin URL still says gen-2; the listing itself is Gen 3.
 */
export const DF64V_GEN_3: GrinderProfile = {
  id: 'df64v-gen-3',
  manufacturer: 'DF',
  family: 'DF64V',
  model: 'DF64V',
  generation: 'Gen 3',
  name: 'DF64V Gen 3',
  adjustment: 'stepless',
  burrSizeMm: 64,
  burrGeometry: 'flat',
  grind: { min: 0, max: 90, step: 0.1 },
  zero: { min: 0, max: 90, step: 0.1 },
  grindUnit: 'dial',
  motor: { kind: 'variable', rpm: { min: 800, max: 1800, step: 100 }, defaultRpm: 1400 },
  burrs: ['red-titanium', 'ssp-hu', 'ssp-mp', 'ssp-cast', 'custom'],
  hardwareRevisions: [],
  defaults: {
    grind: 20,
    zero: 0,
    rpm: 1400,
    burr: 'red-titanium',
    referenceDial: 20,
  },
  documentation: [
    'https://df64coffee.com/products/df64v-coffee-grinder',
    'https://cdn.shopify.com/s/files/1/0591/0954/0025/files/DF64VGen3manual.pdf',
    'https://www.turingrinders.com/products/turin-df64v-gen-2-grinder-with-ion-generator-variable-speed-single-dose-grinder',
  ],
  finerWhen: 'lower',
};
