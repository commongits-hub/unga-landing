/** First-render data for the page. Live mode reads sources / the store directly; other modes use seeds. */
import { siteConfig } from '@/config/site';
import { LEADERBOARD_LIMIT, orSeed, type LeaderboardRow } from '@/lib/api/leaderboard';
import { getTicker } from '@/lib/api/ticker';
import { leaderboard } from './grug';

export { getTicker };

export async function getLeaderboard(): Promise<LeaderboardRow[]> {
  if (siteConfig.api.mode !== 'live') return orSeed([]);
  return orSeed(await leaderboard(LEADERBOARD_LIMIT).catch(() => []));
}
