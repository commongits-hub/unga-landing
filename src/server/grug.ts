/**
 * Grug Mode rules, enforced on the server. Prices come from the same Coinbase product the chart streams,
 * read here at placement and again at settlement, so the browser can't pick its own entry or exit.
 */
import { siteConfig } from '@/config/site';
import { shortAddress } from '@/lib/format';
import {
  GRUG_RULES,
  isWin,
  type BetDirection,
  type MeResponse,
  type PlacedBet,
  type PlaceResponse,
  type PlayerStats,
  type SettledBet,
} from '@/lib/api/grug';
import type { LeaderboardRow } from '@/lib/api/leaderboard';
import { getStore, type PlayerWeek, type StoredBet } from './store';

export class GrugError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly extra: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

/** Wallet address (base58 / 0x hex) or the browser's anon id. */
const PLAYER_RE = /^(anon_[a-f0-9]{16}|0x[0-9a-fA-F]{40}|[1-9A-HJ-NP-Za-km-z]{32,44})$/;

export function parsePlayer(v: unknown): string {
  if (typeof v !== 'string' || !PLAYER_RE.test(v)) throw new GrugError('bad player', 400);
  return v;
}

export function parseDir(v: unknown): BetDirection {
  if (v !== 'up' && v !== 'down') throw new GrugError('dir must be up or down', 400);
  return v;
}

/** ISO week in UTC, e.g. 2026-W47 */
export function weekKey(now = new Date()): string {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = Date.UTC(d.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((d.getTime() - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

const displayName = (id: string) => (id.startsWith('anon_') ? `grug_${id.slice(-4)}` : shortAddress(id));

let spotCache: { at: number; price: number } | null = null;

/** Last trade price. Coalesces calls within 250ms so bursts don't hit Coinbase's rate limit. */
async function spot(): Promise<number> {
  if (spotCache && Date.now() - spotCache.at < 250) return spotCache.price;
  const res = await fetch(`https://api.exchange.coinbase.com/products/${siteConfig.grug.product}/ticker`, {
    headers: { 'user-agent': 'unga-landing' },
    cache: 'no-store',
    signal: AbortSignal.timeout(3000),
  });
  if (!res.ok) throw new GrugError('price source unavailable', 503);
  const price = Number(((await res.json()) as { price?: string }).price);
  if (!Number.isFinite(price)) throw new GrugError('price source unavailable', 503);
  spotCache = { at: Date.now(), price };
  return price;
}

const stats = (p: PlayerWeek): PlayerStats => ({ rocks: p.rocks, wins: p.wins, losses: p.losses });
const toPlaced = (b: StoredBet, now = Date.now()): PlacedBet => ({
  id: b.id,
  dir: b.dir,
  entry: b.entry,
  msLeft: Math.max(0, b.endsAt - now),
});

async function load(id: string, week = weekKey()): Promise<PlayerWeek> {
  return (
    (await getStore().get(week, id)) ?? {
      id,
      name: displayName(id),
      week,
      rocks: GRUG_RULES.startingRocks,
      wins: 0,
      losses: 0,
      openBet: null,
      updatedAt: Date.now(),
    }
  );
}

/** Applies the result of p.openBet at `exit`. Mutates p. */
function applySettle(p: PlayerWeek, exit: number): SettledBet {
  const bet = p.openBet!;
  const won = isWin(bet.dir, bet.entry, exit);
  p.rocks += won ? GRUG_RULES.stake : -GRUG_RULES.stake;
  if (won) p.wins++;
  else p.losses++;
  p.openBet = null;
  p.updatedAt = Date.now();
  return { won, entry: bet.entry, exit, stats: stats(p) };
}

export async function me(player: string): Promise<MeResponse> {
  const p = await load(player);
  return { stats: stats(p), openBet: p.openBet ? toPlaced(p.openBet) : null };
}

export async function placeBet(player: string, dir: BetDirection): Promise<PlaceResponse> {
  const store = getStore();
  return store.withLock(player, async () => {
    const p = await load(player);
    if (p.openBet) {
      // A bet left open (tab closed mid-bet) is settled now at the current price before a new one starts.
      if (Date.now() < p.openBet.endsAt) throw new GrugError('bet already open', 409, { bet: toPlaced(p.openBet) });
      applySettle(p, await spot());
    }
    if (p.rocks <= 0) throw new GrugError('no rocks left this week', 403);

    const now = Date.now();
    const bet: StoredBet = {
      id: crypto.randomUUID(),
      dir,
      entry: await spot(),
      placedAt: now,
      endsAt: now + GRUG_RULES.betDurationMs,
    };
    p.openBet = bet;
    p.updatedAt = now;
    await store.put(p);
    return { bet: toPlaced(bet), stats: stats(p) };
  });
}

export async function settleBet(player: string, betId: string): Promise<SettledBet> {
  const store = getStore();
  return store.withLock(player, async () => {
    const p = await load(player);
    if (!p.openBet || p.openBet.id !== betId) throw new GrugError('no such open bet', 404);
    const wait = p.openBet.endsAt - Date.now();
    if (wait > 0) throw new GrugError('too early', 425, { retryAfterMs: wait });
    const result = applySettle(p, await spot());
    await store.put(p);
    return result;
  });
}

function noteFor(p: PlayerWeek): string {
  const bets = p.wins + p.losses;
  if (bets === 0) return 'Did nothing all week';
  if (p.rocks <= 0) return 'Out of rocks. Still bullish';
  const record = `${p.wins} right, ${p.losses} wrong`;
  if (p.rocks > GRUG_RULES.startingRocks) return `${record}. Suspicious`;
  if (p.rocks === GRUG_RULES.startingRocks) return `Broke even after ${bets} tries`;
  return record;
}

/** This week's board, or [] when nobody has played yet. */
export async function leaderboard(limit: number): Promise<LeaderboardRow[]> {
  const top = await getStore().top(weekKey(), limit);
  return top.map((p, i) => ({
    rank: i + 1,
    name: p.name,
    note: noteFor(p),
    pnl: ((p.rocks - GRUG_RULES.startingRocks) / GRUG_RULES.startingRocks) * 100,
  }));
}
