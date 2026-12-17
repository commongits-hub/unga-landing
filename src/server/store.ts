/**
 * Grug Mode persistence. Server-only.
 *
 * - UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN set → Redis over Upstash's REST API (survives restarts,
 *   shared by every serverless instance). Any Redis with a compatible REST proxy works.
 * - otherwise → in-process memory. Fine for `npm run dev` / a single `next start` box; resets on restart.
 */
import type { BetDirection } from '@/lib/api/grug';

export interface StoredBet {
  id: string;
  dir: BetDirection;
  entry: number;
  placedAt: number;
  endsAt: number;
}

/** One player's week. Everyone restarts at the starting rocks every Monday (UTC). */
export interface PlayerWeek {
  id: string;
  name: string;
  week: string;
  rocks: number;
  wins: number;
  losses: number;
  openBet: StoredBet | null;
  updatedAt: number;
}

export interface GrugStore {
  get(week: string, id: string): Promise<PlayerWeek | null>;
  /** Saves the player and updates the week's ranking */
  put(p: PlayerWeek): Promise<void>;
  /** Best first: most rocks, then fewest bets */
  top(week: string, limit: number): Promise<PlayerWeek[]>;
  /** Runs fn while holding a per-player lock, so a double click can't settle the same bet twice */
  withLock<T>(key: string, fn: () => Promise<T>): Promise<T>;
}

const TTL_SECONDS = 60 * 60 * 24 * 15; // a week plus margin
const pkey = (week: string, id: string) => `grug:${week}:p:${id}`;
const rkey = (week: string) => `grug:${week}:rank`;
/** Ranking score: rocks first, fewer bets breaks ties */
const score = (p: PlayerWeek) => p.rocks * 1e6 - (p.wins + p.losses);

function memoryStore(): GrugStore {
  const players = new Map<string, PlayerWeek>();
  const locks = new Map<string, Promise<unknown>>();
  return {
    async get(week, id) {
      const p = players.get(pkey(week, id));
      return p ? structuredClone(p) : null;
    },
    async put(p) {
      players.set(pkey(p.week, p.id), structuredClone(p));
    },
    async top(week, limit) {
      return [...players.values()]
        .filter((p) => p.week === week)
        .sort((a, b) => score(b) - score(a))
        .slice(0, limit)
        .map((p) => structuredClone(p));
    },
    async withLock(key, fn) {
      const prev = locks.get(key) ?? Promise.resolve();
      const run = prev.then(fn, fn);
      const settled = run.catch(() => {});
      locks.set(key, settled);
      try {
        return await run;
      } finally {
        if (locks.get(key) === settled) locks.delete(key);
      }
    },
  };
}

function upstashStore(url: string, token: string): GrugStore {
  async function call<T>(...commands: (string | number)[][]): Promise<T[]> {
    const res = await fetch(`${url}/pipeline`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify(commands),
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) throw new Error(`redis ${res.status}`);
    const out = (await res.json()) as { result?: T; error?: string }[];
    return out.map((r) => {
      if (r.error) throw new Error(`redis: ${r.error}`);
      return r.result as T;
    });
  }
  const parse = (s: string | null) => (s ? (JSON.parse(s) as PlayerWeek) : null);
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  return {
    async get(week, id) {
      const [s] = await call<string | null>(['GET', pkey(week, id)]);
      return parse(s);
    },
    async put(p) {
      await call(
        ['SET', pkey(p.week, p.id), JSON.stringify(p), 'EX', TTL_SECONDS],
        ['ZADD', rkey(p.week), score(p), p.id],
        ['EXPIRE', rkey(p.week), TTL_SECONDS],
      );
    },
    async top(week, limit) {
      const [ids] = await call<string[]>(['ZRANGE', rkey(week), 0, limit - 1, 'REV']);
      if (!ids?.length) return [];
      const [rows] = await call<(string | null)[]>(['MGET', ...ids.map((id) => pkey(week, id))]);
      return rows.map(parse).filter((p): p is PlayerWeek => p !== null);
    },
    async withLock(key, fn) {
      const lock = `grug:lock:${key}`;
      const owner = Math.random().toString(36).slice(2);
      for (let i = 0; ; i++) {
        const [ok] = await call<string | null>(['SET', lock, owner, 'NX', 'PX', 8000]);
        if (ok === 'OK') break;
        if (i >= 20) throw new Error('busy');
        await sleep(100);
      }
      try {
        return await fn();
      } finally {
        // Release only our own lock
        await call(['EVAL', "if redis.call('get',KEYS[1])==ARGV[1] then return redis.call('del',KEYS[1]) else return 0 end", 1, lock, owner]).catch(() => {});
      }
    },
  };
}

const g = globalThis as unknown as { __grugStore?: GrugStore };

export function getStore(): GrugStore {
  if (!g.__grugStore) {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;
    g.__grugStore = url && token ? upstashStore(url.replace(/\/$/, ''), token) : memoryStore();
  }
  return g.__grugStore;
}
