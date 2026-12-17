'use client';

import { siteConfig } from '@/config/site';
import { useSelectionGuard } from '@/hooks/useSelectionGuard';
import { CaveWall } from './CaveWall';
import { CursorTrail } from './CursorTrail';

/** Page-level effects toggled from siteConfig.effects. */
export function PageEffects() {
  useSelectionGuard();
  return (
    <>
      {siteConfig.effects.caveWall && <CaveWall />}
      {siteConfig.effects.cursorTrail && <CursorTrail />}
    </>
  );
}
