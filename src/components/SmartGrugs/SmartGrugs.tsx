'use client';

import { siteConfig } from '@/config/site';
import { usePolled } from '@/hooks/usePolled';
import { apiMode, formatPct } from '@/lib/api/client';
import { GRUG_SETTLED_EVENT } from '@/lib/api/grug';
import { refreshLeaderboard, type LeaderboardRow } from '@/lib/api/leaderboard';
import ui from '@/styles/ui.module.css';
import styles from './SmartGrugs.module.css';

export function SmartGrugs({ rows: initial }: { rows: LeaderboardRow[] }) {
  // Live mode: refresh every minute and right after any bet on this page settles.
  const rows = usePolled(initial, refreshLeaderboard, {
    intervalMs: siteConfig.api.leaderboardRefreshMs,
    enabled: apiMode === 'live',
    refreshEvent: GRUG_SETTLED_EVENT,
  });
  return (
    <section id="smart" className={`${ui.section} ${styles.wrap}`}>
      <div className={styles.intro}>
        <h2 className={ui.h2}>
          SMARTEST
          <br />
          GRUGS
        </h2>
        <p className={styles.body}>
          Ranked by who lost the least rocks this week. Being on this list is the closest thing to winning.
        </p>
      </div>
      <ol className={styles.board}>
        {rows.map((b) => (
          <li key={b.rank} className={styles.row}>
            <span className={styles.rank}>{b.rank}</span>
            <div className={styles.who}>
              <span className={styles.name}>{b.name}</span>
              <span className={styles.note}>{b.note}</span>
            </div>
            <span className={styles.pnl}>{formatPct(b.pnl)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
