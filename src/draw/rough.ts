import rough from 'roughjs';
import type { Options } from 'roughjs/bin/core';

export { rough };
export type { Options };
export type Pt = [number, number];

export const SVG_NS = 'http://www.w3.org/2000/svg';
export const INK = '#2b211c';
export const SKIN = '#e0b78a';
/** Rubik Dirt is loaded through next/font, which exposes it as --font-dirt. */
export const DIRT_FONT = "var(--font-dirt), 'Rubik Dirt', sans-serif";

export function clear(node: Element) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

export function svgText(x: number, y: number, size: number, fill: string, text: string): SVGTextElement {
  const t = document.createElementNS(SVG_NS, 'text');
  t.setAttribute('x', String(x));
  t.setAttribute('y', String(y));
  t.setAttribute('font-size', String(size));
  t.setAttribute('fill', fill);
  t.style.fontFamily = DIRT_FONT;
  t.textContent = text;
  return t;
}
