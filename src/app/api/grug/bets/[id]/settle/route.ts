import { parsePlayer, settleBet } from '@/server/grug';
import { handle, readJson } from '@/server/http';

/** POST /api/grug/bets/:id/settle { player } → { won, entry, exit, stats }. 425 + retryAfterMs if called early. */
export const POST = async (req: Request, ctx: { params: Promise<{ id: string }> }) =>
  handle(async () => {
    const { id } = await ctx.params;
    const body = await readJson(req);
    return settleBet(parsePlayer(body.player), id);
  });
