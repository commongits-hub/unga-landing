'use client';

import { GRUG_RULES } from './grug';

export type FeedStatus = 'connecting' | 'live' | 'offline';

export interface FeedHandlers {
  /** Full chart history (GRUG_RULES.points samples). Called once a feed has data, and again after a fallback. */
  history(points: number[]): void;
  /** One sample per GRUG_RULES.tickMs */
  price(p: number): void;
  status?(s: FeedStatus, label: string): void;
}

export interface PriceFeed {
  /** Shown in front of the price, e.g. "BTC" */
  label: string;
  /** Starts streaming. Returns a stop function. */
  start(h: FeedHandlers): () => void;
  /** Mock-only knob: the walk gets jumpier while a bet is open. */
  setVolatile?(volatile: boolean): void;
}

/** Random walk around 100 — no network. */
export function createMockPriceFeed(start = 100, label = '$ROCK'): PriceFeed {
  let volatile = false;
  return {
    label,
    start(h) {
      const pts: number[] = [];
      for (let i = 0; i < GRUG_RULES.points; i++) pts.push(start + Math.sin(i / 7) * 2 + (Math.random() - 0.5));
      let last = pts[pts.length - 1];
      h.status?.('live', label);
      h.history(pts);
      const id = setInterval(() => {
        last = Math.max(60, last + (Math.random() - 0.5) * (volatile ? 1.6 : 1.1));
        h.price(last);
      }, GRUG_RULES.tickMs);
      return () => clearInterval(id);
    },
    setVolatile(v) {
      volatile = v;
    },
  };
}

const CB_REST = 'https://api.exchange.coinbase.com';
const CB_WS = 'wss://ws-feed.exchange.coinbase.com';

interface CbTrade {
  price: string;
  time: string;
}

/** Turn recent trades into evenly spaced samples (last price at or before each tick). */
function resample(trades: CbTrade[], now: number): number[] {
  const ts = trades
    .map((t) => ({ p: Number(t.price), t: Date.parse(t.time) }))
    .filter((t) => Number.isFinite(t.p))
    .sort((a, b) => a.t - b.t);
  if (!ts.length) return [];
  const out: number[] = [];
  let j = 0;
  for (let i = GRUG_RULES.points - 1; i >= 0; i--) {
    const at = now - i * GRUG_RULES.tickMs;
    while (j + 1 < ts.length && ts[j + 1].t <= at) j++;
    out.push(ts[j].p);
  }
  return out;
}

/**
 * Real market line from Coinbase Exchange (public, no key, CORS-open):
 * recent trades seed the chart, then the `ticker` WebSocket channel streams the last trade price.
 * The chart is sampled every GRUG_RULES.tickMs so it moves at the same pace as the mock.
 * Reconnects with backoff. With `fallback`, switches to that feed if no price arrives in 8s
 * (e.g. a host that blocks outside connections).
 */
export function createCoinbaseFeed(product: string, label: string, fallback?: PriceFeed): PriceFeed {
  return {
    label,
    start(h) {
      let stopped = false;
      let last: number | null = null;
      let ws: WebSocket | null = null;
      let retry = 0;
      let retryTimer: ReturnType<typeof setTimeout> | undefined;
      let stopFallback: (() => void) | null = null;
      h.status?.('connecting', label);

      const ready = (seed: number[]) => {
        if (stopped || stopFallback) return;
        h.history(seed);
        h.status?.('live', label);
      };

      fetch(`${CB_REST}/products/${product}/trades?limit=1000`, { signal: AbortSignal.timeout(5000) })
        .then((r) => (r.ok ? (r.json() as Promise<CbTrade[]>) : []))
        .then((trades) => {
          const seed = resample(trades, Date.now());
          if (seed.length && last === null) {
            last = seed[seed.length - 1];
            ready(seed);
          }
        })
        .catch(() => {});

      const connect = () => {
        if (stopped) return;
        ws = new WebSocket(CB_WS);
        ws.onopen = () => {
          retry = 0;
          ws?.send(JSON.stringify({ type: 'subscribe', product_ids: [product], channels: ['ticker'] }));
        };
        ws.onmessage = (e) => {
          const m = JSON.parse(String(e.data)) as { type?: string; price?: string };
          if (m.type !== 'ticker' || !m.price) return;
          const p = Number(m.price);
          if (!Number.isFinite(p)) return;
          if (last === null) ready(Array(GRUG_RULES.points).fill(p));
          last = p;
        };
        ws.onclose = () => {
          if (stopped) return;
          h.status?.('connecting', label);
          retryTimer = setTimeout(connect, Math.min(15000, 1000 * 2 ** retry++));
        };
      };
      connect();

      // Trades arrive in bursts and sit still in between; easing toward the last trade turns the
      // staircase into a line that glides (≈95% caught up within 1s). Settlement still uses the raw price.
      let shown: number | null = null;
      const tick = setInterval(() => {
        if (last === null || stopFallback) return;
        shown = shown === null ? last : shown + (last - shown) * 0.3;
        h.price(shown);
      }, GRUG_RULES.tickMs);

      const watchdog = fallback
        ? setTimeout(() => {
            if (last !== null || stopped) return;
            stopFallback = fallback.start(h);
          }, 8000)
        : undefined;

      return () => {
        stopped = true;
        clearInterval(tick);
        clearTimeout(retryTimer);
        clearTimeout(watchdog);
        stopFallback?.();
        if (ws) {
          ws.onclose = null;
          ws.close();
        }
      };
    },
    setVolatile(v) {
      fallback?.setVolatile?.(v);
    },
  };
}
