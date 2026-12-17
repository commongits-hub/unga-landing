'use client';

import { useCallback, useEffect, useReducer, useRef, useState, type RefObject } from 'react';
import { rough } from '@/draw/rough';
import {
  GRUG_RULES,
  GRUG_SETTLED_EVENT,
  type BetDirection,
  type GrugBackend,
  type PlacedBet,
  type PlayerStats,
} from '@/lib/api/grug';
import type { FeedStatus, PriceFeed } from '@/lib/api/priceFeed';
import { GRUG_LINES } from '@/content/landing';

const UP = '#9fd36a';
const DOWN = '#ff8a6a';

export type ResultTone = 'idle' | 'waiting' | 'win' | 'loss';

interface OpenBet extends PlacedBet {
  /** Local clock */
  endsAt: number;
}

export interface BetRecord {
  id: string;
  dir: BetDirection;
  won: boolean;
  entry: number;
  exit: number;
}

interface GameState extends PlayerStats {
  bet: OpenBet | null;
  /** Newest first, this visit only */
  history: BetRecord[];
  /** Last settled bet, for the result stamp */
  last: BetRecord | null;
  /** A request is in flight (placing or settling) */
  busy: boolean;
  result: string;
  tone: ResultTone;
}

type Action =
  | { type: 'sync'; stats: PlayerStats; bet: PlacedBet | null }
  | { type: 'placing' }
  | { type: 'placed'; bet: PlacedBet }
  | { type: 'settling' }
  | { type: 'settled'; won: boolean; entry: number; exit: number; stats: PlayerStats; line: number }
  | { type: 'failed'; message: string };

const initial: GameState = {
  rocks: GRUG_RULES.startingRocks,
  wins: 0,
  losses: 0,
  bet: null,
  history: [],
  last: null,
  busy: false,
  result: GRUG_LINES.idle,
  tone: 'idle',
};

const open = (b: PlacedBet): OpenBet => ({ ...b, endsAt: Date.now() + b.msLeft });

function reducer(s: GameState, a: Action): GameState {
  switch (a.type) {
    case 'sync':
      return {
        ...s,
        ...a.stats,
        bet: a.bet ? open(a.bet) : null,
        ...(a.bet ? { result: a.bet.dir === 'up' ? GRUG_LINES.waitUp : GRUG_LINES.waitDown, tone: 'waiting' as const } : {}),
      };
    case 'placing':
      return { ...s, busy: true };
    case 'placed':
      return {
        ...s,
        busy: false,
        bet: open(a.bet),
        result: a.bet.dir === 'up' ? GRUG_LINES.waitUp : GRUG_LINES.waitDown,
        tone: 'waiting',
      };
    case 'settling':
      return { ...s, busy: true };
    case 'settled': {
      if (!s.bet) return s;
      const lines = a.won ? GRUG_LINES.win : GRUG_LINES.loss;
      const rec: BetRecord = { id: s.bet.id, dir: s.bet.dir, won: a.won, entry: a.entry, exit: a.exit };
      return {
        ...s,
        ...a.stats,
        bet: null,
        busy: false,
        last: rec,
        history: [rec, ...s.history].slice(0, 6),
        result: lines[a.line % lines.length],
        tone: a.won ? 'win' : 'loss',
      };
    }
    case 'failed':
      return { ...s, bet: null, busy: false, result: a.message, tone: 'loss' };
  }
}

export interface ChartMarks {
  /** Open bet: dashed entry line, shaded gap to the live price */
  bet: { dir: BetDirection; entry: number } | null;
  /** Just settled: entry line + exit dot in the result colour, for a moment */
  settled: { entry: number; exit: number; won: boolean } | null;
}

