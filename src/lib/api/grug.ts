/**
 * Grug Mode data layer, shared by the browser and the server routes.
 *
 *   live   → httpBackend: POST /api/grug/bets places a bet at the server's price,
 *            POST /api/grug/bets/:id/settle settles it at the server's price 5s later.
 *            The browser never decides a result.
 *   static / mock → localBackend: same rule, settled in the browser against the chart price.
 */
import { api, ApiError } from './client';

export type BetDirection = 'up' | 'down';

export const GRUG_RULES = {
  startingRocks: 100,
  stake: 10,
  betDurationMs: 5000,
  tickMs: 120,
  points: 120,
} as const;

/** What the scoreboard shows. */
export interface PlayerStats {
  rocks: number;
  wins: number;
  losses: number;
}

export interface PlacedBet {
  id: string;
  dir: BetDirection;
  entry: number;
  /** Time left until it can settle, measured by whoever placed it (so client/server clocks don't matter) */
  msLeft: number;
}

export interface SettledBet {
  won: boolean;
  entry: number;
  exit: number;
  stats: PlayerStats;
}

/** Server responses */
export interface MeResponse {
  stats: PlayerStats;
  openBet: PlacedBet | null;
}
export interface PlaceResponse {
  bet: PlacedBet;
  stats: PlayerStats;
}

/** UP wins above entry, DOWN wins below; a flat line loses. */
export function isWin(dir: BetDirection, entry: number, exit: number): boolean {
  return dir === 'up' ? exit > entry : exit < entry;
}

export interface GrugBackend {
  me(): Promise<MeResponse>;
  /** `chartPrice` is only used by the local backend; the server reads its own price. */
  place(dir: BetDirection, chartPrice: number): Promise<PlaceResponse>;
  settle(bet: PlacedBet, chartPrice: number): Promise<SettledBet>;
}

export function createLocalBackend(): GrugBackend {
  const stats: PlayerStats = { rocks: GRUG_RULES.startingRocks, wins: 0, losses: 0 };
  let n = 0;
  return {
    async me() {
      return { stats: { ...stats }, openBet: null };
    },
    async place(dir, chartPrice) {
      if (stats.rocks <= 0) throw new Error('NO ROCKS LEFT');
      return { bet: { id: `local-${++n}`, dir, entry: chartPrice, msLeft: GRUG_RULES.betDurationMs }, stats: { ...stats } };
    },
    async settle(bet, chartPrice) {
      const won = isWin(bet.dir, bet.entry, chartPrice);
      stats.rocks += won ? GRUG_RULES.stake : -GRUG_RULES.stake;
      if (won) stats.wins++;
      else stats.losses++;
      return { won, entry: bet.entry, exit: chartPrice, stats: { ...stats } };
    },
  };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function createHttpBackend(player: string): GrugBackend {
  return {
    me: () => api<MeResponse>(`/grug/me?player=${encodeURIComponent(player)}`),
    place: (dir) => api<PlaceResponse>('/grug/bets', { method: 'POST', body: { player, dir } }),
    async settle(bet) {
      // The server refuses to settle early (425 + retryAfterMs); wait and try again.
      for (let attempt = 0; ; attempt++) {
        try {
          return await api<SettledBet>(`/grug/bets/${encodeURIComponent(bet.id)}/settle`, { method: 'POST', body: { player } });
        } catch (e) {
          const wait = e instanceof ApiError && e.status === 425 ? Number((e.body as { retryAfterMs?: number })?.retryAfterMs ?? 300) : null;
          if (wait === null || attempt >= 5) throw e;
          await sleep(Math.max(100, wait));
        }
      }
    },
  };
}

const PLAYER_KEY = 'unga.grug.player';

let anonId: string | null = null;

/** Anonymous id for players without a wallet, kept in this browser (stable for the page's lifetime). */
export function anonPlayerId(): string {
  if (anonId) return anonId;
  const fresh = () => {
    const b = new Uint8Array(8);
    crypto.getRandomValues(b);
    return `anon_${Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')}`;
  };
  try {
    const existing = localStorage.getItem(PLAYER_KEY);
    anonId = existing && /^anon_[a-f0-9]{16}$/.test(existing) ? existing : fresh();
    localStorage.setItem(PLAYER_KEY, anonId);
  } catch {
    anonId = fresh();
  }
  return anonId;
}

/** Fired on window after a bet settles so the leaderboard can refresh. */
export const GRUG_SETTLED_EVENT = 'grug:settled';
