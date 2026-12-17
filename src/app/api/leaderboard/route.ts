import { leaderboard } from '@/server/grug';
import { handle } from '@/server/http';

/** GET /api/leaderboard?limit=5 → LeaderboardRow[] for this week ([] until someone plays). */
export const GET = (req: Request) =>
  handle(() => {
    const limit = Math.min(20, Math.max(1, Number(new URL(req.url).searchParams.get('limit')) || 5));
    return leaderboard(limit);
  });
