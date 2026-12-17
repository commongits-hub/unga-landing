import { clear, rough, SVG_NS, type Options, type Pt } from './rough';

/** Pigments */
const OC = '#b4532c'; // ochre
const RD = '#8a3220'; // red
const CH = '#2e211a'; // charcoal
const YE = '#c58a3a'; // yellow ochre

const BISON = 'M0,0 C10,-34 40,-58 80,-60 C110,-62 130,-50 150,-42 C175,-34 200,-38 220,-28 C236,-20 240,0 236,16 L232,58 L222,58 L220,22 C200,30 170,32 140,30 L132,62 L122,62 L118,30 C90,30 70,26 54,18 L46,60 L36,60 L34,14 C20,12 6,18 -6,10 C-18,4 -22,-8 -14,-14 C-8,-18 -2,-8 0,0 Z';
const BISON_HUMP = 'M40,-40 C60,-86 110,-84 130,-48 C100,-58 70,-60 40,-40 Z';
const DEER = 'M0,0 C20,-14 60,-16 100,-10 C112,-8 120,-14 128,-26 L136,-46 L142,-44 L136,-20 C134,-10 130,-4 124,2 L118,10 C100,14 80,14 60,12 L56,52 L50,52 L48,12 C34,12 22,10 14,8 L10,50 L4,50 L4,6 C-2,4 -6,2 0,0 Z';
const MAMMOTH = 'M0,0 C-6,-50 30,-90 90,-92 C140,-94 180,-70 190,-30 C196,-6 192,20 186,40 L184,80 L170,80 L168,44 C140,50 110,50 84,46 L80,80 L66,80 L64,40 C40,34 22,26 12,18 C2,40 -4,64 -20,80 C-26,84 -32,80 -28,74 C-14,56 -10,30 -10,10 C-8,6 -4,3 0,0 Z';
const HAND = 'M-26,40 C-30,10 -32,-6 -34,-26 C-36,-40 -26,-42 -24,-28 L-20,-4 L-18,-56 C-18,-70 -6,-70 -6,-56 L-4,-10 L0,-66 C0,-80 12,-80 12,-66 L12,-10 L18,-56 C18,-68 30,-68 28,-54 L24,-4 L34,-28 C38,-40 50,-36 46,-22 L30,20 C26,34 24,40 22,44 Z';

/** Translate + scale every "x,y" pair in a path string. */
function T(d: string, x: number, y: number, s: number) {
  return d.replace(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g, (_m, a: string, b: string) => `${(x + +a * s).toFixed(1)},${(y + +b * s).toFixed(1)}`);
}

/**
 * Draws the pigment motifs into `art`, adding hand-stencil masks to `defs`.
 * Returns a cleanup that removes everything it added.
 */
