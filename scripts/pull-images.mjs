// Runs before `astro build` in Workers Builds: copies photos uploaded through /admin from R2 over the
// committed ones in src/assets/img, so astro:assets keeps optimizing them. The build token reads the bucket.
// Elsewhere, or on any error, the committed photos are used and the build continues.
import { execFileSync } from 'node:child_process';
import { readdir, writeFile } from 'node:fs/promises';

if (!process.env.WORKERS_CI) {
  console.log('[pull-images] not in Workers Builds, using committed images.');
  process.exit(0);
}

const BUCKET = 'integra-gsp';
const dir = new URL('../src/assets/img/', import.meta.url);
const cf = (...args) => execFileSync('npx', ['cf', 'r2', 'objects', ...args, '--bucket-name', BUCKET], { maxBuffer: 8_000_000, timeout: 60_000 });

try {
  const known = new Set(await readdir(dir));
  const files = JSON.parse(cf('list', '--prefix', 'img/')).map(({ key }) => key.slice('img/'.length));
  console.log(`[pull-images] ${files.length} photos in R2.`);
  for (const file of files.filter((name) => known.has(name))) {
    await writeFile(new URL(file, dir), cf('get', `img/${file}`));
    console.log(`[pull-images] ${file} replaced from R2.`);
  }
} catch (error) {
  console.warn(`[pull-images] skipped, using committed images (${error.message}).`);
}
