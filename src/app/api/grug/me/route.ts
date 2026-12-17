import { me, parsePlayer } from '@/server/grug';
import { handle } from '@/server/http';

/** GET /api/grug/me?player=… → { stats, openBet } */
export const GET = (req: Request) => handle(() => me(parsePlayer(new URL(req.url).searchParams.get('player'))));
