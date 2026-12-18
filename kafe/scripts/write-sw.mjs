import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { buildServiceWorker } from '../src/pwa/sw-template.ts';

const dist = new URL('../dist/', import.meta.url);

function walk(dir, root = dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) files.push(...walk(full, root));
    else files.push(relative(root, full).split('\\').join('/'));
  }
  return files;
}

const root = dist.pathname;
const files = walk(root).filter((file) => file !== 'sw.js' && !file.endsWith('.map'));
const hash = createHash('sha256');
for (const file of files) {
  hash.update(file);
  hash.update(readFileSync(join(root, file)));
}
const version = hash.digest('hex').slice(0, 12);
writeFileSync(join(root, 'sw.js'), buildServiceWorker({ version, files }));
console.log(`Wrote dist/sw.js (${version}, ${files.length} files)`);
