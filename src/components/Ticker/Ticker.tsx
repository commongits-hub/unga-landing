'use client';

import type { CSSProperties } from 'react';
import { siteConfig } from '@/config/site';
import { usePolled } from '@/hooks/usePolled';
import { apiMode, formatPct } from '@/lib/api/client';
import { refreshTicker, type TickerItem } from '@/lib/api/ticker';
import styles from './Ticker.module.css';

/**
 * The item list is repeated so one half of the track is wider than large screens (no empty gap),
 * then the whole half is duplicated so translateX(-50%) loops seamlessly.
 */
const REPEAT = 4;
/** Handoff: 30s per pass of the base list. Scaled with REPEAT so scroll speed stays the same. */
const SECONDS_PER_LIST = 30;

export function Ticker({ items: initial }: { items: TickerItem[] }) {
  const items = usePolled(initial, refreshTicker, {
    intervalMs: siteConfig.api.tickerRefreshMs,
    enabled: apiMode !== 'mock',
    // Static mode has no server render of live data, so fetch as soon as the page loads.
    immediate: apiMode === 'static',
  });
  const half = Array.from({ length: REPEAT }, () => items).flat();
  const loop = [...half, ...half];
  const style = { '--ticker-duration': `${SECONDS_PER_LIST * REPEAT}s` } as CSSProperties;

  return (
    <div className={styles.strip}>
      <div className={styles.track} style={style}>
        {loop.map((t, i) => {
          const up = t.change >= 0;
          return (
            <span key={i} className={styles.item} aria-hidden={i >= items.length || undefined}>
              <span className={styles.block}>{t.symbol}</span>
              <span className={styles.change} style={{ color: up ? 'var(--up)' : 'var(--down)' }}>
                <span className={styles.arrow}>{up ? '▲' : '▼'}</span>
                <span className={styles.block}>{formatPct(Math.abs(t.change))}</span>
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
