/** Production mount path. The app is not served from the domain root. */
export const BASE_PATH = '/kafe/';

export const APP_NAME = 'kafe';
export const APP_VERSION = '1.0.0';
export const ENGINE_VERSION = '1.0.0';
export const MODEL_VERSION = 'espresso-heuristic-1.0.0';
export const RECIPE_SCHEMA_VERSION = 1;
export const BACKUP_VERSION = 1;
export const SHARE_VERSION = 1;

export const STORAGE = {
  settings: 'kafe:settings:v1',
  draft: 'kafe:draft:v1',
  grinders: 'kafe:grinders:v1',
  dbName: 'kafe-db',
  dbVersion: 1,
} as const;

export const SITE_LABEL = 'theXcoder.com/kafe';
export const PRODUCTION_ORIGIN = 'https://thexcoder.com';
export const PRODUCTION_URL = 'https://thexcoder.com/kafe/';
/** Verified Discord invitation for theXcoder.com. Replace this value to change every kafe Discord link. */
export const DISCORD_INVITE_URL = 'https://discord.gg/uekJR5Wjk2';

export const CARD_SIZES = {
  card: { width: 1080, height: 1350 },
  square: { width: 1080, height: 1080 },
  story: { width: 1080, height: 1920 },
} as const;

export type CardSizeId = keyof typeof CARD_SIZES;
