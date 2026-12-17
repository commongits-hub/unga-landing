import { clear, INK, rough, SKIN, svgText, type Options } from './rough';

export type FaceExpr = 'dumb' | 'shock' | 'huh' | 'look';

export interface FaceOptions {
  /** Don't touch the svg's viewBox */
  keepBox?: boolean;
  /** Skip shock lines / sweat / "?" */
  noFx?: boolean;
  /** Base stroke width (default 5) */
  sw?: number;
}

export const FACE_VIEWBOX = '128 60 172 188';
export const HUH_VIEWBOX = '128 40 200 208';
/** Logo crop from the handoff README (fits the 44×45 box exactly) */
export const LOGO_VIEWBOX = '128 72 172 176';
export const PEEK_VIEWBOX = '118 50 196 214';

export function drawUgaFace(svg: SVGSVGElement, seed = 2, expr: FaceExpr = 'dumb', opt: FaceOptions = {}) {
  const rc = rough.svg(svg);
  const o = (x: Options = {}): Options => ({ stroke: INK, strokeWidth: opt.sw ?? 5, roughness: 1.1, bowing: 1, seed: seed || 2, ...x });

  clear(svg);
  if (!opt.keepBox) svg.setAttribute('viewBox', expr === 'huh' ? HUH_VIEWBOX : FACE_VIEWBOX);
  const A = (n: Element) => svg.appendChild(n);

  const sh = expr === 'shock';
  const hu = expr === 'huh';
  const lk = expr === 'look';
  const h = sh ? 14 : 0;
  const hd = sh ? -4 : 0;

  A(rc.ellipse(146, 176 + hd, 22, 34, o({ fill: SKIN, fillStyle: 'solid' })));
  A(rc.ellipse(214, 172 + hd, 140, 150, o({ fill: SKIN, fillStyle: 'solid' })));
  A(rc.ellipse(214, 216 + hd, 118, 58, o({ fill: INK, fillStyle: 'hachure', hachureGap: 5, hachureAngle: 70, fillWeight: 2, stroke: 'none' })));
  A(
    rc.path(
      `M150 ${158 + hd} L${142 - h * 0.5} ${110 + hd - h} L166 ${128 + hd} L${170 - h * 0.2} ${88 + hd - h} L190 ${116 + hd} L206 ${78 + hd - h * 1.2} L220 ${112 + hd} L${240 + h * 0.2} ${82 + hd - h} L246 ${118 + hd} L${272 + h * 0.5} ${96 + hd - h} L268 ${134 + hd} L284 ${128 + hd} L276 ${160 + hd} Q214 ${118 + hd} 150 ${158 + hd} Z`,
      o({ fill: INK, fillStyle: 'solid' }),
    ),
  );

  // Brow
  if (hu) {
    A(rc.line(170, 160, 206, 156, o({ strokeWidth: 10 })));
    A(rc.line(226, 146, 262, 134, o({ strokeWidth: 10 })));
  } else {
    A(rc.line(168, (sh ? 144 : 158) + hd, 264, (sh ? 138 : 151) + hd, o({ strokeWidth: 11 })));
  }

  // Eyes
  if (sh) {
    A(rc.circle(192, 179 + hd, 40, o({ fill: '#fff', fillStyle: 'solid' })));
    A(rc.circle(241, 177 + hd, 36, o({ fill: '#fff', fillStyle: 'solid' })));
    A(rc.circle(192, 179 + hd, 7, o({ fill: INK, fillStyle: 'solid' })));
    A(rc.circle(241, 177 + hd, 7, o({ fill: INK, fillStyle: 'solid' })));
  } else {
    const e2 = hu ? 30 : 24;
    const p1 = lk ? [194, 190] : hu ? [198, 174] : [199, 188];
    const p2 = lk ? [242, 186] : hu ? [248, 166] : [236, 172];
    A(rc.circle(192, 181, 34, o({ fill: '#fff', fillStyle: 'solid' })));
    A(rc.circle(241, 178 - (hu ? 6 : 0), e2, o({ fill: '#fff', fillStyle: 'solid' })));
    A(rc.circle(p1[0], p1[1], 12, o({ fill: INK, fillStyle: 'solid' })));
    A(rc.circle(p2[0], p2[1], 10, o({ fill: INK, fillStyle: 'solid' })));
  }

  // Nose
  A(rc.ellipse(216, 205 + hd, 32, 22, o({ fill: '#d39d6c', fillStyle: 'solid' })));

  // Mouth
  if (sh) {
    A(rc.ellipse(216, 236 + hd, 28, 34, o({ fill: '#7a2a1e', fillStyle: 'solid' })));
  } else if (hu) {
    A(rc.path('M196 230 q10 -8 20 0 q10 8 20 0', o({ strokeWidth: 5 })));
  } else {
    A(rc.path('M180 222 Q214 260 254 220 Q214 238 180 222 Z', o({ fill: '#7a2a1e', fillStyle: 'solid' })));
    A(rc.rectangle(205, 225, 14, 13, o({ fill: '#fff', fillStyle: 'solid', strokeWidth: 3 })));
  }

  if (sh && !opt.noFx) {
    const lines: [number, number, number, number][] = [[262, 80, 286, 54], [282, 98, 312, 82], [160, 84, 144, 56]];
    lines.forEach((q, k) => A(rc.line(q[0], q[1], q[2], q[3], o({ strokeWidth: 5, seed: k + 3 }))));
    A(rc.path('M134 206 q-9 15 0 22 q9 -7 0 -22 z', o({ fill: '#8fc7e8', fillStyle: 'solid', strokeWidth: 3 })));
  }

  if (hu && !opt.noFx) {
    const t = svgText(272, 112, 78, '#a8442f', '?');
    t.setAttribute('transform', 'rotate(12 290 90)');
    A(t);
  }
}

/** Head + two hands hooked over an edge. */
export function drawGrugPeek(svg: SVGSVGElement, seed: number, shocked: boolean) {
  svg.setAttribute('viewBox', PEEK_VIEWBOX);
  drawUgaFace(svg, seed, shocked ? 'shock' : 'look', { keepBox: true, noFx: !shocked });
  const rc = rough.svg(svg);
  const o = (x: Options = {}): Options => ({ stroke: INK, strokeWidth: 5, roughness: 1.1, seed: seed + 4, ...x });
  const hands: [number, number][] = [[160, 248], [268, 248]];
  hands.forEach((p, k) => {
    svg.appendChild(rc.ellipse(p[0], p[1], 48, 30, o({ fill: SKIN, fillStyle: 'solid', seed: seed + k })));
    for (const dx of [-12, 0, 12]) svg.appendChild(rc.line(p[0] + dx, p[1] + 2, p[0] + dx, p[1] + 14, o({ strokeWidth: 3 })));
  });
}
