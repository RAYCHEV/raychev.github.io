import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DISCORD_INVITE_URL } from '../src/config';
import { translate } from '../src/i18n';
import { buildServiceWorker, ownsPath } from '../src/pwa/sw-template';

describe('discord community links', () => {
  it('keeps the verified invitation in one configuration constant', () => {
    expect(DISCORD_INVITE_URL).toBe('https://discord.gg/uekJR5Wjk2');
    const sources = [
      'src/ui/app.ts',
      'src/ui/dom.ts',
      'src/i18n/en.ts',
      'src/i18n/bg.ts',
      'src/config.ts',
    ].map((file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'));
    expect(sources.filter((source) => source.includes('discord.gg/uekJR5Wjk2'))).toHaveLength(1);
    expect(sources[4]).toContain('DISCORD_INVITE_URL');
  });

  it('localises the community copy in English and Bulgarian', () => {
    expect(translate('en', 'community.title')).toBe('Coffee Community');
    expect(translate('en', 'community.join')).toBe('Join our Discord');
    expect(translate('en', 'share.discord')).toBe('Join our Discord community');
    expect(translate('bg', 'community.title')).toBe('Кафе общност');
    expect(translate('bg', 'community.join')).toBe('Присъедини се към Discord');
    expect(translate('bg', 'share.discord')).toBe('Присъедини се към нашата Discord общност');
    expect(translate('en', 'community.description')).toContain('Share your recipes');
    expect(translate('bg', 'community.description')).toContain('Споделяй рецепти');
  });

  it('stores the official Discord symbol locally and keeps the service worker off Discord redirects', () => {
    const blurple = readFileSync(new URL('../public/discord.svg', import.meta.url), 'utf8');
    const white = readFileSync(new URL('../public/discord-white.svg', import.meta.url), 'utf8');
    expect(blurple).toContain('#5865F2');
    expect(white).toContain('#FFFFFF');
    expect(blurple).toContain('viewBox="0 0 64 48"');
    expect(ownsPath('/kafe/discord')).toBe(true);
    const source = buildServiceWorker({ version: 'abc123', files: ['index.html', 'discord.svg'] });
    expect(source).toContain("url.pathname === '/kafe/discord'");
    expect(source).not.toContain('discord.gg');
  });
});
