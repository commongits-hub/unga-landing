'use client';

import { useRef } from 'react';
import { useUgamanAnimation } from '@/hooks/useUgamanAnimation';

/** Animated hero caveman. Hover = scared + hop; tap = scared for 900ms. */
export function Caveman({ className }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const handlers = useUgamanAnimation(ref);
  return <svg ref={ref} viewBox="0 0 500 500" className={className} role="img" aria-label="Grug the caveman" {...handlers} />;
}
