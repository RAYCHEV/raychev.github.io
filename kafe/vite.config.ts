import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { defineConfig, type Plugin } from 'vitest/config';
import { BASE_PATH } from './src/config';
import { buildServiceWorker } from './src/pwa/sw-template';

function walk(dir: string, root = dir): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) files.push(...walk(full, root));
    else files.push(relative(root, full).split('\\').join('/'));
  }
  return files;
}

function kafeServiceWorker(): Plugin {
  return {
    name: 'kafe-service-worker',
    closeBundle() {
      const root = join(process.cwd(), 'dist');
      const files = walk(root).filter((file) => file !== 'sw.js' && !file.endsWith('.map'));
      const hash = createHash('sha256');
      for (const file of files) {
        hash.update(file);
        hash.update(readFileSync(join(root, file)));
      }
      const version = hash.digest('hex').slice(0, 12);
      writeFileSync(join(root, 'sw.js'), buildServiceWorker({ version, files }));
    },
  };
}

export default defineConfig({
  base: BASE_PATH,
  plugins: [kafeServiceWorker()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
  },
  server: {
    port: 5173,
  },
  preview: {
    port: 4173,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
