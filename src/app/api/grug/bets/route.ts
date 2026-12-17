import { parseDir, parsePlayer, placeBet } from '@/server/grug';
import { handle, readJson } from '@/server/http';

/** POST /api/grug/bets { player, dir } → { bet, stats }. Entry is the server's price at this moment. */
export const POST = (req: Request) =>
  handle(async () => {
    const body = await readJson(req);
    return placeBet(parsePlayer(body.player), parseDir(body.dir));
  });