const fmt = (p: number) => p.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function drawChart(c: HTMLCanvasElement, pts: number[], marks: ChartMarks) {
  const r = c.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (c.width !== Math.round(r.width * dpr) || c.height !== Math.round(r.height * dpr)) {
    c.width = Math.round(r.width * dpr);
    c.height = Math.round(r.height * dpr);
  }
  const x = c.getContext('2d');
  if (!x || pts.length < 2) return;
  const W = c.width;
  const H = c.height;
  const last = pts[pts.length - 1];
  const entry = marks.bet?.entry ?? marks.settled?.entry ?? null;

  // Y range: fit the line (and entry), but never zoom in past a floor, so a quiet market
  // doesn't turn one-cent ticks into cliffs. Floor ≈ 0.005% of price (≈$3 on BTC; mock keeps its old ±1 look).
  const all = entry === null ? pts : [...pts, entry];
  let mn = Math.min(...all);
  let mx = Math.max(...all);
  const floor = Math.max(Math.abs(last) * 0.00005, 2);
  if (mx - mn < floor) {
    const mid = (mx + mn) / 2;
    mn = mid - floor / 2;
    mx = mid + floor / 2;
  }
  const pad = (mx - mn) * 0.12;
  mn -= pad;
  mx += pad;
  const top = 60 * dpr; // room for the price label (+ the gap line during a bet)
  const bottom = 18 * dpr;
  const yOf = (p: number) => H - bottom - ((p - mn) / (mx - mn)) * (H - top - bottom);
  // The line stops short of the right edge so the live dot and its tag have room.
  const plotW = W - 22 * dpr;

  x.clearRect(0, 0, W, H);
  x.lineJoin = 'round';
  x.lineCap = 'round';

  // Faint guide lines
  x.strokeStyle = 'rgba(239,227,200,.06)';
  x.lineWidth = 1 * dpr;
  for (let i = 1; i <= 3; i++) {
    const y = top + ((H - top - bottom) * i) / 4;
    x.beginPath();
    x.moveTo(0, y);
    x.lineTo(W, y);
    x.stroke();
  }

  const yLast = yOf(last);
  if (entry !== null) {
    const y = yOf(entry);
    const winning = marks.bet ? (marks.bet.dir === 'up' ? last > entry : last < entry) : marks.settled!.won;
    const tone = winning ? '159,211,106' : '255,138,106';

    if (marks.bet) {
      // Shade the gap between entry and price: green while Grug is right, red while wrong.
      x.fillStyle = `rgba(${tone},.12)`;
      x.fillRect(0, Math.min(y, yLast), W, Math.abs(yLast - y));
    }

    x.setLineDash([8 * dpr, 8 * dpr]);
    x.strokeStyle = marks.settled ? `rgba(${tone},.7)` : 'rgba(239,227,200,.55)';
    x.lineWidth = 2 * dpr;
    x.beginPath();
    x.moveTo(0, y);
    x.lineTo(W, y);
    x.stroke();
    x.setLineDash([]);

    x.font = `700 ${11 * dpr}px ${getComputedStyle(c).fontFamily}`;
    x.fillStyle = 'rgba(239,227,200,.7)';
    // Right-aligned so it never runs into the price block on the left; flips under the line near the top.
    x.textAlign = 'right';
    const below = y < top + 4 * dpr;
    x.fillText(`ENTRY ${fmt(entry)}`, plotW - 16 * dpr, below ? y + 16 * dpr : y - 7 * dpr);
    x.textAlign = 'left';
  }

  const up = last >= pts[Math.max(0, pts.length - 20)];
  const color = up ? UP : DOWN;
  const P = pts
    .filter((_, i) => i % 3 === 0 || i === pts.length - 1)
    .map((p, i, a): [number, number] => [(i / (a.length - 1)) * plotW, yOf(p)]);
  rough.canvas(c).linearPath(P, { stroke: color, strokeWidth: 3.5 * dpr, roughness: 1.4, seed: 1 + (pts.length % 2) });

  // Live dot with a slow pulse ring
  const t = (performance.now() % 1400) / 1400;
  x.beginPath();
  x.arc(plotW, yLast, (6 + t * 10) * dpr, 0, Math.PI * 2);
  x.fillStyle = up ? `rgba(159,211,106,${0.35 * (1 - t)})` : `rgba(255,138,106,${0.35 * (1 - t)})`;
  x.fill();
  x.beginPath();
  x.arc(plotW, yLast, 5 * dpr, 0, Math.PI * 2);
  x.fillStyle = color;
  x.fill();
  x.lineWidth = 2 * dpr;
  x.strokeStyle = '#1d1612';
  x.stroke();

  if (marks.settled) {
    x.beginPath();
    x.arc(plotW, yOf(marks.settled.exit), 8 * dpr, 0, Math.PI * 2);
    x.lineWidth = 3 * dpr;
    x.strokeStyle = marks.settled.won ? UP : DOWN;
    x.stroke();
  }
}

