'use client';

import { useEffect, useId, useRef } from 'react';
import { drawCaveArt } from '@/draw/caveWall';
import styles from './effects.module.css';

const PARALLAX = 0.06;

/** Fixed cave-wall SVG behind all content: rock lighting, cracks, worn pigment art. */
export function CaveWall() {
  const raw = useId();
  const id = `cv${raw.replace(/[^a-zA-Z0-9]/g, '')}`;
  const svgRef = useRef<SVGSVGElement>(null);
  const artRef = useRef<SVGGElement>(null);
  const defsRef = useRef<SVGDefsElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const art = artRef.current;
    const defs = defsRef.current;
    if (!svg || !art || !defs) return;
    const cleanup = drawCaveArt(svg, art, defs, id);

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        svg.style.transform = `translate3d(0,${-(scrollY * PARALLAX) % 40}px,0)`;
      });
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      cleanup();
      cancelAnimationFrame(raf);
      removeEventListener('scroll', onScroll);
    };
  }, [id]);

  return (
    <svg ref={svgRef} className={styles.wall} viewBox="0 0 1400 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs ref={defsRef}>
        <filter id={`${id}-rock`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".006 .009" numOctaves={5} seed={7} result="n" />
          <feDiffuseLighting in="n" surfaceScale={5} lightingColor="#f3e6cb" result="l">
            <feDistantLight azimuth={235} elevation={38} />
          </feDiffuseLighting>
          <feColorMatrix in="l" type="matrix" values="0 0 0 0 .55  0 0 0 0 .43  0 0 0 0 .31  -1 0 0 0 1" />
        </filter>
        <filter id={`${id}-crack`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="turbulence" baseFrequency=".02" numOctaves={2} seed={3} />
          <feColorMatrix type="matrix" values="0 0 0 0 .25  0 0 0 0 .18  0 0 0 0 .13  0 0 0 -9 5.4" />
        </filter>
        <filter id={`${id}-pig`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves={3} seed={11} result="t" />
          <feDisplacementMap in="SourceGraphic" in2="t" scale={9} xChannelSelector="R" yChannelSelector="G" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves={2} seed={5} result="g" />
          <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 1.9" result="m" />
          <feComposite in="d" in2="m" operator="in" />
        </filter>
        <filter id={`${id}-spray`}>
          <feGaussianBlur stdDeviation={9} />
        </filter>
      </defs>
      <rect width="100%" height="100%" filter={`url(#${id}-rock)`} opacity={0.55} />
      <rect width="100%" height="100%" filter={`url(#${id}-crack)`} opacity={0.18} />
      <g ref={artRef} filter={`url(#${id}-pig)`} opacity={0.34} />
    </svg>
  );
}
