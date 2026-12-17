import { clear, INK, rough, SKIN, SVG_NS, svgText, type Options, type Pt } from './rough';

/**
 * Full-body caveman, drawn into a 500×500 viewBox.
 * @param t      seconds (drives bob + blink)
 * @param seed   rough seed (cycled 1–3 for the boiling-line effect)
 * @param sc     scared amount 0..1
 * @param jy     vertical hop offset in px (negative = up)
 */
export function drawUgaman(svg: SVGSVGElement, t: number, seed: number, sc = 0, jy = 0) {
  const rc = rough.svg(svg);
  const L = (a: number, b: number) => a + (b - a) * sc;
  const o = (x: Options = {}): Options => ({ stroke: INK, strokeWidth: 3, roughness: 1.5, bowing: 1.3, seed, ...x });

  clear(svg);
  const G = document.createElementNS(SVG_NS, 'g');
  const A = (n: Element) => G.appendChild(n);

  const bob = Math.sin(t * 2.2) * 6 * (1 - sc);
  const blink = sc < 0.05 && t % 4 > 3.85;
  const sq = Math.max(0, -jy) / 30;

  // Backdrop: shadow, chart board, red crash line, "-94%"
  svg.appendChild(rc.ellipse(230, 462, 300 * (1 - sq * 0.25), 34 * (1 - sq * 0.3), o({ fill: 'rgba(43,33,28,.25)', fillStyle: 'hachure', hachureGap: 7, stroke: 'none' })));
  svg.appendChild(rc.polygon([[318, 96], [476, 110], [468, 304], [310, 292]], o({ fill: '#bfae8e', fillStyle: 'cross-hatch', hachureGap: 10, fillWeight: 1 })));
  svg.appendChild(rc.linearPath([[332, 140], [362, 170], [384, 150], [412, 214], [430, 196], [456, 272]], o({ stroke: '#a8442f', strokeWidth: 6 })));
  svg.appendChild(rc.linearPath([[436, 262], [456, 272], [460, 250]], o({ stroke: '#a8442f', strokeWidth: 6 })));
  svg.appendChild(svgText(338, 282, 30, INK, '-94%'));

  svg.appendChild(G);
  G.setAttribute('transform', `translate(0,${jy})`);

  // Legs + feet
  A(rc.line(196, 392, L(186, 180), 452, o({ strokeWidth: 9 })));
  A(rc.line(238, 392, L(250, 258), 452, o({ strokeWidth: 9 })));
  A(rc.ellipse(L(178, 172), 456, 46, 18, o({ fill: SKIN, fillStyle: 'solid' })));
  A(rc.ellipse(L(258, 266), 456, 46, 18, o({ fill: SKIN, fillStyle: 'solid' })));

  // Club arm
  const ey = L(318, 300) + bob * 0.4;
  const hx = L(112, 92);
  const hy = L(262, 236) + bob * 0.6;
  A(rc.line(176, 272, L(128, 122), ey, o({ strokeWidth: 12 })));
  A(rc.line(L(128, 122), ey, hx, hy, o({ strokeWidth: 12 })));
  const ca = L(0, -0.35);
  const cs = Math.sin(ca);
  const cc = Math.cos(ca);
  const R = (p: Pt): Pt => {
    const dx = p[0] - hx;
    const dy = p[1] - hy;
    return [hx + dx * cc - dy * cs, hy + dx * cs + dy * cc];
  };
  const club: Pt[] = [[hx - 12, hy + 20], [hx + 10, hy + 16], [hx + 4, hy - 56], [hx + 8, hy - 112], [hx - 36, hy - 102], [hx - 26, hy - 58]];
  A(rc.polygon(club.map(R), o({ fill: '#8a5a32', fillStyle: 'hachure', hachureGap: 5, fillWeight: 2 })));
  A(rc.circle(hx, hy + 4, 24, o({ fill: SKIN, fillStyle: 'solid' })));

  // Pelt
  A(rc.polygon([[168, 248], [262, 238], [286, 386], [262, 374], [244, 398], [224, 378], [204, 400], [184, 378], [150, 390]], o({ fill: '#c98a3e', fillStyle: 'zigzag', hachureGap: 7, fillWeight: 2 })));
  A(rc.circle(200, 300, 18, o({ fill: INK, fillStyle: 'solid', stroke: 'none' })));
  A(rc.circle(246, 336, 14, o({ fill: INK, fillStyle: 'solid', stroke: 'none' })));
  A(rc.circle(184, 352, 12, o({ fill: INK, fillStyle: 'solid', stroke: 'none' })));

  // Pointing arm
  const px = L(318, 326);
  const py = L(218, 196) - bob;
  const ex = L(292, 300);
  const eY = L(246, 232) - bob * 0.5;
  A(rc.line(256, 262, ex, eY, o({ strokeWidth: 12 })));
  A(rc.line(ex, eY, px, py, o({ strokeWidth: 12 })));
  A(rc.circle(px, py, 20, o({ fill: SKIN, fillStyle: 'solid' })));
  if (sc < 0.5) {
    A(rc.line(px + 6, py - 6, px + 22, py - 20, o({ strokeWidth: 6 })));
  } else {
    A(rc.line(px + 4, py - 8, px + 8, py - 24, o({ strokeWidth: 5 })));
    A(rc.line(px + 9, py - 5, px + 18, py - 19, o({ strokeWidth: 5 })));
  }

  // Head
  const hd = L(0, -6);
  A(rc.ellipse(214, 170 + hd, 136, 146, o({ fill: SKIN, fillStyle: 'solid' })));
  A(rc.ellipse(214, 214 + hd, 116, 58, o({ fill: INK, fillStyle: 'hachure', hachureGap: 4, hachureAngle: 70, fillWeight: 1.4, stroke: 'none' })));

  // Hair (rises when scared)
  const h = sc * 16;
  A(
    rc.path(
      `M150 ${158 + hd} L${144 - h * 0.5} ${112 + hd - h} L166 ${128 + hd} L${170 - h * 0.2} ${90 + hd - h} L190 ${116 + hd} L206 ${80 + hd - h * 1.2} L220 ${112 + hd} L${240 + h * 0.2} ${84 + hd - h} L246 ${118 + hd} L${270 + h * 0.5} ${98 + hd - h} L268 ${134 + hd} L282 ${128 + hd} L276 ${160 + hd} Q214 ${118 + hd} 150 ${158 + hd} Z`,
      o({ fill: INK, fillStyle: 'hachure', hachureGap: 3, fillWeight: 2 }),
    ),
  );

  // Brow
  const by = L(158, 144) + hd;
  A(rc.line(170, by, 262, by - 6, o({ strokeWidth: 9, roughness: 2 })));

  // Eyes
  const e1 = L(30, 38);
  const e2 = L(22, 34);
  const pr = L(10, 6);
  if (blink) {
    A(rc.line(180, 180 + hd, 206, 180 + hd, o({ strokeWidth: 4 })));
    A(rc.line(226, 178 + hd, 252, 176 + hd, o({ strokeWidth: 4 })));
  } else {
    A(rc.circle(193, 179 + hd, e1, o({ fill: '#fff', fillStyle: 'solid' })));
    A(rc.circle(240, 177 + hd, e2, o({ fill: '#fff', fillStyle: 'solid' })));
    A(rc.circle(L(199, 193), L(186, 179) + hd, pr, o({ fill: INK, fillStyle: 'solid' })));
    A(rc.circle(L(236, 240), L(172, 177) + hd, pr * 0.85, o({ fill: INK, fillStyle: 'solid' })));
  }

  // Nose
  A(rc.ellipse(216, 204 + hd, 30, 20, o({ fill: '#d39d6c', fillStyle: 'solid' })));

  // Mouth: grin → O
  const mw = L(70, 26);
  const mh = L(14, 34);
  const my = L(228, 236) + hd;
  if (sc < 0.35) {
    A(rc.path(`M182 ${222 + hd} Q214 ${256 + hd} 252 ${220 + hd} Q214 ${236 + hd} 182 ${222 + hd} Z`, o({ fill: '#7a2a1e', fillStyle: 'solid' })));
    A(rc.rectangle(206, 224 + hd, 12, 12, o({ fill: '#fff', fillStyle: 'solid', strokeWidth: 2 })));
  } else {
    A(rc.ellipse(216, my, mw, mh, o({ fill: '#7a2a1e', fillStyle: 'solid' })));
  }

  // Ear
  A(rc.ellipse(144, 176 + hd, 18, 30, o({ fill: SKIN, fillStyle: 'solid' })));

  // Shock lines + sweat drop
  if (sc > 0.15) {
    const k = (sc - 0.15) / 0.85;
    const g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('opacity', String(k));
    const lines: [number, number, number, number][] = [[262, 92, 286, 62], [282, 108, 314, 92], [248, 82, 250, 48], [164, 92, 148, 62]];
    for (const q of lines) {
      const dx = q[2] - q[0];
      const dy = q[3] - q[1];
      g.appendChild(rc.line(q[0], q[1] + hd, q[0] + dx * k, q[1] + dy * k + hd, o({ strokeWidth: 5 })));
    }
    g.appendChild(rc.path(`M134 ${214 + hd} q-9 15 0 22 q9 -7 0 -22 z`, o({ fill: '#8fc7e8', fillStyle: 'solid', strokeWidth: 2 })));
    G.appendChild(g);
  }
}
