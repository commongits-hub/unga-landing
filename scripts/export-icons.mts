/**
 * Exports the static favicon set from the same rough.js drawing code the page uses.
 *   npm run icons
 * Writes: src/app/icon.svg, src/app/apple-icon.png (180), public/icons/icon-32.png, public/icons/icon-512.png
 *
 * rough.svg() only needs createElementNS / setAttribute / appendChild, so a tiny DOM shim is enough.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import sharp from 'sharp';

class FakeEl {
  attrs = new Map<string, string>();
  children: FakeEl[] = [];
  style: Record<string, string> = {};
  textContent = '';
  constructor(public tagName: string, public ownerDocument: FakeDoc) {}
  setAttribute(k: string, v: string) { this.attrs.set(k, String(v)); }
  getAttribute(k: string) { return this.attrs.get(k) ?? null; }
  appendChild(c: FakeEl) { this.children.push(c); return c; }
  removeChild(c: FakeEl) { this.children = this.children.filter((x) => x !== c); return c; }
  get firstChild() { return this.children[0] ?? null; }
  serialize(): string {
    // Flatten attribute-less <g> wrappers rough.js adds, and trim coordinate precision.
    if (this.tagName === 'g' && this.attrs.size === 0) return this.children.map((c) => c.serialize()).join('');
    const a = [...this.attrs].map(([k, v]) => ` ${k}="${k === 'd' ? v.replace(/-?\d+\.\d+/g, (m) => (+m).toFixed(1)) : v}"`).join('');
    return `<${this.tagName}${a}>${this.children.map((c) => c.serialize()).join('')}${this.textContent}</${this.tagName}>`;
  }
}

class FakeDoc {
  createElementNS(_ns: string, tag: string) { return new FakeEl(tag, this); }
}

const doc = new FakeDoc();
(globalThis as unknown as { document: FakeDoc }).document = doc;

const { drawUgaFace } = await import('../src/draw/ugaFace.ts');

const svg = doc.createElementNS('', 'svg');
drawUgaFace(svg as unknown as SVGSVGElement, 2, 'dumb', { noFx: true, keepBox: true });
// Square crop around the face so the PNGs aren't letterboxed.
svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
svg.setAttribute('viewBox', '118 66 192 192');
const markup = svg.serialize();

const root = resolve(import.meta.dirname, '..');
const out = (p: string, data: string | Buffer) => {
  const f = resolve(root, p);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, data);
  console.log('wrote', p, typeof data === 'string' ? `${data.length} chars` : `${data.length} bytes`);
};

out('src/app/icon.svg', markup);
const png = (size: number) => sharp(Buffer.from(markup), { density: Math.ceil((72 * size) / 192) + 72 }).resize(size, size).png().toBuffer();
out('src/app/apple-icon.png', await png(180));
out('public/icons/icon-32.png', await png(32));
out('public/icons/icon-512.png', await png(512));
