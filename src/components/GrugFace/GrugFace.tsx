'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { drawGrugPeek, drawUgaFace, LOGO_VIEWBOX } from '@/draw/ugaFace';

export type GrugFaceKind = 'logo' | 'huh' | 'peek';

interface Props {
  kind: GrugFaceKind;
  seed?: number;
  className?: string;
  style?: CSSProperties;
  /**
   * Controlled shock state (e.g. the logo reacts to hovering its parent link).
   * When omitted the face reacts to hovering itself.
   */
  shocked?: boolean;
}

/** Grug cameos: header logo, "huh?" face, and the peek over the Grug Mode card. */
export function GrugFace({ kind, seed = 2, className, style, shocked }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState(false);
  const shock = shocked ?? hover;

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    if (kind === 'peek') drawGrugPeek(svg, seed, shock);
    else if (kind === 'logo') drawUgaFace(svg, seed, shock ? 'shock' : 'dumb', { noFx: true, keepBox: true });
    else drawUgaFace(svg, seed, shock ? 'shock' : 'huh');
  }, [kind, seed, shock]);

  const selfHover = shocked === undefined;
  return (
    <svg
      ref={ref}
      aria-hidden="true"
      className={className}
      style={style}
      viewBox={kind === 'logo' ? LOGO_VIEWBOX : undefined}
      data-shock={shock || undefined}
      onMouseEnter={selfHover ? () => setHover(true) : undefined}
      onMouseLeave={selfHover ? () => setHover(false) : undefined}
    />
  );
}
