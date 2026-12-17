'use client';

import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { drawUgaman } from '@/draw/ugaman';

const FRAME_MS = 33;
const SEED_MS = 160;
const HOP_MS = 380;
const TAP_HOLD_MS = 900;
const EASE_IN = 0.22;
const EASE_OUT = 0.08;

/**
 * Drives the hero caveman: ~30fps redraw, boiling seed (1–3 every 160ms),
 * idle bob/blink, eased "scared" state on hover / tap with a single hop.
 */
export function useUgamanAnimation(svgRef: RefObject<SVGSVGElement | null>) {
  const scared = useRef(false);
  const hop = useRef(-Infinity);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    let raf = 0;
    let sc = 0;
    let lastDraw = 0;
    let visible = true;

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(svg);

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const target = scared.current ? 1 : 0;
      sc += (target - sc) * (target ? EASE_IN : EASE_OUT);
      if (!visible || now - lastDraw < FRAME_MS) return;
      lastDraw = now;
      const ht = (now - hop.current) / HOP_MS;
      const jy = ht >= 0 && ht < 1 ? -Math.sin(ht * Math.PI) * 26 * (1 - ht * 0.3) : 0;
      drawUgaman(svg, now / 1000, (Math.floor(now / SEED_MS) % 3) + 1, sc, jy - sc * 4);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      clearTimeout(tapTimer.current);
    };
  }, [svgRef]);

  const onMouseEnter = useCallback(() => {
    if (!scared.current) hop.current = performance.now();
    scared.current = true;
  }, []);

  const onMouseLeave = useCallback(() => {
    scared.current = false;
  }, []);

  const onClick = useCallback(() => {
    hop.current = performance.now();
    scared.current = true;
    clearTimeout(tapTimer.current);
    tapTimer.current = setTimeout(() => { scared.current = false; }, TAP_HOLD_MS);
  }, []);

  return { onMouseEnter, onMouseLeave, onClick };
}
