'use client';

import { useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { siteConfig } from '@/config/site';
import { GRUG_LINES } from '@/content/landing';
import { useGrugGame, type ResultTone } from '@/hooks/useGrugGame';
import { apiMode } from '@/lib/api/client';
import { anonPlayerId, createHttpBackend, createLocalBackend } from '@/lib/api/grug';
import { createCoinbaseFeed, createMockPriceFeed } from '@/lib/api/priceFeed';
import { useWallet } from '@/lib/wallet/context';
import ui from '@/styles/ui.module.css';
import { GrugFace } from '../GrugFace/GrugFace';
import styles from './GrugMode.module.css';

const TONE_COLOR: Record<ResultTone, string> = {
  idle: 'var(--on-dark-muted)',
  waiting: 'var(--cream)',
  win: 'var(--up)',
  loss: 'var(--down)',
};

export function GrugMode() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { product, label } = siteConfig.grug;
  const feed = useMemo(
    () =>
      apiMode === 'mock'
        ? createMockPriceFeed()
        : // Static hosting may block outside connections; then the mock line takes over and bets still work locally.
          createCoinbaseFeed(product, label, apiMode === 'static' ? createMockPriceFeed() : undefined),
    [product, label],
  );

  // Connected wallet plays under its address; otherwise an anonymous id kept in this browser.
  const { address } = useWallet();
  const anon = useSyncExternalStore(noop, anonPlayerId, () => null);
  const player = address ?? anon;
  const backend = useMemo(
    () => (apiMode === 'live' && player ? createHttpBackend(player) : createLocalBackend()),
    [player],
  );

  const g = useGrugGame(feed, backend, canvasRef);
  const [peekHover, setPeekHover] = useState(false);
  const betting = g.bet !== null;
  const priceText = g.price === null ? '…' : fmt(g.price);
  const status = betting
    ? g.busy
      ? 'GRUG COUNT…'
      : `${g.secondsLeft} HEARTBEAT${g.secondsLeft === 1 ? '' : 'S'}`
    : g.feedStatus === 'live'
      ? 'LIVE'
      : 'WAKING UP…';
  const result = g.rocks <= 0 && g.tone !== 'loss' && !betting ? GRUG_LINES.broke : g.result;

  // Gap between the live price and the entry while a bet runs
  const gap = g.bet && g.price !== null ? g.price - g.bet.entry : null;
  const winning = gap !== null && g.bet ? (g.bet.dir === 'up' ? gap > 0 : gap < 0) : false;

  return (
    <section id="grug" className={ui.section}>
      <div className={styles.card}>
        <div className={styles.info}>
          <span
            className={styles.peekWrap}
            data-up={peekHover || undefined}
            onMouseEnter={() => setPeekHover(true)}
            onMouseLeave={() => setPeekHover(false)}
          >
            <GrugFace kind="peek" seed={5} shocked={peekHover} className={styles.peek} />
          </span>
          <span className={styles.kicker}>GRUG MODE · TESTNET</span>
          <h2 className={styles.title}>
            UP OR DOWN.
            <br />
            THAT IS ALL.
          </h2>
          <p className={styles.body}>
            Pick a direction. Wait five heartbeats. Rock go to winner. No charts, no indicators, no thinking.
          </p>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <span className={styles.statLabel}>YOUR ROCKS</span>
              <span className={styles.statValue}>
                {/* key: the bump replays on every change */}
                <span key={g.rocks} className={g.last ? styles.bump : undefined}>
                  {g.rocks}
                </span>
                {g.last && (
                  <span key={g.last.id} className={styles.float} data-won={g.last.won || undefined}>
                    {g.last.won ? '+10' : '−10'}
                  </span>
                )}
              </span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statLabel}>WINS / LOSSES</span>
              <span className={styles.statValue}>
                {g.wins} / {g.losses}
              </span>
            </div>
          </div>
          {g.history.length > 0 && (
            <div className={styles.history}>
              <span className={styles.statLabel}>LAST BETS</span>
              <ol className={styles.chips}>
                {g.history.map((h) => (
                  <li
                    key={h.id}
                    className={styles.chip}
                    data-won={h.won || undefined}
                    title={`${h.dir.toUpperCase()} · ${fmt(h.entry)} → ${fmt(h.exit)}`}
                  >
                    {h.dir === 'up' ? '▲' : '▼'} {h.won ? 'W' : 'L'}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        <div className={styles.play}>
          <div className={styles.chart}>
            <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
            <div className={styles.price}>
              <span>
                {g.label} {priceText}
              </span>
              {gap !== null && (
                <span className={styles.gap} data-winning={winning || undefined}>
                  {gap >= 0 ? '▲ +' : '▼ −'}
                  {fmt(Math.abs(gap))} · {winning ? 'GRUG RIGHT' : 'GRUG WRONG'}
                </span>
              )}
            </div>
            <div
              className={styles.status}
              style={{ color: betting || g.feedStatus !== 'live' ? 'var(--orange)' : 'var(--up)' }}
            >
              {!betting && g.feedStatus === 'live' && <span className={styles.liveDot} aria-hidden="true" />}
              {status}
            </div>
            {g.bet && (
              <div
                key={g.bet.id}
                className={styles.timer}
                style={{ animationDuration: `${g.bet.msLeft}ms` }}
                aria-hidden="true"
              />
            )}
            {g.last && !betting && (
              <div key={g.last.id} className={styles.stamp} data-won={g.last.won || undefined} aria-hidden="true">
                {g.last.won ? '+10 ROCK' : '−10 ROCK'}
              </div>
            )}
          </div>
          <div className={styles.buttons}>
            <button
              type="button"
              className={`${ui.lift} ${ui.onDark} ${styles.bet}`}
              style={{ background: g.bet?.dir === 'up' ? 'var(--cream)' : 'var(--up)' }}
              onClick={g.betUp}
              disabled={g.locked}
            >
              ▲ UP
            </button>
            <button
              type="button"
              className={`${ui.lift} ${ui.onDark} ${styles.bet}`}
              style={{ background: g.bet?.dir === 'down' ? 'var(--cream)' : 'var(--down)' }}
              onClick={g.betDown}
              disabled={g.locked}
            >
              ▼ DOWN
            </button>
          </div>
          <div className={styles.result} style={{ color: TONE_COLOR[g.tone] }} aria-live="polite">
            <span>{result}</span>
            {g.last && !betting && g.tone !== 'idle' && (
              <span className={styles.detail}>
                {g.last.dir.toUpperCase()} at {fmt(g.last.entry)} → closed {fmt(g.last.exit)}
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function fmt(p: number) {
  return p.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// localStorage never changes under us; the id is read once on the client (null during SSR).
function noop() {
  return () => {};
}
