import { createHash } from 'node:crypto';
import { cpSync, existsSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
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

function kafeDevIndex(): Plugin {
  return {
    name: 'kafe-dev-index',
    apply: 'serve',
    transformIndexHtml: {
      order: 'pre',
      handler() {
        return readFileSync(join(process.cwd(), 'index.template.html'), 'utf8');
      },
    },
  };
}

function kafePublish(): Plugin {
  return {
    name: 'kafe-publish',
    apply: 'build',
    closeBundle() {
      const dist = join(process.cwd(), 'dist');
      const site = process.cwd();
      const templated = join(dist, 'index.template.html');
      if (existsSync(templated)) renameSync(templated, join(dist, 'index.html'));

      const files = walk(dist).filter((file) => file !== 'sw.js' && !file.endsWith('.map'));
      const hash = createHash('sha256');
      for (const file of files) {
        hash.update(file);
        hash.update(readFileSync(join(dist, file)));
      }
      writeFileSync(join(dist, 'sw.js'), buildServiceWorker({ version: hash.digest('hex').slice(0, 12), files }));

      rmSync(join(site, 'assets'), { recursive: true, force: true });
      cpSync(join(dist, 'assets'), join(site, 'assets'), { recursive: true });
      rmSync(join(site, 'icons'), { recursive: true, force: true });
      cpSync(join(dist, 'icons'), join(site, 'icons'), { recursive: true });
      for (const file of ['index.html', 'sw.js', 'manifest.webmanifest', 'favicon.svg', 'discord.svg', 'discord-white.svg']) {
        cpSync(join(dist, file), join(site, file));
      }
    },
  };
}

export default defineConfig({
  base: BASE_PATH,
  plugins: [kafeDevIndex(), kafePublish()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      input: resolve(process.cwd(), 'index.template.html'),
      output: {
        entryFileNames: 'assets/index-[hash].js',
      },
    },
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
