'use client';

import { useEffect, type RefObject } from 'react';

interface Stroke { a: P; b: P; j: [number, number]; w: number; t: number }
interface Scratch { x: number; y: number; len: number; a: number; t: number; w: number }
interface Grain {
  x: number; y: number; vx: number; vy: number; r: number; t: number; g: number;
  dr?: number; dust?: boolean; puff?: boolean; c?: [number, number, number];
}
interface P { x: number; y: number }

const SAND: [number, number, number][] = [[176, 150, 118], [138, 112, 86], [210, 190, 160]];

/**
 * Charcoal cursor trail + "scratch the wall" click burst, drawn on a fixed full-screen canvas.
 * Skipped on coarse pointers and prefers-reduced-motion.
 */
export function useCursorTrail(canvasRef: RefObject<HTMLCanvasElement | null>, enabled = true) {
  useEffect(() => {
    const c = canvasRef.current;
    if (!enabled || !c) return;
    if (matchMedia('(pointer: coarse)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const strokes: Stroke[] = [];
    const grains: Grain[] = [];
    const scratches: Scratch[] = [];
    let last: P | null = null;
    let raf = 0;

    const size = () => {
      c.width = innerWidth * dpr;
      c.height = innerHeight * dpr;
    };

    const onMove = (e: PointerEvent) => {
      const p = { x: e.clientX, y: e.clientY };
      if (last) {
        const d = Math.hypot(p.x - last.x, p.y - last.y);
        if (d < 6) return;
        strokes.push({ a: last, b: p, j: [(Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3], w: Math.min(5, 1.5 + d / 14), t: 1 });
        if (Math.random() < 0.25) grains.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 1.2, vy: -Math.random() * 1.2, r: 1 + Math.random() * 2, t: 1, g: 0.12 });
      }
      last = p;
    };

    const onDown = (e: PointerEvent) => {
      const X = e.clientX;
      const Y = e.clientY;
      const ang = (Math.random() - 0.5) * 0.6;
      for (let k = 0; k < 3; k++) {
        scratches.push({ x: X - 16 + Math.random() * 6, y: Y - 10 + k * 8, len: 26 + Math.random() * 14, a: ang + (Math.random() - 0.5) * 0.15, t: 1, w: 1.6 + Math.random() });
      }
      for (let i = 0; i < 70; i++) {
        const dir = Math.random() < 0.8 ? Math.PI * (0.15 + Math.random() * 0.7) : Math.random() * Math.PI * 2;
        const sp = Math.random() * 2.4;
        grains.push({
          x: X + (Math.random() - 0.5) * 22,
          y: Y + (Math.random() - 0.5) * 14,
          vx: Math.cos(dir) * sp * 0.7 + (Math.random() - 0.5),
          vy: Math.sin(dir) * sp * 0.5 - Math.random() * 1.2,
          r: 0.5 + Math.random() * (i < 10 ? 2.4 : 1.2),
          t: 0.7 + Math.random() * 0.3,
          g: 0.05 + Math.random() * 0.07,
          dr: 0.96 + Math.random() * 0.03,
          dust: true,
          c: Math.random() < 0.7 ? SAND[0] : Math.random() < 0.5 ? SAND[1] : SAND[2],
        });
      }
      for (let j = 0; j < 4; j++) {
        grains.push({ x: X, y: Y, vx: (Math.random() - 0.5) * 0.6, vy: -Math.random() * 0.4, r: 10 + Math.random() * 10, t: 0.35, g: -0.005, dr: 0.98, puff: true });
      }
    };

    const onLeave = () => {
      last = null;
    };

    const loop = () => {
      raf = requestAnimationFrame(loop);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.lineCap = 'round';

      for (let i = strokes.length - 1; i >= 0; i--) {
        const s = strokes[i];
        s.t -= 0.035;
        if (s.t <= 0) { strokes.splice(i, 1); continue; }
        ctx.strokeStyle = `rgba(43,33,28,${s.t * 0.55})`;
        ctx.lineWidth = s.w * s.t;
        ctx.beginPath();
        ctx.moveTo(s.a.x + s.j[0], s.a.y + s.j[1]);
        ctx.quadraticCurveTo((s.a.x + s.b.x) / 2 + s.j[1], (s.a.y + s.b.y) / 2 + s.j[0], s.b.x, s.b.y);
        ctx.stroke();
      }

      for (let q = scratches.length - 1; q >= 0; q--) {
        const z = scratches[q];
        z.t -= 0.012;
        if (z.t <= 0) { scratches.splice(q, 1); continue; }
        const dx = Math.cos(z.a) * z.len;
        const dy = Math.sin(z.a) * z.len;
        ctx.strokeStyle = `rgba(245,232,205,${z.t * 0.7})`;
        ctx.lineWidth = z.w;
        ctx.beginPath(); ctx.moveTo(z.x, z.y); ctx.lineTo(z.x + dx, z.y + dy); ctx.stroke();
        ctx.strokeStyle = `rgba(90,70,52,${z.t * 0.35})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(z.x, z.y + 1.5); ctx.lineTo(z.x + dx, z.y + 1.5 + dy); ctx.stroke();
      }

      for (let k = grains.length - 1; k >= 0; k--) {
        const r = grains[k];
        r.vy += r.g;
        if (r.dr) { r.vx *= r.dr; r.vy *= r.dr > 0.97 ? 1 : 0.99; }
        r.x += r.vx;
        r.y += r.vy;
        r.t -= r.puff ? 0.012 : r.dust ? 0.011 : 0.03;
        if (r.puff) r.r += 0.5;
        if (r.t <= 0 || r.y > innerHeight + 20) { grains.splice(k, 1); continue; }
        ctx.beginPath();
        if (r.puff) {
          const gr = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, r.r);
          gr.addColorStop(0, `rgba(200,178,145,${r.t * 0.5})`);
          gr.addColorStop(1, 'rgba(200,178,145,0)');
          ctx.fillStyle = gr;
          ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (r.dust && r.c) {
          ctx.fillStyle = `rgba(${r.c[0]},${r.c[1]},${r.c[2]},${Math.min(1, r.t * 1.2)})`;
          ctx.rect(r.x, r.y, r.r * 1.3, r.r);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(168,68,47,${r.t * 0.6})`;
          ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    size();
    addEventListener('resize', size);
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('pointerdown', onDown);
    document.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', size);
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerleave', onLeave);
      ctx.clearRect(0, 0, c.width, c.height);
    };
  }, [canvasRef, enabled]);
}
