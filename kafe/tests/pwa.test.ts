import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BASE_PATH } from '../src/config';
import { buildServiceWorker, ownsPath, staleKafeCaches } from '../src/pwa/sw-template';
import { METHODS } from '../src/methods/registry';

describe('production paths and offline shell', () => {
  it('uses the /kafe/ production base path', () => {
    expect(BASE_PATH).toBe('/kafe/');
    const manifest = JSON.parse(readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8')) as {
      start_url: string;
      scope: string;
      icons: Array<{ src: string }>;
    };
    expect(manifest.start_url).toBe('/kafe/');
    expect(manifest.scope).toBe('/kafe/');
    expect(manifest.icons.every((icon) => icon.src.startsWith('/kafe/'))).toBe(true);
    const vite = readFileSync(new URL('../vite.config.ts', import.meta.url), 'utf8');
    expect(vite).toContain('BASE_PATH');
  });

  it('limits the service worker to /kafe/ and only removes kafe caches', () => {
    expect(ownsPath('/kafe/')).toBe(true);
    expect(ownsPath('/kafe/index.html')).toBe(true);
    expect(ownsPath('/ZTable/')).toBe(false);
    expect(ownsPath('/')).toBe(false);
    expect(staleKafeCaches(['kafe-old', 'ztable-v17', 'kafe-new'], 'kafe-new')).toEqual(['kafe-old']);
    const source = buildServiceWorker({ version: 'abc123', files: ['index.html', 'assets/app.js', 'icons/icon-192.png'] });
    expect(source).toContain('kafe-abc123');
    expect(source).toContain('/kafe/index.html');
    expect(source).toContain('/kafe/assets/app.js');
    expect(source).toContain("key.startsWith('kafe-')");
    expect(source).toContain('SKIP_WAITING');
    expect(source).not.toContain('indexedDB');
    expect(source).toContain("url.pathname.startsWith('/kafe/')");
    expect(source).toContain("url.pathname === '/kafe/discord'");
  });

  it('registers only the espresso method', () => {
    expect(METHODS.map((method) => method.id)).toEqual(['espresso']);
  });
});