/**
 * Grug Mode: price feed → chart, bet placement, 5s settlement.
 * Feed (chart line) and backend (who settles) are injected, so mock / browser / server setups share this hook.
 */
/** How long the entry line + exit ring stay on the chart after a result */
const SETTLED_MARK_MS = 2500;

export function useGrugGame(feed: PriceFeed, backend: GrugBackend, canvasRef: RefObject<HTMLCanvasElement | null>) {
  const [game, dispatch] = useReducer(reducer, initial);
  const [price, setPrice] = useState<number | null>(null);
  const [feedStatus, setFeedStatus] = useState<FeedStatus>('connecting');
  const [label, setLabel] = useState(feed.label);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const pts = useRef<number[]>([]);
  const gameRef = useRef(game);
  gameRef.current = game;

  const marks = (): ChartMarks => {
    const { bet, last } = gameRef.current;
    if (bet) return { bet, settled: null };
    if (last && settledAt.current && performance.now() - settledAt.current < SETTLED_MARK_MS) {
      return { bet: null, settled: last };
    }
    return { bet: null, settled: null };
  };
  const settledAt = useRef(0);

  const settle = useCallback(
    (bet: OpenBet, chartPrice: number) => {
      dispatch({ type: 'settling' });
      backend.settle(bet, chartPrice).then(
        (r) => {
          settledAt.current = performance.now();
          dispatch({ type: 'settled', won: r.won, entry: r.entry, exit: r.exit, stats: r.stats, line: Math.floor(Math.random() * 3) });
          window.dispatchEvent(new Event(GRUG_SETTLED_EVENT));
        },
        () => dispatch({ type: 'failed', message: GRUG_LINES.offline }),
      );
      feed.setVolatile?.(false);
      setSecondsLeft(0);
    },
    [backend, feed],
  );

  // Who is playing changed (wallet connected / disconnected) → load their scoreboard and any open bet.
  useEffect(() => {
    let alive = true;
    backend.me().then(
      (r) => alive && dispatch({ type: 'sync', stats: r.stats, bet: r.openBet }),
      () => {},
    );
    return () => {
      alive = false;
    };
  }, [backend]);

  useEffect(() => {
    return feed.start({
      status(s, l) {
        setFeedStatus(s);
        setLabel(l);
      },
      history(h) {
        pts.current = h.slice(-GRUG_RULES.points);
        setPrice(h[h.length - 1]);
        if (canvasRef.current) drawChart(canvasRef.current, pts.current, marks());
      },
      price(p) {
        const arr = pts.current;
        arr.push(p);
        if (arr.length > GRUG_RULES.points) arr.shift();

        const { bet, busy } = gameRef.current;
        if (canvasRef.current) drawChart(canvasRef.current, arr, marks());

        if (bet && !busy && Date.now() >= bet.endsAt) {
          setPrice(p);
          settle(bet, p);
        } else if (bet) {
          // During a bet the price and the "winning / losing" gap update every tick.
          setPrice(p);
          setSecondsLeft(Math.max(0, Math.ceil((bet.endsAt - Date.now()) / 1000)));
        } else if (Math.random() < 0.3) {
          // Idle: like the prototype, the label only refreshes on ~30% of ticks.
          setPrice(p);
        }
      },
    });
    // marks() reads refs only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feed, canvasRef, settle]);

  const place = useCallback(
    (dir: BetDirection) => {
      const s = gameRef.current;
      const chartPrice = pts.current[pts.current.length - 1];
      if (s.bet || s.busy || s.rocks <= 0 || chartPrice === undefined) return;
      dispatch({ type: 'placing' });
      backend.place(dir, chartPrice).then(
        (r) => {
          feed.setVolatile?.(true);
          setSecondsLeft(Math.ceil(r.bet.msLeft / 1000));
          dispatch({ type: 'placed', bet: r.bet });
        },
        () => dispatch({ type: 'failed', message: GRUG_LINES.offline }),
      );
    },
    [backend, feed],
  );

  return {
    ...game,
    price,
    label,
    feedStatus,
    secondsLeft,
    /** Buttons are off while a bet runs, a request is in flight, the line has no data yet, or rocks are gone */
    locked: game.bet !== null || game.busy || price === null || game.rocks <= 0,
    betUp: () => place('up'),
    betDown: () => place('down'),
  };
}