export function drawCaveArt(svg: SVGSVGElement, art: SVGGElement, defs: SVGDefsElement, idPrefix: string): () => void {
  const rc = rough.svg(svg);
  const masks: Element[] = [];
  const A = (n: Element) => art.appendChild(n);
  const fill = (c: string, sd: number, ex: Options = {}): Options => ({ fill: c, fillStyle: 'solid', stroke: 'none', roughness: 1.6, bowing: 1.5, seed: sd, ...ex });
  const ln = (c: string, sd: number, w = 5): Options => ({ stroke: c, strokeWidth: w, roughness: 2, bowing: 2, seed: sd });

  const bison = (x: number, y: number, s: number, c: string, sd: number) => {
    A(rc.path(T(BISON, x, y, s), fill(c, sd)));
    A(rc.path(T(BISON_HUMP, x, y, s), fill(CH, sd + 1)));
    A(rc.path(T('M-4,-6 C-16,-22 -6,-34 8,-36', x, y, s), ln(CH, sd + 2, 4)));
    A(rc.path(T(BISON, x, y, s), ln(CH, sd + 3, 3)));
  };
  const deer = (x: number, y: number, s: number, c: string, sd: number) => {
    A(rc.path(T(DEER, x, y, s), fill(c, sd)));
    A(rc.path(T('M134,-40 L150,-70 M140,-52 L162,-60 M130,-36 L118,-68 M124,-50 L108,-58', x, y, s), ln(CH, sd + 1, 3)));
  };
  const mammoth = (x: number, y: number, s: number, sd: number) => {
    A(rc.path(T(MAMMOTH, x, y, s), fill(CH, sd, { fillStyle: 'hachure', hachureGap: 5, fillWeight: 3, hachureAngle: 75 })));
    A(rc.path(T(MAMMOTH, x, y, s), ln(CH, sd + 1, 6)));
    A(rc.path(T('M6,22 C20,40 40,40 52,28', x, y, s), ln(YE, sd + 2, 6)));
  };
  const hunter = (x: number, y: number, s: number, sd: number, c = RD) => {
    A(rc.path(T('M0,-60 C6,-60 8,-52 4,-48 C0,-46 -4,-50 -4,-54 C-4,-58 -2,-60 0,-60 Z', x, y, s), fill(c, sd)));
    A(rc.line(x, y - 46 * s, x + 2 * s, y - 10 * s, ln(c, sd + 1, 6 * s)));
    A(rc.line(x + 2 * s, y - 10 * s, x - 12 * s, y + 20 * s, ln(c, sd + 2, 5 * s)));
    A(rc.line(x + 2 * s, y - 10 * s, x + 16 * s, y + 18 * s, ln(c, sd + 3, 5 * s)));
    A(rc.line(x, y - 40 * s, x + 22 * s, y - 34 * s, ln(c, sd + 4, 4 * s)));
    A(rc.line(x - 20 * s, y - 10 * s, x + 46 * s, y - 62 * s, ln(CH, sd + 5, 3)));
  };
  const dots = (x: number, y: number, n: number, c: string, sd: number, dx = 18, dy = 0) => {
    for (let i = 0; i < n; i++) A(rc.circle(x + i * dx, y + i * dy + Math.sin(i * 1.7) * 3, 9, fill(c, sd + i)));
  };
  const spiral = (x: number, y: number, s: number, sd: number) => {
    const p: Pt[] = [];
    for (let i = 0; i < 60; i++) {
      const a = i * 0.32;
      const r = i * 0.9 * s;
      p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    A(rc.curve(p, ln(RD, sd, 5)));
  };
  const hand = (x: number, y: number, s: number, sd: number, negative: boolean, rot = 0) => {
    const g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('transform', `translate(${x},${y}) rotate(${rot}) scale(${s})`);
    if (negative) {
      // Sprayed ochre around a masked-out hand
      const id = `${idPrefix}-hand-${sd}`;
      const m = document.createElementNS(SVG_NS, 'mask');
      m.setAttribute('id', id);
      m.innerHTML = `<rect x="-120" y="-140" width="240" height="280" fill="#fff"/><path d="${HAND}" fill="#000"/>`;
      defs.appendChild(m);
      masks.push(m);
      const e = document.createElementNS(SVG_NS, 'ellipse');
      e.setAttribute('cx', '4');
      e.setAttribute('cy', '-10');
      e.setAttribute('rx', '78');
      e.setAttribute('ry', '92');
      e.setAttribute('fill', OC);
      e.setAttribute('filter', `url(#${idPrefix}-spray)`);
      e.setAttribute('mask', `url(#${id})`);
      g.appendChild(e);
    } else {
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', HAND);
      p.setAttribute('fill', RD);
      g.appendChild(p);
    }
    A(g);
  };
  const candles = (x: number, y: number, s: number, sd: number) => {
    const bars: [number, number, number, number][] = [[0, 30, 50, 0], [34, 6, 52, 1], [68, 34, 64, 0], [102, -4, 40, 1], [136, 20, 70, 0]];
    bars.forEach((k, i) => {
      A(rc.line(x + k[0] * s, y + k[1] * s - 14, x + k[0] * s, y + (k[1] + k[2]) * s + 14, ln(CH, sd + i, 3)));
      A(rc.rectangle(x + k[0] * s - 10 * s, y + k[1] * s, 20 * s, k[2] * s, fill(k[3] ? OC : CH, sd + i)));
    });
  };

  hand(120, 170, 1.15, 1, true, -14);
  hand(250, 120, 0.8, 2, true, 10);
  hand(1290, 560, 1, 3, true, 18);
  hand(1180, 640, 0.7, 4, false, -8);
  hand(560, 900, 0.9, 5, true, -4);
  bison(470, 230, 1.05, OC, 10);
  deer(880, 160, 0.95, RD, 20);
  mammoth(980, 470, 1, 30);
  bison(200, 640, 0.8, YE, 40);
  deer(700, 760, 0.8, OC, 50);
  hunter(300, 330, 1.2, 60);
  hunter(360, 340, 1, 61, CH);
  hunter(1240, 250, 1.1, 62);
  hunter(860, 860, 1, 63);
  dots(520, 360, 9, RD, 70);
  dots(1040, 700, 7, CH, 80, 16, -6);
  dots(80, 420, 6, OC, 90, 0, 20);
  spiral(1260, 110, 1.1, 95);
  spiral(120, 880, 0.8, 96);
  candles(640, 470, 1.1, 100);

  return () => {
    clear(art);
    masks.forEach((m) => m.remove());
  };
}
