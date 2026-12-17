/**
 * Turns the static export (out/) into a folder the claude.ai artifact host accepts: deploy/
 *   - the host reserves top-level names starting with "_", so _next/ → assets/
 *   - assets are referenced relative to the page (the host serves files next to index.html)
 *   - CSS url()s resolve from the stylesheet's own folder, so they become ../media/…
 * Also writes deploy/files.json (the list of published paths).
 *
 *   npm run export && node scripts/prepare-artifact.mjs
 */
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const src = join(root, 'out');
const dst = join(root, 'deploy');
if (!existsSync(join(src, 'index.html'))) throw new Error('Run `npm run export` first.');

rmSync(dst, { recursive: true, force: true });
cpSync(join(src, '_next', 'static'), join(dst, 'assets', 'static'), { recursive: true });
for (const f of ['index.html', 'icon.svg', 'apple-icon.png']) cpSync(join(src, f), join(dst, f));
cpSync(join(src, 'icons'), join(dst, 'icons'), { recursive: true });

const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
const files = walk(dst);

for (const f of files) {
  if (!/\.(html|js|css)$/.test(f)) continue;
  let s = readFileSync(f, 'utf8');
  if (f.endsWith('.css')) s = s.replaceAll('/_next/static/media/', '../media/');
  s = s.replaceAll('/_next/', 'assets/');
  // The host rejects a literal U+FFFD (some UTF-8 decoders in the bundle use it); the JS escape is the same character.
  if (f.endsWith('.js')) s = s.replaceAll('�', '\\uFFFD');
  // Root-absolute favicon links → relative
  if (f.endsWith('.html')) s = s.replace(/href="\/(icon\.svg|apple-icon\.png)/g, 'href="$1');
  writeFileSync(f, s);
}

const list = files.map((f) => relative(dst, f).replaceAll('\\', '/')).filter((p) => p !== 'index.html').sort();
writeFileSync(join(dst, 'files.json'), JSON.stringify(list));
const leftovers = files.filter((f) => /\.(html|js|css)$/.test(f) && readFileSync(f, 'utf8').includes('/_next/'));
console.log(`deploy/: ${list.length + 1} files; leftover /_next/ refs: ${leftovers.length}`);
