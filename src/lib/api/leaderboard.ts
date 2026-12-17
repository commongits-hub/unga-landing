import { api } from './client';

export interface LeaderboardRow {
  rank: number;
  name: string;
  note: string;
  /** Weekly result in percent, signed */
  pnl: number;
}

/** Shown until anyone has played this week (and always in static / mock mode). */
export const SEED_LEADERBOARD: LeaderboardRow[] = [
  { rank: 1, name: 'grug.rock', note: 'Did nothing all week', pnl: -0.4 },
  { rank: 2, name: 'ooga_whale', note: 'Fell asleep on the UP button', pnl: -3.1 },
  { rank: 3, name: 'firestarter', note: 'Burned the chart for warmth', pnl: -7.8 },
  { rank: 4, name: 'mammoth.eth', note: 'Bought the top, twice', pnl: -21 },
  { rank: 5, name: 'stick_guy', note: 'Still holding GRUGCOIN', pnl: -99 },
];

export const LEADERBOARD_LIMIT = 5;

export const orSeed = (rows: LeaderboardRow[]) => (rows.length ? rows : SEED_LEADERBOARD.slice(0, LEADERBOARD_LIMIT));

/** Browser refresh: GET /api/leaderboard (the server render reads the store directly, see src/server/landing.ts) */
export async function refreshLeaderboard(): Promise<LeaderboardRow[]> {
  return orSeed(await api<LeaderboardRow[]>(`/leaderboard?limit=${LEADERBOARD_LIMIT}`));
}
