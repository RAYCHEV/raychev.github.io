import type { GrinderProfile } from './types';

/**
 * DF64 Gen 2.
 * Product page: https://dfgrinders.com/products/df64-coffee-grinder
 * Manual, October 2025: stepless micrometric, 64 mm flat burrs, fixed 1400 RPM.
 * Grind Size Guide, October 2025: numbered scale from 0 to 90. Zero is burr contact.
 * Hardware revisions such as v2.4, v2.5 and v2.7 are metadata only.
 */
export const DF64_GEN_2: GrinderProfile = {
  id: 'df64-gen-2',
  manufacturer: 'DF',
  family: 'DF64',
  model: 'DF64',
  generation: 'Gen 2',
  name: 'DF64 Gen 2',
  adjustment: 'stepless',
  burrSizeMm: 64,
  burrGeometry: 'flat',
  grind: { min: 0, max: 90, step: 0.1 },
  zero: { min: 0, max: 90, step: 0.1 },
  grindUnit: 'dial',
  motor: { kind: 'fixed', rpm: 1400 },
  burrs: ['stainless', 'red-titanium', 'ssp-hu', 'ssp-mp', 'ssp-cast', 'custom'],
  hardwareRevisions: ['v2.4', 'v2.5', 'v2.7'],
  defaults: {
    grind: 15,
    zero: 0,
    rpm: null,
    burr: 'stainless',
    referenceDial: 15,
  },
  documentation: [
    'https://dfgrinders.com/products/df64-coffee-grinder',
    'https://cdn.shopify.com/s/files/1/0774/3632/2009/files/DF64_manualusa_oct2025.pdf',
    'https://cdn.shopify.com/s/files/1/0774/3632/2009/files/1_DF64_Grind_Size_US.pdf',
  ],
  finerWhen: 'lower',
};
